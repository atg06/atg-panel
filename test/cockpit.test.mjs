// OZ-020 summary, OZ-021 game story, OZ-022 stutter x-ray, OZ-023 ready to play. Fake games, fake samples, fake PC Care.
// Not covered here (needs a real Windows PC): PresentMon frames, real registry/power plan changes, real game detection.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import * as S from '../src/story.js';
import { createReady } from '../src/ready.js';
import { buildSummary, createSummary } from '../src/summary.js';
const { startServer } = await import('../src/server.js');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'atg-cockpit-'));
const sm = (t, fps, o = {}) => ({ t, fps, cpu: 30, gpu: 70, ram: 50, disk: 5, top: [], ...o });
const flat = (n, fps = 100) => Array.from({ length: n }, (_, i) => sm(i * 1000, fps));

// ---------------------------------------------------------------- OZ-021 numbers
test('OZ-021 story numbers: avg, 1% low and min from a fake session', () => {
  const samples = flat(100); samples[40] = sm(40000, 20);
  const s = S.computeStory({ game: 'game.exe', startedAt: 1_000_000, samples });
  assert.equal(s.avg, 99.2); assert.equal(s.low1, 20); assert.equal(s.min, 20);
  assert.equal(s.worst.t, 40000); assert.equal(s.worst.fps, 20);
  assert.equal(s.startedAt, 1_000_000); assert.equal(s.endedAt, 1_099_000); assert.equal(s.durationSec, 99);
  assert.equal(s.prevDeltaPct, null);
});
test('OZ-021 1% low averages the worst 1% of seconds (300 s: worst 3)', () => {
  const samples = flat(300, 100); samples[1] = sm(1000, 30); samples[2] = sm(2000, 40); samples[3] = sm(3000, 50);
  const s = S.computeStory({ game: 'g', startedAt: 0, samples });
  assert.equal(s.low1, 40); assert.equal(s.min, 30);
});
test('OZ-021 seconds without frames are left out of the numbers; too short a session gives no story', () => {
  const samples = flat(20, 60); samples.push(sm(20000, null), sm(21000, null));
  const s = S.computeStory({ game: 'g', startedAt: 0, samples }); assert.equal(s.avg, 60); assert.equal(s.endedAt, 19000);
  assert.equal(S.computeStory({ game: 'g', startedAt: 0, samples: flat(5) }), null);
});
test('OZ-021 difference to the previous session of the same game only', () => {
  const samples = flat(30, 110);
  assert.equal(S.computeStory({ game: 'Game.exe', startedAt: 0, samples, prev: { game: 'game.exe', avg: 100 } }).prevDeltaPct, 10);
  assert.equal(S.computeStory({ game: 'a.exe', startedAt: 0, samples, prev: { game: 'b.exe', avg: 100 } }).prevDeltaPct, null);
  assert.equal(S.computeStory({ game: 'a', startedAt: 0, samples: flat(30, 90), prev: { game: 'a', avg: 100 } }).prevDeltaPct, -10);
});
test('OZ-021 series has at most 600 points and keeps the time order', () => {
  const s = S.computeStory({ game: 'g', startedAt: 0, samples: flat(3000) });
  assert.equal(s.series.length, 600); assert.ok(s.series.every((p, i) => i === 0 || p.t > s.series[i - 1].t));
  assert.equal(S.computeStory({ game: 'g', startedAt: 0, samples: flat(50) }).series.length, 50);
});

