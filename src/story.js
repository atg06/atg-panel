// OZ-021 game story + OZ-022 stutter x-ray (server side).
// While a game runs, one sample per second is kept (fps, cpu, gpu, ram, disk, the 3 heaviest other programs).
// When the game closes the samples become a story file (~/.atg-panel/stories/<id>.json, newest 50 kept, atomic write).
//   GET /api/story/last                  -> the newest story without the raw samples, or 404
//   GET /api/story/xray?session=<id>&t=<ms>  -> what the PC was doing at that second (t = ms since the session started)
// Everything that DECIDES something (numbers, cause, suggestion, sub-sampling) is a pure function exported for tests.
import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from './pccare-core.js';

export const KEEP_STORIES = 50;
export const MAX_SERIES = 600;            // points in the chart series sent to the UI
export const MAX_SAMPLES = 7200;          // ring buffer: 2 hours at 1 s; beyond that pairs are merged (see thinSamples)
export const MIN_FPS_SAMPLES = 10;        // a "game" shorter than 10 s with frames is not worth a story
export const HOT = 90;                    // a resource at or above this percent counts as saturated at the drop
export const RISE_PTS = 15;               // a program whose cpu or gpu rose by this many points is a "sudden load" suspect
export const RISE_RAM_MB = 1024;          // ... or whose memory rose by this much
export const HEAVY_PTS = 10, HEAVY_RAM_MB = 1024;   // a program this busy may be suggested in the x-ray even without a rise
export const BASELINE_S = 10;             // the rise is measured against the average of the 10 samples before the drop

// Programs that are never named as a cause or suggestion: Windows itself and this panel (same list as the "end program" guard).
export const PROTECTED = new Set(['system', 'system idle process', 'idle', 'registry', 'smss.exe', 'csrss.exe', 'wininit.exe', 'winlogon.exe', 'services.exe', 'lsass.exe', 'svchost.exe', 'dwm.exe', 'explorer.exe', 'fontdrvhost.exe', 'memory compression', 'secure system', 'node.exe', 'msedge.exe', 'electron.exe', 'powershell.exe', 'conhost.exe', 'sihost.exe', 'ctfmon.exe', 'audiodg.exe', 'msmpeng.exe']);
const bare = (n) => String(n || '').toLowerCase().replace(/\.exe$/, '');
export const isGame = (name, game) => !!game && bare(name) === bare(game);
export const isProtected = (name) => { const n = String(name || '').toLowerCase(); return PROTECTED.has(n) || PROTECTED.has(n + '.exe'); };
export const suggestable = (name, game) => !!name && !isGame(name, game) && !isProtected(name);

const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
const r1 = (v) => Math.round(v * 10) / 10;

// ---------- the 3 heaviest programs of one second ----------
// procs: [{name, cpu, disk, ramMB}] from the process sampler (game already excluded there), gpuByName: {'name.exe': gpuPct}
export function buildTop(procs, gpuByName = {}, game = null, n = 3) {
  const by = new Map();
  const add = (name, f) => { if (!name || isGame(name, game)) return; const k = String(name).toLowerCase(); const o = by.get(k) || { name, cpu: 0, gpu: 0, ram: 0 }; Object.assign(o, f(o)); by.set(k, o); };
  for (const p of procs || []) add(p.name, (o) => ({ cpu: o.cpu + (num(p.cpu) || 0), ram: Math.max(o.ram, num(p.ramMB) || 0) }));
  for (const [name, g] of Object.entries(gpuByName || {})) add(name, (o) => ({ gpu: Math.max(o.gpu, num(g) || 0) }));
  return [...by.values()].map((o) => ({ name: o.name, cpu: r1(o.cpu), gpu: r1(o.gpu), ram: Math.round(o.ram) }))
    .sort((a, b) => (b.cpu + b.gpu) - (a.cpu + a.gpu) || b.ram - a.ram).slice(0, n);
}

