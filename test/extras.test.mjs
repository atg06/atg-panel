import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { safeMediaName, parseIcs, orgbColorCount, orgbPacket, NO_KILL, killProgram, benchStats, benchToggle, bench, parseDrives, parseGpuProcs } from '../src/server.js';
test('OZ-000 media names cannot escape the media folder', () => {
  assert.equal(safeMediaName('../x.png'), null); assert.equal(safeMediaName('a b.png'), null); assert.equal(safeMediaName('x.exe'), null);
  assert.equal(safeMediaName('Clip_1.MP4'), 'Clip_1.mp4');
});
test('OZ-000 calendar: upcoming events only, sorted', () => {
  const now = Date.UTC(2026, 11, 3, 8);
  const ics = 'BEGIN:VEVENT\nDTSTART:20261205T190000Z\nSUMMARY:Raid\nEND:VEVENT\nBEGIN:VEVENT\nDTSTART;VALUE=DATE:20261204\nSUMMARY:Doğum günü\nEND:VEVENT\nBEGIN:VEVENT\nDTSTART:20250101T100000Z\nSUMMARY:Old\nEND:VEVENT';
  const ev = parseIcs(ics, now); assert.deepEqual(ev.map((e) => e.title), ['Doğum günü', 'Raid']); assert.equal(ev[0].allDay, true);
});
test('OZ-000 OpenRGB: packet header and LED count from controller data', () => {
  const p = orgbPacket(2, 1050, Buffer.from([1, 2, 3])); assert.equal(p.toString('ascii', 0, 4), 'ORGB'); assert.equal(p.readUInt32LE(4), 2); assert.equal(p.readUInt32LE(8), 1050); assert.equal(p.readUInt32LE(12), 3);
  const parts = [], u16 = (v) => { const b = Buffer.alloc(2); b.writeUInt16LE(v); parts.push(b); }, u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); parts.push(b); }, str = (t) => { u16(t.length + 1); parts.push(Buffer.from(t + '\0')); };
  u32(0); u32(0); ['GPU', 'd', 'v', 's', 'l'].forEach(str); u16(1); u32(0); str('Static'); for (let i = 0; i < 9; i++) u32(0); u16(1); u32(0xff);
  u16(1); str('Z'); u32(0); u32(1); u32(5); u32(5); u16(0); u16(5); for (let i = 0; i < 5; i++) { str('L' + i); u32(i); } u16(5); for (let i = 0; i < 5; i++) u32(0);
  assert.equal(orgbColorCount(Buffer.concat(parts)), 5); assert.equal(orgbColorCount(Buffer.alloc(3)), 0);
});
test('OZ-000 ending a program: Windows itself is protected, odd names refused', async () => {
  for (const n of ['explorer.exe', 'csrss.exe', 'svchost.exe', 'lsass.exe']) assert.ok(NO_KILL.has(n));
  assert.deepEqual(await killProgram('svchost.exe'), { ok: false, error: 'protected' });
  assert.deepEqual(await killProgram('a&b|c.exe'), { ok: false, error: 'bad-name' });
  assert.deepEqual(await killProgram('notepad'), { ok: false, error: 'bad-name' });
});
test('OZ-000 benchmark: average, 1% and 0.1% lows', () => {
  const ms = Array(990).fill(10).concat(Array(10).fill(40));
  const r = benchStats(ms); assert.equal(r.frames, 1000); assert.equal(r.low1, 25); assert.ok(r.avg > 90 && r.avg < 100);
  assert.equal(benchStats([1, 2]), null);
  benchToggle(true); assert.equal(bench.on, true); const out = benchToggle(false); assert.equal(out.on, false); assert.equal(out.result, null);
});
test('OZ-000 monitor: drives and GPU per program', () => {
  assert.deepEqual(parseDrives('[{"Name":"C:","Label":"Win","Size":500000000000,"Free":100000000000}]'), [{ name: 'C:', label: 'Win', usedGB: 400, totalGB: 500 }]);
  assert.deepEqual(parseGpuProcs([{ Path: '\\\\pc\\gpu engine(pid_7_luid_0x1_phys_0_eng_0_engtype_3d)\\utilization percentage', CookedValue: 40 }, { Path: '\\\\pc\\gpu engine(pid_7_luid_0x1_phys_0_eng_1_engtype_3d)\\x', CookedValue: 2 }]), { 7: 42 });
});
import { TOOLS, pickAsset, releaseApi } from '../tools/fetch-tools.mjs';
import { createOverlayCtl } from '../src/overlayctl.js';
test('OZ-000 installer: Electron and OpenRGB come only from their official release pages', () => {
  const e = pickAsset({ tag_name: 'v44.7.2', assets: [{ name: 'electron-v44.7.2-win32-x64.zip', browser_download_url: 'https://github.com/electron/electron/releases/download/v44.7.2/electron-v44.7.2-win32-x64.zip', size: 1, digest: 'sha256:' + 'a'.repeat(64) }] }, TOOLS.electron);
  assert.equal(e.sha256, 'a'.repeat(64));
  const o = pickAsset({ tag_name: 'release_1.1', assets: [{ name: 'OpenRGB_1.1_Windows_64_8e16de2.zip', browser_download_url: 'https://codeberg.org/OpenRGB/OpenRGB/releases/download/release_1.1/OpenRGB_1.1_Windows_64_8e16de2.zip', size: 1 }] }, TOOLS.openrgb, 'https://codeberg.org');
  assert.equal(o.sha256, null);
  assert.throws(() => pickAsset({ tag_name: 'x', assets: [{ name: 'OpenRGB_1.1_Windows_64_8e16de2.zip', browser_download_url: 'https://evil.example/OpenRGB_1.1_Windows_64_8e16de2.zip', size: 1 }] }, TOOLS.openrgb, 'https://codeberg.org'));
  assert.equal(releaseApi(TOOLS.openrgb, 'https://api.github.com'), 'https://codeberg.org/api/v1/repos/OpenRGB/OpenRGB/releases/latest');
  assert.equal(releaseApi(TOOLS.electron, 'https://api.github.com'), 'https://api.github.com/repos/electron/electron/releases/latest');
});
test('OZ-000 overlay starts our own Electron when the installer put one down', () => {
  const calls = []; const fake = (cmd, args, o) => { calls.push({ cmd, args, o }); return { on() {}, kill() {} }; };
  const c = createOverlayCtl({ mainPath: 'm.js', url: 'http://127.0.0.1:47821/', electronPath: () => 'C:/t/electron.exe', spawnFn: fake, exists: () => true, platform: 'win32' });
  assert.equal(c.start().ok, true); assert.equal(calls[0].cmd, 'C:/t/electron.exe'); assert.equal(calls[0].args[0], 'm.js'); assert.equal(calls[0].o.shell, false);
});
import { cmpVer, updateFromRelease, createGameWatch, healthAdd, healthTrend } from '../src/server.js';
test('OZ-000 versions: newer, older, beta', () => {
  assert.equal(cmpVer('v0.2.0', '0.1.9'), 1); assert.equal(cmpVer('0.1.0', '0.1.0-beta.0'), 1); assert.equal(cmpVer('0.1.0-beta.1', '0.1.0-beta.0'), 1); assert.equal(cmpVer('0.1.0', '0.1.0'), 0); assert.equal(cmpVer('0.0.9', '0.1.0'), -1);
});
test('OZ-000 update: only our own release page, checksum taken from GitHub', () => {
  const rel = { tag_name: 'v0.2.0', assets: [{ name: 'ATG-Panel-Setup-0.2.0.exe', size: 10, browser_download_url: 'https://github.com/example-user/atg-panel/releases/download/v0.2.0/ATG-Panel-Setup-0.2.0.exe', digest: 'sha256:' + 'b'.repeat(64) }] };
  const u = updateFromRelease(rel, '0.1.0', 'example-user', 'atg-panel'); assert.equal(u.available, true); assert.equal(u.asset.sha256, 'b'.repeat(64));
  assert.equal(updateFromRelease(rel, '0.2.0', 'example-user', 'atg-panel').available, false);
  assert.equal(updateFromRelease(rel, '0.1.0', 'someoneelse', 'atg-panel').available, false);
});
test('OZ-000 game watcher: starts after a few seconds, survives a short dip, ends after the grace time', () => {
  let t = 0, g = null; const ev = []; const w = createGameWatch({ getGame: () => g, now: () => t, onStart: (a) => ev.push('start ' + a), onEnd: (a) => ev.push('end ' + a) });
  g = 'cs2.exe'; w.tick(); t = 3000; w.tick(); assert.deepEqual(ev, []); t = 6000; w.tick(); assert.deepEqual(ev, ['start cs2.exe']);
  g = null; t = 8000; w.tick(); g = 'cs2.exe'; t = 12000; w.tick(); g = null; t = 13000; w.tick(); t = 27000; w.tick(); assert.deepEqual(ev, ['start cs2.exe']); t = 29000; w.tick(); assert.deepEqual(ev, ['start cs2.exe', 'end cs2.exe']);
});
test('OZ-000 health: a slow climb of 6 °C or more under load is reported', () => {
  const H = { days: {} }, today = new Date('2026-12-03T12:00:00Z');
  for (let i = 59; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); const k = d.toISOString().slice(0, 10), temp = i < 7 ? 80 : 72; for (let n = 0; n < 40; n++) healthAdd(H, { gpu_load: 95, gpu_temp: temp, cpu_load: 10, cpu_temp: 50 }, k); }
  const r = healthTrend(H, today); assert.equal(r.g.warn, true); assert.equal(r.g.delta, 8); assert.equal(r.c.delta, null);
  assert.equal(healthAdd({ days: {} }, { gpu_load: 20, gpu_temp: 90 }, 'x'), false);   // idle temperatures are not counted
});