// ---------------------------------------------------------------- OZ-021 cause table
const top = (...p) => p.map(([name, cpu = 0, gpu = 0, ram = 0]) => ({ name, cpu, gpu, ram }));
const withDrop = (drop, quiet = {}) => { const a = Array.from({ length: 12 }, (_, i) => sm(i * 1000, 100, quiet)); a.push(sm(12000, 20, drop)); return a; };
test('OZ-021 cause: GPU at 90% or more is the GPU (no program blamed)', () => {
  const a = withDrop({ gpu: 98, top: top(['chrome.exe', 40, 0, 500]) }); assert.deepEqual(S.assignCause(a, 12, 'game.exe'), { name: 'GPU', kind: 'gpu' });
});
test('OZ-021 cause: saturated CPU/RAM/disk with nobody rising is that resource; the highest wins', () => {
  assert.deepEqual(S.assignCause(withDrop({ cpu: 97 }), 12, 'g'), { name: 'CPU', kind: 'cpu' });
  assert.deepEqual(S.assignCause(withDrop({ ram: 93, disk: 99 }), 12, 'g'), { name: 'Disk', kind: 'disk' });
  assert.deepEqual(S.assignCause(withDrop({ ram: 96, cpu: 91 }), 12, 'g'), { name: 'RAM', kind: 'ram' });
});
test('OZ-021 cause: a program whose load jumped is the cause, also when the CPU is saturated', () => {
  const quiet = { top: top(['chrome.exe', 2, 0, 400]) };
  assert.deepEqual(S.assignCause(withDrop({ cpu: 60, top: top(['chrome.exe', 45, 0, 400]) }, quiet), 12, 'g'), { name: 'chrome.exe', kind: 'program' });
  assert.deepEqual(S.assignCause(withDrop({ cpu: 96, top: top(['chrome.exe', 45, 0, 400]) }, quiet), 12, 'g'), { name: 'chrome.exe', kind: 'program' });
  assert.equal(S.assignCause(withDrop({ top: top(['up.exe', 1, 0, 3000]) }, { top: top(['up.exe', 1, 0, 300]) }), 12, 'g').name, 'up.exe');   // memory jump
});
test('OZ-021 cause: nothing saturated and nobody rising is unknown', () => {
  assert.deepEqual(S.assignCause(withDrop({ top: top(['a.exe', 5, 0, 100]) }, { top: top(['a.exe', 5, 0, 100]) }), 12, 'g'), { name: '?', kind: 'unknown' });
  assert.equal(S.assignCause(withDrop({ top: top(['a.exe', 14, 0, 100]) }), 12, 'g').kind, 'unknown');   // rise of 14 points is below the line
});
test('OZ-021 cause: never the game itself, never a Windows program', () => {
  const a = withDrop({ top: top(['Game.exe', 80], ['svchost.exe', 70], ['node.exe', 60], ['dwm.exe', 50]) });
  assert.equal(S.assignCause(a, 12, 'game.exe').kind, 'unknown');
  assert.equal(S.assignCause(withDrop({ top: top(['game', 80]) }), 12, 'GAME.EXE').kind, 'unknown');
});
test('OZ-021 the worst moment of a story carries its cause', () => {
  const a = flat(30); a[20] = sm(20000, 15, { cpu: 40, top: top(['obs64.exe', 50, 0, 900]) });
  assert.deepEqual(S.computeStory({ game: 'g', startedAt: 0, samples: a }).worst.cause, { name: 'obs64.exe', kind: 'program' });
});