// ---------- cause assignment (the rule table) ----------
// At the worst second:
//   1. gpu >= 90            -> {name:'GPU', kind:'gpu'}        (the game itself is GPU-bound; no program is blamed)
//   2. cpu/ram/disk >= 90   -> a program with a sudden rise (below) if there is one, else that resource
//                              (several saturated: highest percent; ties cpu > ram > disk)
//   3. nothing >= 90        -> a program with a sudden rise, else {name:'?', kind:'unknown'}
// "Sudden rise" = a program in that second's top list (never the game, never a PROTECTED system program) whose cpu or gpu
// is RISE_PTS points above its average of the previous BASELINE_S samples (absent = 0), or whose ram rose by RISE_RAM_MB.
// The biggest rise wins (cpu + gpu points + ram MB / 100).
export function riseCandidate(samples, i, game) {
  const s = samples[i]; if (!s || !Array.isArray(s.top)) return null;
  const prev = samples.slice(Math.max(0, i - BASELINE_S), i);
  let best = null;
  for (const p of s.top) {
    if (!suggestable(p.name, game)) continue;
    const k = String(p.name).toLowerCase(), base = { cpu: 0, gpu: 0, ram: 0 };
    if (prev.length) {
      for (const q of prev) { const m = (q.top || []).find((x) => String(x.name).toLowerCase() === k); if (m) { base.cpu += m.cpu || 0; base.gpu += m.gpu || 0; base.ram += m.ram || 0; } }
      base.cpu /= prev.length; base.gpu /= prev.length; base.ram /= prev.length;
    }
    const dc = (p.cpu || 0) - base.cpu, dg = (p.gpu || 0) - base.gpu, dr = (p.ram || 0) - base.ram;
    if (dc >= RISE_PTS || dg >= RISE_PTS || dr >= RISE_RAM_MB) {
      const score = Math.max(0, dc) + Math.max(0, dg) + Math.max(0, dr) / 100;
      if (!best || score > best.score) best = { name: p.name, score };
    }
  }
  return best;
}
export function assignCause(samples, i, game = null) {
  const s = samples[i]; if (!s) return { name: '?', kind: 'unknown' };
  if ((num(s.gpu) ?? 0) >= HOT) return { name: 'GPU', kind: 'gpu' };
  const sat = [['cpu', 'CPU'], ['ram', 'RAM'], ['disk', 'Disk']].filter(([k]) => (num(s[k]) ?? 0) >= HOT).sort((a, b) => s[b[0]] - s[a[0]]);
  const rise = riseCandidate(samples, i, game);
  if (rise) return { name: rise.name, kind: 'program' };
  if (sat.length) return { name: sat[0][1], kind: sat[0][0] };
  return { name: '?', kind: 'unknown' };
}
// The program the x-ray may offer to end ("suggestion"): the rise candidate, else the busiest non-game, non-protected program
// that is at least HEAVY_PTS busy (cpu or gpu) or holds HEAVY_RAM_MB; else null.
export function suggestionAt(samples, i, game = null) {
  const s = samples[i]; if (!s) return null;
  const rise = riseCandidate(samples, i, game);
  if (rise) return { name: rise.name };
  const heavy = (s.top || []).filter((p) => suggestable(p.name, game) && ((p.cpu || 0) >= HEAVY_PTS || (p.gpu || 0) >= HEAVY_PTS || (p.ram || 0) >= HEAVY_RAM_MB))
    .sort((a, b) => (b.cpu + b.gpu) - (a.cpu + a.gpu) || b.ram - a.ram);
  return heavy.length ? { name: heavy[0].name } : null;
}

// ---------- numbers ----------
// avg = mean of the per-second fps (= frames / time). low1 = mean of the worst 1 % of seconds (at least one second),
// min = the lowest second. Seconds with no frames (fps null: game minimised, loading) are left out.
export function lowOnePct(fpsList) {
  if (!fpsList.length) return null;
  const s = [...fpsList].sort((a, b) => a - b), k = Math.max(1, Math.floor(s.length * 0.01));
  return s.slice(0, k).reduce((a, b) => a + b, 0) / k;
}
// Chart series of at most `max` points: equal buckets of seconds, each point = mean fps of the bucket at the bucket's first second.
export function downsample(samples, max = MAX_SERIES) {
  const pts = samples.filter((s) => num(s.fps) != null);
  if (pts.length <= max) return pts.map((s) => ({ t: s.t, fps: r1(s.fps) }));
  const out = [], size = pts.length / max;
  for (let b = 0; b < max; b++) {
    const a = Math.floor(b * size), z = Math.max(a + 1, Math.floor((b + 1) * size)), part = pts.slice(a, z);
    out.push({ t: part[0].t, fps: r1(part.reduce((x, p) => x + p.fps, 0) / part.length) });
  }
  return out;
}
// Ring buffer limit: merge neighbouring pairs, keeping the lower-fps second (a dip must survive), so memory stays flat on very long games.
export function thinSamples(samples) {
  const out = [];
  for (let i = 0; i < samples.length; i += 2) {
    const a = samples[i], b = samples[i + 1];
    out.push(!b ? a : (num(b.fps) != null && (num(a.fps) == null || b.fps < a.fps)) ? b : a);
  }
  return out;
}
// samples: [{t (ms since start), fps, cpu, gpu, ram, disk, top}], agg: exact running totals kept by the recorder (optional)
export function computeStory({ game, startedAt, samples, prev = null, agg = null }) {
  const withFps = samples.filter((s) => num(s.fps) != null);
  if (withFps.length < MIN_FPS_SAMPLES) return null;
  const sum = agg ? agg.sum : withFps.reduce((a, s) => a + s.fps, 0), cnt = agg ? agg.n : withFps.length;
  let wi = 0; samples.forEach((s, i) => { if (num(s.fps) != null && (num(samples[wi].fps) == null || s.fps < samples[wi].fps)) wi = i; });
  const w = samples[wi], last = withFps[withFps.length - 1];
  const avg = r1(sum / cnt), low1 = r1(lowOnePct(withFps.map((s) => s.fps))), min = r1(agg && agg.min != null ? Math.min(agg.min, w.fps) : w.fps);
  const sameGame = prev && isGame(prev.game, game) && num(prev.avg) > 0;
  return {
    game, startedAt, endedAt: startedAt + last.t, durationSec: Math.max(1, Math.round(last.t / 1000)),
    avg, low1, min, worst: { t: w.t, fps: r1(w.fps), cause: assignCause(samples, wi, game) },
    prevDeltaPct: sameGame ? r1((avg - prev.avg) / prev.avg * 100) : null,
    series: downsample(samples),
  };
}

