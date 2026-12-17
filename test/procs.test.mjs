import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const S = await import('../src/server.js');

test('OZ-000 parseProcs folds same-name processes, divides CPU by cores, drops system processes', () => {
  const raw = JSON.stringify([
    { Name: 'chrome', PercentProcessorTime: 80, IODataBytesPersec: 2097152, WorkingSetPrivate: 314572800 },
    { Name: 'chrome#1', PercentProcessorTime: 40, IODataBytesPersec: 0, WorkingSetPrivate: 104857600 },
    { Name: 'game', PercentProcessorTime: 400, WorkingSetPrivate: 5e9 },
    { Name: 'Idle', PercentProcessorTime: 900 }, { Name: '_Total', PercentProcessorTime: 900 }, { Name: 'System' },
    { Name: 'node', PercentProcessorTime: 10 }, { Name: 'powershell', PercentProcessorTime: 50 },
    { Name: 'MsMpEng', PercentProcessorTime: 160, IODataBytesPersec: 20971520, WorkingSetPrivate: 209715200 }]);
  const r = S.parseProcs(raw, { cores: 16, exclude: 'game.exe', platform: 'win32' });
  const ch = r.find((x) => /chrome/i.test(x.name));
  assert.equal(r.filter((x) => /chrome/i.test(x.name)).length, 1);
  assert.equal(ch.cpu, 7.5); assert.equal(ch.name, 'chrome.exe'); assert.equal(ch.disk, 2); assert.equal(ch.ramMB, 400);
  assert.ok(!r.some((x) => /^game/i.test(x.name)));
  assert.ok(!r.some((x) => /^(idle|_total|system|node|powershell)/i.test(x.name)));
  assert.ok(r.some((x) => x.name === 'MsMpEng.exe'));
  assert.equal(S.parseProcs(JSON.stringify({ Name: 'a', PercentProcessorTime: 16 }), { cores: 16, platform: 'win32' })[0].cpu, 1);
  assert.deepEqual(S.parseProcs('not json'), []);
});

test('OZ-000 aggregateTop averages over the window and counts absence as zero', () => {
  const now = 100000;
  const smp = [
    { t: now - 20000, procs: [{ name: 'chrome.exe', cpu: 10, disk: 0, ramMB: 300 }, { name: 'upd.exe', cpu: 1, disk: 50, ramMB: 50 }] },
    { t: now - 10000, procs: [{ name: 'chrome.exe', cpu: 20, disk: 0, ramMB: 310 }] },
    { t: now - 1000, procs: [{ name: 'chrome.exe', cpu: 30, disk: 0, ramMB: 320 }, { name: 'upd.exe', cpu: 5, disk: 100, ramMB: 60 }] },
    { t: now - 90000, procs: [{ name: 'old.exe', cpu: 99, disk: 0, ramMB: 1 }] }];
  let a = S.aggregateTop(smp, now - 60000);
  assert.ok(!a.some((x) => x.name === 'old.exe'));
  assert.equal(a.find((x) => x.name === 'chrome.exe').cpu, 20);
  assert.equal(a.find((x) => x.name === 'upd.exe').cpu, 2);
  a = S.aggregateTop(smp, now - 60000, { spikes: [now - 1000], bySpikes: true });
  assert.equal(a.find((x) => x.name === 'upd.exe').atSpikes.cpu, 5);
  assert.equal(S.aggregateTop(smp, 0, { limit: 1 }).length, 1);
});

test('OZ-000 frame-time spikes are detected once and trimmed after 60 s', () => {
  const st = { idx: { app: 0, ms: 1 } }, t0 = 1e6;
  for (let i = 0; i < 300; i++) S.parsePresentMonLine(st, 'game.exe,10', t0 + i * 10);
  S.parsePresentMonLine(st, 'game.exe,60', t0 + 3010);
  for (let i = 0; i < 20; i++) S.parsePresentMonLine(st, 'game.exe,10', t0 + 3020 + i * 10);
  S.computeFps(t0 + 3300);
  assert.equal(S.getSpikes().length, 1);
  S.computeFps(t0 + 3400);
  assert.equal(S.getSpikes().length, 1);
  S.computeFps(t0 + 3010 + 61000);
  assert.equal(S.getSpikes().length, 0);
});

test('OZ-000 topNow sorts by the requested key and clamps n', () => {
  const l = [{ name: 'a', cpu: 5, ramMB: 900, disk: 0 }, { name: 'b', cpu: 50, ramMB: 100, disk: 1 }, { name: 'c', cpu: 1, ramMB: 50, disk: 80 }];
  assert.equal(S.topNow('cpu', 2, l).map((x) => x.name).join(), 'b,a');
  assert.equal(S.topNow('ram', 1, l)[0].name, 'a');
  assert.equal(S.topNow('disk', 1, l)[0].diskMBs, 80);
  assert.equal(S.topNow('cpu', 99, l).length, 3);
});