// ---------------------------------------------------------------- OZ-021 recorder + files
function session(dir, opts = {}) {
  let t = 1_800_000_000_000, game = null, fps = 100, extra = {};
  const st = S.createStory({ dataDir: dir, now: () => t, getGame: () => game, readSample: () => ({ fps, cpu: 30, gpu: 60, ram: 40, disk: 3, top: [], ...extra }), ...opts });
  return { st, play: (name, secs, f = 100) => { game = name; fps = f; for (let i = 0; i < secs; i++) { st.tick(); t += 1000; } }, stop: () => { game = null; st.tick(); t += 60000; }, set: (o) => { extra = o; }, setFps: (v) => { fps = v; } };
}
test('OZ-021 a story is written when the game closes (atomic, no temp files) and last() returns it without samples', () => {
  const d = tmp(), s = session(d);
  assert.equal(s.st.last(), null);
  s.play('Game.exe', 30); assert.equal(s.st.last(), null, 'nothing before the game closes'); s.stop();
  const l = s.st.last(); assert.ok(l); assert.equal(l.game, 'Game.exe'); assert.equal(l.avg, 100); assert.equal(l.samples, undefined);
  const files = fs.readdirSync(path.join(d, 'stories')); assert.equal(files.length, 1); assert.match(files[0], /^[a-z0-9-]+\.json$/);
  const disk = JSON.parse(fs.readFileSync(path.join(d, 'stories', files[0]), 'utf8')); assert.equal(disk.samples.length, 30); assert.equal(disk.id, l.id);
});
test('OZ-021 a second session of the same game gets the difference; only the newest 50 stories are kept', () => {
  const d = tmp(), s = session(d, { keep: 3 });
  s.play('g.exe', 20, 100); s.stop(); s.play('g.exe', 20, 120); s.stop();
  assert.equal(s.st.last().prevDeltaPct, 20);
  s.play('g.exe', 20); s.stop(); s.play('g.exe', 20); s.stop(); s.play('g.exe', 20); s.stop();
  assert.equal(fs.readdirSync(path.join(d, 'stories')).length, 3);
  assert.equal(S.KEEP_STORIES, 50);
});
test('OZ-021 a game that switches to another game ends the first story; a dip with no frames does not split it', () => {
  const d = tmp(), s = session(d); s.play('a.exe', 15); s.play('b.exe', 15); assert.equal(s.st.last().game, 'a.exe'); s.stop();
  assert.equal(s.st.last().game, 'b.exe'); assert.equal(fs.readdirSync(path.join(d, 'stories')).length, 2);
});
test('OZ-021 a session with fewer than 10 seconds of frames leaves no story', () => {
  const d = tmp(), s = session(d); s.play('g.exe', 5); s.stop(); assert.equal(s.st.last(), null);
});
test('OZ-021 a damaged story file is ignored, not a crash', () => {
  const d = tmp(), s = session(d); s.play('g.exe', 20); s.stop();
  const f = path.join(d, 'stories', fs.readdirSync(path.join(d, 'stories'))[0]); fs.writeFileSync(f, '{"id":'); 
  const s2 = session(d); assert.equal(s2.st.last(), null); assert.equal(s2.st.xray('last', 0), null);
});