// ---------- store (stories folder) ----------
const ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const validId = (s) => ID_RE.test(String(s || ''));
export function makeId(game, startedAt) {
  const d = new Date(startedAt).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, '').toLowerCase();   // 20261217t040404
  const slug = bare(game).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'game';
  return `${d}-${slug}`;
}

export function createStory({ dataDir, now = Date.now, getGame, readSample, keep = KEEP_STORIES, maxSamples = MAX_SAMPLES } = {}) {
  const dir = path.join(dataDir, 'stories');
  let cur = null, loadedCache = new Map();
  const ids = () => { try { return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter(validId).sort(); } catch { return []; } };
  const load = (id) => { if (!validId(id)) return null; if (loadedCache.has(id)) return loadedCache.get(id); try { const j = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8')); if (!j || j.id !== id) return null; loadedCache.set(id, j); if (loadedCache.size > 4) loadedCache.delete(loadedCache.keys().next().value); return j; } catch { return null; } };
  const lastId = () => { const l = ids(); return l.length ? l[l.length - 1] : null; };
  const pub = ({ samples, ...s }) => s;

  function save(story, samples) {
    let id = makeId(story.game, story.startedAt); const have = new Set(ids()); for (let n = 2; have.has(id); n++) id = makeId(story.game, story.startedAt) + '-' + n;
    const full = { id, ...story, samples };
    atomicWrite(path.join(dir, id + '.json'), JSON.stringify(full));
    const all = ids(); for (const old of all.slice(0, Math.max(0, all.length - keep))) { try { fs.unlinkSync(path.join(dir, old + '.json')); } catch {} loadedCache.delete(old); }
    return full;
  }
  function finish() {
    const c = cur; cur = null; if (!c) return null;
    let prevSame = null; for (const id of ids().reverse()) { const j = load(id); if (j && isGame(j.game, c.game)) { prevSame = j; break; } }   // newest earlier story of the same game
    const story = computeStory({ game: c.game, startedAt: c.t0, samples: c.samples, prev: prevSame, agg: c.agg });
    if (!story) return null;
    try { return pub(save(story, c.samples)); } catch { return null; }
  }
  // called once a second
  function tick() {
    const game = getGame() || null, t = now();
    if (cur && (!game || !isGame(game, cur.game))) finish();
    if (!game) return;
    if (!cur) cur = { game, t0: t, samples: [], agg: { sum: 0, n: 0, min: null } };
    const r = readSample() || {};
    const s = { t: t - cur.t0, fps: num(r.fps), cpu: num(r.cpu), gpu: num(r.gpu), ram: num(r.ram), disk: num(r.disk), top: Array.isArray(r.top) ? r.top.slice(0, 3) : [] };
    if (s.fps != null) { cur.agg.sum += s.fps; cur.agg.n++; cur.agg.min = cur.agg.min == null ? s.fps : Math.min(cur.agg.min, s.fps); }
    cur.samples.push(s);
    if (cur.samples.length > maxSamples) cur.samples = thinSamples(cur.samples);
  }
  const last = () => { const id = lastId(); const j = id && load(id); return j ? pub(j) : null; };
  function xray(session, t) {
    const id = session === 'last' ? lastId() : session; const st = id && load(id); if (!st) return null;
    let tt = +t; if (tt >= st.startedAt) tt -= st.startedAt;   // an absolute clock time also works
    const sm = st.samples; if (!sm || !sm.length) return null;
    let bi = 0, bd = Infinity; sm.forEach((s, i) => { const d = Math.abs(s.t - tt); if (d < bd) { bd = d; bi = i; } });
    const s = sm[bi];
    return { t: s.t, fps: s.fps, cpu: s.cpu, gpu: s.gpu, ram: s.ram, disk: s.disk, top: s.top || [], suggestion: suggestionAt(sm, bi, st.game) };
  }
  return { tick, last, xray, finish, isRecording: () => !!cur, _internal: { ids, load, dir, current: () => cur } };
}

// HTTP: returns null when the path is not ours. The caller has already made sure this is the main window (never the LAN token).
export function handleStory(story, req, res, url, { json }) {
  const P = url.pathname;
  if (req.method !== 'GET') return null;
  if (P === '/api/story/last') { const s = story.last(); return s ? json(res, 200, s) : json(res, 404, { error: 'no-story' }); }
  if (P === '/api/story/xray') {
    const session = url.searchParams.get('session') || '', t = url.searchParams.get('t');
    if (!(session === 'last' || validId(session)) || t == null || t === '' || !isFinite(+t) || +t < 0) return json(res, 400, { error: 'bad-params' });
    const x = story.xray(session, +t); return x ? json(res, 200, x) : json(res, 404, { error: 'no-story' });
  }
  return null;
}