test('OZ-000 Windows process list without the perf-counter class: CPU % and disk rate from two Win32_Process samples', async () => {
  const { procDelta } = await import('../src/server.js');
  const a = procDelta(null, JSON.stringify([{ ProcessId: 10, Name: 'game.exe', KernelModeTime: 0, UserModeTime: 0, WorkingSetSize: 104857600, ReadTransferCount: 0, WriteTransferCount: 0 }]), 1000);
  assert.equal(a.ready, false); assert.equal(a.rows[0].PercentProcessorTime, 0);
  const b = procDelta(a.state, JSON.stringify([{ ProcessId: 10, Name: 'game.exe', KernelModeTime: 5e6, UserModeTime: 5e6, WorkingSetSize: 104857600, ReadTransferCount: 2097152, WriteTransferCount: 0 }]), 2000);
  assert.equal(b.ready, true); assert.equal(b.rows[0].Name, 'game'); assert.equal(Math.round(b.rows[0].PercentProcessorTime), 100); assert.equal(b.rows[0].IODataBytesPersec, 2097152);
  assert.equal(procDelta(null, 'not json').rows, null);
});
test('OZ-000 FPS permission command only accepts a plain user name', async () => {
  const { fpsPermCommand } = await import('../src/server.js');
  assert.match(fpsPermCommand('Player1'), /S-1-5-32-559' -Member 'Player1'/);
  assert.equal(fpsPermCommand("x'; Remove-Item C:\\ -Recurse #"), null); assert.equal(fpsPermCommand(''), null);
});