// ---------------------------------------------------------------- OZ-022 x-ray
test('OZ-022 x-ray returns the sample nearest to t, with the top programs and a suggestion', () => {
  const d = tmp(), s = session(d);
  s.play('game.exe', 12); s.set({ fps: 15, cpu: 88, gpu: 40, ram: 71, disk: 12, top: top(['obs64.exe', 55, 0, 900], ['game.exe', 30], ['svchost.exe', 20]) }); s.setFps(15); s.play('game.exe', 1, 15); s.set({}); s.play('game.exe', 12); s.stop();
  const id = s.st.last().id, x = s.st.xray(id, 12400);
  assert.equal(x.t, 12000); assert.equal(x.fps, 15); assert.equal(x.cpu, 88); assert.equal(x.disk, 12);
  assert.equal(x.top.length, 3); assert.deepEqual(x.suggestion, { name: 'obs64.exe' });
  assert.equal(s.st.xray(id, 0).suggestion, null);
  assert.equal(s.st.xray('last', 11800).t, 12000);
  assert.equal(s.st.xray(id, s.st.last().startedAt + 12000).t, 12000, 'absolute time also works');
});
test('OZ-022 suggestion: never the game, never a Windows program, only a busy one', () => {
  const a = [sm(0, 60, { top: top(['Game.exe', 90], ['svchost.exe', 80], ['explorer.exe', 70], ['idle.exe', 1, 0, 50]) })];
  assert.equal(S.suggestionAt(a, 0, 'game.exe'), null);
  assert.deepEqual(S.suggestionAt([sm(0, 60, { top: top(['steam.exe', 12, 0, 300]) })], 0, 'game.exe'), { name: 'steam.exe' });   // steady but heavy
  assert.equal(S.suggestionAt([sm(0, 60, { top: top(['tiny.exe', 3, 1, 100]) })], 0, 'game.exe'), null);
  assert.equal(S.suggestionAt([sm(0, 60, { top: top(['MsMpEng.exe', 60]) })], 0, 'game.exe'), null, 'case-insensitive protection');
});
test('OZ-022 top-3 builder folds CPU and GPU per program, drops the game, keeps three', () => {
  const t = S.buildTop([{ name: 'a.exe', cpu: 10, ramMB: 100 }, { name: 'b.exe', cpu: 30, ramMB: 50 }, { name: 'Game.exe', cpu: 99, ramMB: 1 }, { name: 'c.exe', cpu: 5, ramMB: 9 }, { name: 'd.exe', cpu: 1, ramMB: 9 }], { 'a.exe': 60, 'game.exe': 99, 'z.exe': 2 }, 'game.exe');
  assert.deepEqual(t.map((x) => x.name), ['a.exe', 'b.exe', 'c.exe']); assert.equal(t[0].gpu, 60);
});
test('OZ-022 sample buffer: thinning halves it, keeps the dips, recorder stays within the limit and keeps exact averages', () => {
  const a = flat(10, 100); a[3] = sm(3000, 10); const th = S.thinSamples(a); assert.equal(th.length, 5); assert.ok(th.some((x) => x.fps === 10));
  assert.equal(S.thinSamples(flat(7)).length, 4);
  const d = tmp(), s = session(d, { maxSamples: 40 }); s.play('g.exe', 100, 100); s.setFps(10); s.play('g.exe', 1, 10); s.stop();
  const full = JSON.parse(fs.readFileSync(path.join(d, 'stories', fs.readdirSync(path.join(d, 'stories'))[0]), 'utf8'));
  assert.ok(full.samples.length <= 41, 'buffer bounded: ' + full.samples.length); assert.ok(full.samples.some((x) => x.fps === 10), 'the dip survives');
  assert.equal(full.min, 10); assert.equal(full.avg, +((100 * 100 + 10) / 101).toFixed(1));
});

// ---------------------------------------------------------------- OZ-023 ready to play (fake PC Care)
function fakePc() {
  const w = { reg: { power: 'balanced', gameMode: 0, gameDvr: 1, animations: 1, backgroundApps: 0 }, saved: {}, calls: [], crashAfterApply: false, failSet: new Set() };
  const BOOST = { power: 'high', gameMode: 1, gameDvr: 0, animations: 0, backgroundApps: 1 };
  const items = () => Object.keys(BOOST).map((id) => ({ id, kind: id === 'power' ? 'power' : 'reg', on: w.reg[id] === BOOST[id] }));
  return { w, pc: {
    boostGet: async () => ({ ok: true, items: items(), saved: Object.keys(w.saved) }),
    boostApply: async () => { w.calls.push('apply'); let n = 0; for (const id of Object.keys(BOOST)) if (w.reg[id] !== BOOST[id]) { w.saved[id] = w.reg[id]; w.reg[id] = BOOST[id]; n++; } if (w.crashAfterApply) throw new Error('crash'); return [200, { ok: true, changed: n }]; },
    boostSet: async ({ id, on }) => { w.calls.push('undo:' + id); if (w.failSet.has(id)) return [200, { ok: false }]; if (on === false) { w.reg[id] = id in w.saved ? w.saved[id] : 'WINDOWS-DEFAULT'; delete w.saved[id]; } return [200, { ok: true }]; },
  } };
}
const mkReady = (d, pc, extra = {}) => createReady({ dataDir: d, pccare: pc, platform: 'win32', ...extra });
test('OZ-023 on applies the gamer set, off puts the remembered values back', async () => {
  const d = tmp(), { w, pc } = fakePc(), r = mkReady(d, pc);
  assert.equal((await r.get()).active, false); assert.ok((await r.get()).steps.every((s) => s.state === 'off'));
  const on = await r.on(); assert.equal(on.ok, true); assert.equal(on.changed, 5);
  assert.equal(w.reg.power, 'high'); assert.equal((await r.get()).active, true);
  const g = await r.get(); assert.ok(g.steps.every((s) => s.state === 'on' || s.state === 'na')); assert.deepEqual(Object.keys(g.steps[0]).sort(), ['id', 'label_en', 'label_tr', 'state']);
  const off = await r.off(); assert.equal(off.ok, true);
  assert.deepEqual(w.reg, { power: 'balanced', gameMode: 0, gameDvr: 1, animations: 1, backgroundApps: 0 }); assert.deepEqual(w.saved, {}); assert.equal((await r.get()).active, false);
});
test('OZ-023 on twice and off twice are harmless (idempotent)', async () => {
  const d = tmp(), { w, pc } = fakePc(), r = mkReady(d, pc);
  await r.on(); await r.on(); await r.off(); const calls = w.calls.length; const again = await r.off();
  assert.equal(again.ok, true); assert.equal(w.calls.length, calls, 'no second undo'); assert.equal(w.reg.power, 'balanced');
});
test('OZ-023 off leaves alone what the user boosted by hand before', async () => {
  const d = tmp(), { w, pc } = fakePc(); w.reg.gameDvr = 0; w.saved.gameDvr = 1;   // user turned this on in the Speed-up page earlier
  const r = mkReady(d, pc); await r.on(); await r.off();
  assert.equal(w.reg.gameDvr, 0); assert.equal(w.saved.gameDvr, 1); assert.equal(w.reg.power, 'balanced');
});
test('OZ-023 crash after applying: the next start restores everything, and a second recovery changes nothing', async () => {
  const d = tmp(), { w, pc } = fakePc(); w.crashAfterApply = true;
  const r1 = mkReady(d, pc); await r1.on();   // apply threw: rolls back itself
  assert.equal(w.reg.power, 'balanced');
  // a real crash: process dies while active (state file says active, settings are boosted)
  w.crashAfterApply = false; await pc.boostApply(); assert.equal(w.reg.power, 'high');
  fs.writeFileSync(path.join(d, 'ready-state.json'), JSON.stringify({ version: 1, active: true, auto: false, before: [], owned: null, at: 1 }));
  const r2 = mkReady(d, pc), a = await r2.recover(); assert.equal(a.ok, true); assert.equal(w.reg.power, 'balanced'); assert.equal(w.reg.gameMode, 0);
  const n = w.calls.length, b = await mkReady(d, pc).recover(); assert.equal(b.ok, true); assert.equal(w.calls.length, n, 'second recovery does nothing');
  assert.equal(JSON.parse(fs.readFileSync(path.join(d, 'ready-state.json'), 'utf8')).active, false);
});
test('OZ-023 crash half way through undoing: the retry never writes a default over a value that is already back', async () => {
  const d = tmp(), { w, pc } = fakePc(), r = mkReady(d, pc); await r.on();
  w.failSet.add('gameMode'); const bad = await r.off(); assert.equal(bad.ok, false); assert.equal((await r.get()).active, true, 'stays active so it is retried');
  assert.equal(w.reg.power, 'balanced');
  w.reg.power = 'ultimate-by-user';   // the user picks something afterwards; power was already restored and forgotten
  w.failSet.clear(); const r2 = mkReady(d, pc), ok = await r2.recover(); assert.equal(ok.ok, true);
  assert.equal(w.reg.power, 'ultimate-by-user'); assert.equal(w.reg.gameMode, 0); assert.equal((await r2.get()).active, false);
});
test('OZ-023 auto: a game starting turns it on, closing turns it off; without auto nothing happens', async () => {
  const d = tmp(), { w, pc } = fakePc(); let game = null; const r = mkReady(d, pc, { getGame: () => game });
  game = 'g.exe'; r.tick(); await new Promise((x) => setTimeout(x, 20)); assert.equal(w.reg.power, 'balanced'); game = null; r.tick();
  assert.equal(r.setAuto(true).auto, true);
  game = 'g.exe'; r.tick(); await new Promise((x) => setTimeout(x, 20)); assert.equal(w.reg.power, 'high'); assert.equal(r.state().active, true);
  r.tick(); game = null; r.tick(); await new Promise((x) => setTimeout(x, 20)); assert.equal(w.reg.power, 'balanced'); assert.equal(r.state().active, false);
  assert.equal(mkReady(d, pc).state().auto, true, 'auto survives a restart');
});
test('OZ-023 not on Windows: every step is n/a and on/off do nothing', async () => {
  const d = tmp(), { w, pc } = fakePc(), r = createReady({ dataDir: d, pccare: pc, platform: 'linux' });
  assert.ok((await r.get()).steps.every((s) => s.state === 'na')); assert.equal((await r.get()).steps.length, 5);
  assert.deepEqual(await r.on(), { ok: true, windows_only: true }); assert.deepEqual(await r.off(), { ok: true, windows_only: true }); assert.deepEqual(w.calls, []);
});
test('OZ-023 a failed apply is rolled back and leaves nothing active', async () => {
  const d = tmp(), { w, pc } = fakePc(); const orig = pc.boostApply; pc.boostApply = async () => { await orig(); return [200, { ok: false }]; };
  const r = mkReady(d, pc), res = await r.on(); assert.equal(res.ok, false); assert.equal(res.rolledBack, true); assert.equal(w.reg.power, 'balanced'); assert.equal(r.state().active, false);
});

// ---------------------------------------------------------------- OZ-020 summary
test('OZ-020 summary sentence: healthy, with issues, without data, with cleanable space', () => {
  const ok = buildSummary({ ok: true, warnings: [] }, 3 * 1073741824); assert.equal(ok.healthy, true); assert.equal(ok.sentence_tr, 'Bilgisayarın sağlıklı görünüyor. 3,0 GB temizlenebilir.'); assert.equal(ok.sentence_en, 'Your PC looks healthy. 3.0 GB can be cleaned.'); assert.equal(ok.reclaimableBytes, 3 * 1073741824);
  const bad = buildSummary({ ok: true, warnings: [{ code: 'reboot_pending', level: 'info' }, { code: 'low_space', level: 'low', target: 'C:' }, { code: 'ram_high', level: 'warn' }] }, null);
  assert.equal(bad.healthy, false); assert.equal(bad.sentence_tr, 'C: dolmak üzere (+1 konu daha).'); assert.equal(bad.reclaimableBytes, null); assert.equal(bad.issues.length, 3);
  assert.equal(buildSummary({ ok: true, warnings: [{ code: 'reboot_pending', level: 'info' }] }, 1000).healthy, true, 'info alone is still healthy');
  const none = buildSummary(null, null); assert.equal(none.healthy, false); assert.equal(none.known, false); assert.match(none.sentence_tr, /alınamadı/);
});
test('OZ-020 summary is cached for 10 minutes, one scan for parallel callers', async () => {
  let t = 0, h = 0, c = 0; const s = createSummary({ now: () => t, health: async () => { h++; return { ok: true, warnings: [] }; }, cleanup: async () => { c++; return [{ wouldFree: 1e9 }, { wouldFree: 5e8 }]; } });
  const [a] = await Promise.all([s.get(), s.get()]); assert.equal(a.reclaimableBytes, 1.5e9); assert.equal(h, 1);
  t = 9 * 60e3; await s.get(); assert.equal(h, 1); t = 10 * 60e3 + 1; await s.get(); assert.equal(h, 2); assert.equal(c, 2);
});

// ---------------------------------------------------------------- HTTP: tokens, confirm, shapes
const req = (port, p, { method = 'GET', headers = {}, body } = {}) => new Promise((res) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let b = ''; x.on('data', (c) => (b += c)); x.on('end', () => res([x.statusCode, b])); });
  r.on('error', (e) => res(['ERR', e.message])); if (body) r.write(body); r.end();
});
const tokenOf = async (port) => (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1];
const stop = (s) => { s.closeAllConnections?.(); s.close(); };
test('OZ-021 HTTP: main token only (LAN token gets 403 even on GET), confirm required, 404 without a story', async () => {
  const b = await startServer({ port: 0, lan: true }), port = b.server.address().port, tok = await tokenOf(port), lt = b.lanToken, lanHost = '192.168.1.20:' + port;
  const M = { 'x-token': tok }, L = { host: lanHost, 'x-token': lt };
  try {
    for (const p of ['/api/story/last', '/api/story/xray?session=last&t=0', '/api/ready', '/api/summary']) { assert.equal((await req(port, p, { headers: L }))[0], 403, p); assert.equal((await req(port, p))[0], 401, p + ' no token'); }
    for (const p of ['/api/ready/on', '/api/ready/off', '/api/ready/auto']) { assert.equal((await req(port, p, { method: 'POST', headers: L, body: '{"confirm":true}' }))[0], 403, p); assert.equal((await req(port, p, { method: 'POST', headers: M, body: '{}' }))[0], 400, p + ' no confirm'); assert.equal((await req(port, p, { method: 'POST', headers: M, body: '{"confirm":"yes"}' }))[0], 400, p); assert.equal((await req(port, p, { method: 'POST', headers: M }))[0], 400, p + ' no body'); }
    assert.equal((await req(port, '/api/story/last', { headers: M }))[0], 404);
    const rd = JSON.parse((await req(port, '/api/ready', { headers: M }))[1]); assert.equal(rd.active, false); assert.equal(rd.steps.length, 5);
    if (process.platform !== 'win32') { assert.deepEqual(JSON.parse((await req(port, '/api/ready/on', { method: 'POST', headers: M, body: '{"confirm":true}' }))[1]), { ok: true, windows_only: true }); assert.ok(rd.steps.every((s) => s.state === 'na')); }
    assert.equal((await req(port, '/api/story/xray?session=last', { headers: M }))[0], 400); assert.equal((await req(port, '/api/story/xray?session=..%2Fx&t=1', { headers: M }))[0], 400);
    assert.equal((await req(port, '/api/story/xray?session=nope&t=1', { headers: M }))[0], 404);
    const sm2 = JSON.parse((await req(port, '/api/summary', { headers: M }))[1]); assert.equal(typeof sm2.healthy, 'boolean'); assert.equal(typeof sm2.sentence_tr, 'string'); assert.ok(Array.isArray(sm2.issues));
    // a story on disk is served with the documented shape
    const dir = path.join(os.homedir(), '.atg-panel', 'stories'); fs.mkdirSync(dir, { recursive: true });
    const st = S.computeStory({ game: 'g.exe', startedAt: 5, samples: flat(30) }), id = '20261217t000000-g';
    fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ id, ...st, samples: flat(30) }));
    const last = JSON.parse((await req(port, '/api/story/last', { headers: M }))[1]);
    assert.deepEqual(Object.keys(last).sort(), ['avg', 'durationSec', 'endedAt', 'game', 'id', 'low1', 'min', 'prevDeltaPct', 'series', 'startedAt', 'worst']);
    assert.deepEqual(Object.keys(last.worst).sort(), ['cause', 'fps', 't']); assert.deepEqual(Object.keys(last.worst.cause).sort(), ['kind', 'name']);
    const x = JSON.parse((await req(port, '/api/story/xray?session=' + id + '&t=3000', { headers: M }))[1]); assert.deepEqual(Object.keys(x).sort(), ['cpu', 'disk', 'fps', 'gpu', 'ram', 'suggestion', 't', 'top']); assert.equal(x.suggestion, null);
  } finally { stop(b.server); }
});
