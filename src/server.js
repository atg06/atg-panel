import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createToolsApi, createCleanup } from './pctools.js';
import { handle as pcCareHandle, sharedPcCare } from './pccare.js';
import { createStory, handleStory, buildTop } from './story.js';
import { createReady, handleReady } from './ready.js';
import { createSummary, handleSummary } from './summary.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const IS_WIN = process.platform === 'win32';

// Settings files: write a temp file next to the target, then rename over it, so a crash or full disk mid-write
// never leaves a half-written file. Windows can refuse the rename for a moment while another program
// (antivirus, the indexer) has the target open, so retry a few times.
let tmpSeq = 0;
export function writeAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${++tmpSeq}.tmp`;
  try {
    fs.writeFileSync(tmp, data);
    for (let i = 0; ; i++) {
      try { fs.renameSync(tmp, file); return; } catch (e) {
        if (i >= 5 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20 * (i + 1));
      }
    }
  } catch (e) { try { fs.unlinkSync(tmp); } catch {} throw e; }
}
// Read a JSON settings file as text; a missing or corrupt file (e.g. cut short by an old crash) gives null.
export function readJsonText(file) { try { const t = fs.readFileSync(file, 'utf8'); JSON.parse(t); return t; } catch { return null; } }
// Collect a child process's output into lines; a line longer than `max` chars is dropped instead of growing memory.
export function lineSplitter(onLine, max = 65536) {
  let buf = '';
  const feed = (chunk) => {
    buf += chunk; let i;
    while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1); onLine(line); }
    if (buf.length > max) buf = '';
  };
  feed.pending = () => buf.length;
  return feed;
}
// Child processes this server started; stopped when the server process is told to stop (Ctrl+C, SIGTERM, console closed).
const CHILDREN = new Set();
let sigHooked = false;
function trackChild(p) {
  CHILDREN.add(p); p.on('exit', () => CHILDREN.delete(p)); p.on('error', () => CHILDREN.delete(p));
  if (sigHooked) return; sigHooked = true;
  const killAll = () => { for (const c of CHILDREN) { try { c.kill(); } catch {} } CHILDREN.clear(); };
  process.on('exit', killAll);
  for (const [sig, n] of [['SIGINT', 2], ['SIGTERM', 15], ['SIGHUP', 1]]) {
    try { process.on(sig, function onSig() { killAll(); if (process.listenerCount(sig) <= 1) process.exit(128 + n); }); } catch {}
  }
}

const run = (cmd, args, timeout = 3000) =>
  new Promise((resolve) => execFile(cmd, args, { timeout, windowsHide: true }, (err, out) => resolve(err ? null : out)));

// ---------- CPU load ----------
let lastCpu = os.cpus();
let cpuPct = 0, cpuCores = [];
setInterval(() => {
  const now = os.cpus();
  let idle = 0, total = 0;
  const per = [];
  now.forEach((c, i) => {
    const p = lastCpu[i];
    let t = 0;
    for (const k in c.times) t += c.times[k] - p.times[k];
    const id = c.times.idle - p.times.idle;
    total += t; idle += id;
    per.push(t ? Math.round(100 * (1 - id / t)) : 0);
  });
  cpuCores = per;
  cpuPct = total ? Math.round(100 * (1 - idle / total)) : 0;
  lastCpu = now;
}, 1000).unref();

// ---------- GPU (NVIDIA via nvidia-smi) ----------
let gpu = null;
async function pollGpu() {
  const out = await run('nvidia-smi', ['--query-gpu=name,temperature.gpu,utilization.gpu,memory.used,memory.total,clocks.gr,power.draw,pcie.link.gen.current,pcie.link.gen.max,pcie.link.width.current,pcie.link.width.max,fan.speed', '--format=csv,noheader,nounits']);
  if (!out) { gpu = null; return; }
  const f = out.trim().split('\n')[0].split(',').map((s) => s.trim());
  const n = (v) => (v && !isNaN(+v) ? +v : null);
  gpu = { name: f[0], temp: n(f[1]), load: n(f[2]), vram: n(f[3]) != null && n(f[4]) ? (n(f[3]) / n(f[4])) * 100 : null, clock: n(f[5]), power: n(f[6]), pcie: { gen: n(f[7]), genMax: n(f[8]), width: n(f[9]), widthMax: n(f[10]) }, fanPct: n(f[11]) };
}
setInterval(pollGpu, 1000).unref();
pollGpu();

// ---------- Disk usage (system disk) ----------
let diskPct = null;
async function pollDisk() {
  if (IS_WIN) {
    const out = await run('powershell.exe', ['-NoProfile', '-Command', "$d=Get-PSDrive -Name ($env:SystemDrive.TrimEnd(':')); [math]::Round(100*$d.Used/($d.Used+$d.Free),1)"], 8000);
    diskPct = out && !isNaN(parseFloat(out)) ? parseFloat(out) : null;
  } else {
    const out = await run('df', ['-kP', '/']);
    const m = out && out.trim().split('\n')[1] && out.trim().split('\n')[1].match(/(\d+)%/);
    diskPct = m ? +m[1] : null;
  }
}
setInterval(pollDisk, 15000).unref();
pollDisk();

// ---------- LibreHardwareMonitor (optional, its built-in web server) ----------
const TYPES_LHM = ['temperature', 'load', 'fan', 'power', 'clock', 'data', 'smalldata', 'voltage', 'factor', 'control', 'throughput', 'level', 'flow'];
function classify(n, anc) {
  const val = parseFloat(String(n.Value).replace(',', '.').replace(/[^\d.\-]/g, ''));
  if (!isFinite(val)) return null;
  const parts = String(n.SensorId || '').toLowerCase().split('/').filter(Boolean);
  let type = parts.find((p) => TYPES_LHM.includes(p)) || null;
  let hw = null;
  if (parts.length) {
    const tag = parts[0];
    hw = /cpu/.test(tag) ? 'cpu' : /gpu|nvidia|^ati|amd.*gpu|radeon/.test(tag) ? 'gpu' : /lpc|motherboard|embedded/.test(tag) ? 'board' : null;
  }
  if (!hw || !type) {
    for (let i = anc.length - 1; i >= 0; i--) {
      const a = anc[i], txt = String(a.Text || '').toLowerCase(), img = String(a.ImageURL || '').toLowerCase();
      if (!type) type = /^temperatures?$/.test(txt) ? 'temperature' : /^load$/.test(txt) ? 'load' : /^fans?$/.test(txt) ? 'fan' : /^powers?$/.test(txt) ? 'power' : /^clocks?$/.test(txt) ? 'clock' : /^data$/.test(txt) ? 'data' : null;
      if (!hw && img) hw = /cpu/.test(img) ? 'cpu' : /(nvidia|ati|amd|gpu|intel)/.test(img) ? 'gpu' : /(mainboard|chip|motherboard)/.test(img) ? 'board' : null;
    }
  }
  return { hw, type, name: String(n.Text || ''), val };
}
export function parseLHM(root) {
  const out = [];
  const walk = (n, anc) => {
    const kids = n.Children || [];
    if (!kids.length && n.Value != null && n.Value !== '') { const c = classify(n, anc); if (c) out.push(c); }
    kids.forEach((k) => walk(k, [...anc, n]));
  };
  walk(root, []);
  return out;
}
export function pickLHM(list) {
  const by = (hw, type) => list.filter((s) => s.hw === hw && s.type === type);
  const pref = (arr, re) => arr.find((s) => re.test(s.name)) || null;
  const max = (arr) => (arr.length ? arr.reduce((a, b) => (b.val > a.val ? b : a)) : null);
  const r = {};
  const ct = by('cpu', 'temperature'); const t = pref(ct, /package/i) || pref(ct, /tctl|tdie|cpu die/i) || pref(ct, /core \(average\)|core average/i) || max(ct); if (t) r.cpu_temp = t.val;
  const cp = by('cpu', 'power'); const p = pref(cp, /package/i) || cp[0]; if (p) r.cpu_power = p.val;
  const fl = list.filter((s) => s.type === 'fan' && s.val > 0 && s.hw !== 'gpu'), f = pref(fl, /^cpu fan|cpu_fan|cpu opt/i) || max(fl); if (f) r.fan_rpm = f.val;   // the CPU fan, not the pump (pumps spin ~4000 rpm)
  const gt = by('gpu', 'temperature'); const g = pref(gt, /core|gpu/i) || gt[0]; if (g) r.gpu_temp = g.val;
  const gl = by('gpu', 'load'); const g1 = pref(gl, /core/i) || gl[0]; if (g1) r.gpu_load = g1.val;
  const gc = by('gpu', 'clock'); const c1 = pref(gc, /core/i) || gc[0]; if (c1) r.gpu_clock = c1.val;
  const gp = by('gpu', 'power'); const p1 = pref(gp, /package|core|total/i) || gp[0]; if (p1) r.gpu_power = p1.val;
  const cc = by('cpu', 'clock').filter((s) => /core/i.test(s.name) && !/bus/i.test(s.name)); if (cc.length) r.cpu_clock = Math.max(...cc.map((s) => s.val));
  const gf = list.filter((s) => s.hw === 'gpu' && s.type === 'fan'); if (gf.length) r.gpu_fan = gf[0].val;
  const vm = gl.find((s) => /memory/i.test(s.name) && !/controller|bus/i.test(s.name)); if (vm) r.gpu_vram = vm.val;
  const volts = list.filter((s) => s.type === 'voltage' && (s.hw === 'cpu' || s.hw === 'board') && s.val > 0.2 && s.val < 3);
  const vc = pref(volts, /vcore|cpu core|core \(svi2|^core$/i); if (vc) r.cpu_vcore = vc.val;
  const vd = pref(volts, /vdimm|dram|dimm|memory/i); if (vd) r.ram_vdimm = vd.val;
  return r;
}
let lhm = {};
let lhmUrl = 'http://127.0.0.1:8085/data.json';
let lhmFails = 0;
const SVC_DIR = path.join(os.homedir(), '.atg-panel'), SVC_FILE = path.join(SVC_DIR, 'sensors.json');
export function svcAlive(now = Date.now()) { try { return now - fs.statSync(SVC_FILE).mtimeMs < 6000; } catch { return false; } }
async function pollLhm() {
  if (svcAlive()) { try { lhm = pickLHM(parseLHM(JSON.parse(fs.readFileSync(SVC_FILE, 'utf8').replace(/^\uFEFF/, '')))); lhmFails = 0; return; } catch {} }
  if (lhmFails > 0 && lhmFails % 5 !== 0) { lhmFails++; return; }
  try {
    const r = await fetch(lhmUrl, { signal: AbortSignal.timeout(900) });
    lhm = pickLHM(parseLHM(await r.json())); lhmFails = 0;
  } catch { lhm = {}; lhmFails++; }
}
setInterval(pollLhm, 2000).unref();

// ---------- FPS and 1% lows via PresentMon (optional, experimental) ----------
const frames = new Map();     // app -> last 1s of frames
const longFrames = new Map(); // app -> last 60s of frames
let fpsInfo = { fps: null, frametime: null, app: null, low1: null, low01: null };
const IGNORE = /^(dwm|explorer|csrss|searchhost|shellexperiencehost|startmenuexperiencehost|textinputhost|applicationframehost)(\.exe)?$/i;

export function lows(ms) {
  const calc = (n, min) => {
    if (ms.length < min) return null;
    const s = [...ms].sort((a, b) => b - a), k = Math.max(1, Math.floor(s.length * n));
    return 1000 / (s.slice(0, k).reduce((a, b) => a + b, 0) / k);
  };
  return { p1: calc(0.01, 100), p01: calc(0.001, 1000) };
}
export function parsePresentMonLine(state, line, now = Date.now()) {
  if (!line.trim()) return;
  const cols = line.split(',');
  if (!state.idx) {
    const low = cols.map((c) => c.trim().toLowerCase());
    const app = low.findIndex((c) => c === 'application' || c === 'processname');
    const ms = low.findIndex((c) => c === 'msbetweenpresents' || c === 'frametime');
    if (app >= 0 && ms >= 0) state.idx = { app, ms };
    return;
  }
  const app = (cols[state.idx.app] || '').trim();
  const ms = parseFloat(cols[state.idx.ms]);
  if (!app || IGNORE.test(app) || !isFinite(ms)) return;
  for (const map of [frames, longFrames]) { let a = map.get(app); if (!a) map.set(app, (a = [])); a.push({ t: now, ms }); }
  if (bench.on && bench.ms.length < 2e6 && (!bench.app || bench.app === app)) { if (!bench.app) bench.app = app; bench.ms.push(ms); }
}
// ---------- Benchmark (like Afterburner's F9): record every frame between start and stop, then avg / 1% / 0.1% low ----------
export const bench = { on: false, t0: 0, app: null, ms: [] };
export function benchStats(ms, durS) {
  if (!ms || ms.length < 10) return null;
  const s = [...ms].sort((a, b) => b - a), tot = ms.reduce((a, b) => a + b, 0);
  const low = (p) => { const n = Math.max(1, Math.round(ms.length * p)); const w = s.slice(0, n); return 1000 / (w.reduce((a, b) => a + b, 0) / w.length); };
  return { frames: ms.length, dur: +(durS != null ? durS : tot / 1000).toFixed(1), avg: +(1000 * ms.length / tot).toFixed(1), low1: +low(0.01).toFixed(1), low01: +low(0.001).toFixed(1), maxMs: +s[0].toFixed(1) };
}
export function benchToggle(on) {
  if (on == null) on = !bench.on;
  if (on) { Object.assign(bench, { on: true, t0: Date.now(), app: null, ms: [] }); return { on: true }; }
  if (!bench.on) return { on: false };
  bench.on = false; const r = benchStats(bench.ms, (Date.now() - bench.t0) / 1000); const out = { on: false, app: bench.app, t0: bench.t0, result: r }; bench.ms = []; return out;
}
export function computeFps(now = Date.now()) {
  let best = null;
  while (spikes.length && now - spikes[0] > 60000) spikes.shift();
  for (const [app, arr] of frames) {
    while (arr.length && now - arr[0].t > 1000) arr.shift();
    if (!arr.length) { frames.delete(app); continue; }
    if (!best || arr.length > best.n) best = { app, n: arr.length, ms: arr.reduce((a, f) => a + f.ms, 0) / arr.length };
  }
  for (const [app, arr] of longFrames) { while (arr.length && now - arr[0].t > 60000) arr.shift(); if (!arr.length) longFrames.delete(app); }
  if (!best) { fpsInfo = { fps: null, frametime: null, app: null, low1: null, low01: null }; return fpsInfo; }
  const long = longFrames.get(best.app) || [];
  const l = lows(long.map((f) => f.ms));
  fpsInfo = { fps: best.n, frametime: best.ms, app: best.app, low1: l.p1, low01: l.p01 };
  detectSpikes(long, now);
  return fpsInfo;
}
setInterval(() => computeFps(), 500).unref();

// ---------- Frame-time spikes (frame > 2.5x median), kept for the last 60 s ----------
const spikes = [];
let spikeScanT = 0, spikeMedian = 0, spikeMedianT = 0;
function detectSpikes(long, now) {
  if (!long.length) return;
  if (now - spikeMedianT > 2000 || !spikeMedian) {
    const s = long.map((f) => f.ms).sort((a, b) => a - b);
    spikeMedian = s[Math.floor(s.length / 2)] || 0; spikeMedianT = now;
  }
  if (spikeMedian > 0) {
    for (const f of long) {
      if (f.t <= spikeScanT) continue;
      if (f.ms > 2.5 * spikeMedian && (!spikes.length || f.t - spikes[spikes.length - 1] > 200)) spikes.push(f.t);
    }
  }
  spikeScanT = long[long.length - 1].t;
  while (spikes.length && now - spikes[0] > 60000) spikes.shift();
}
export const getSpikes = () => [...spikes];

// ---------- Background process sampler (runs ONLY while a game is detected) ----------
const PROC_SKIP = /^(idle|_total|system|system idle process|memory compression|registry|presentmon[\w.\-]*|node(\.exe)?|electron(\.exe)?|powershell(\.exe)?|pwsh(\.exe)?|conhost(\.exe)?|ps)$/i;
const PROC_KEEP_SAMPLES = 400, PROC_PER_SAMPLE = 15, PROC_TIMEOUT = process.platform === 'win32' ? 9000 : 3000;
const procSamples = []; // {t, procs:[{name,cpu,disk,ramMB}]}

const normName = (n) => String(n || '').replace(/#\d+$/, '').trim();
function foldProcs(rows, exclude) {
  const ex = exclude ? String(exclude).toLowerCase() : null, by = new Map();
  for (const r of rows) {
    const name = r.name; if (!name || PROC_SKIP.test(name)) continue;
    const key = name.toLowerCase(); if (ex && (key === ex || key === ex.replace(/\.exe$/, ''))) continue;
    const o = by.get(key) || { name, cpu: 0, disk: 0, ramMB: 0 };
    o.cpu += r.cpu; o.disk += r.disk; o.ramMB += r.ramMB; by.set(key, o);
  }
  return [...by.values()].map((o) => ({ name: o.name, cpu: +o.cpu.toFixed(2), disk: +o.disk.toFixed(2), ramMB: Math.round(o.ramMB) }));
}
// Windows: JSON from Win32_PerfFormattedData_PerfProc_Process (PercentProcessorTime is per-core, so we divide by core count)
export function parseProcs(raw, { cores = os.cpus().length || 1, exclude = null, platform = process.platform } = {}) {
  let j; try { j = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return []; }
  if (j == null) return [];
  if (!Array.isArray(j)) j = [j];
  const rows = [];
  for (const p of j) {
    if (!p || typeof p !== 'object') continue;
    let name = normName(p.Name); if (!name) continue;
    if (platform === 'win32' && !/\.[a-z0-9]{2,4}$/i.test(name) && !PROC_SKIP.test(name)) name += '.exe';
    const cpu = Math.max(0, +p.PercentProcessorTime || 0) / Math.max(1, cores);
    const disk = Math.max(0, +p.IODataBytesPersec || 0) / 1048576;
    const ramMB = Math.max(0, +p.WorkingSetPrivate || 0) / 1048576;
    rows.push({ name, cpu, disk, ramMB });
  }
  return foldProcs(rows, exclude);
}
// Windows fallback when the performance-counter class is missing (seen on real PCs: "Invalid class"):
// Win32_Process gives running totals (CPU time in 100 ns, bytes read/written); two samples give the rates.
export const WIN_PROC_PS = 'Get-CimInstance Win32_Process | Select-Object ProcessId,Name,KernelModeTime,UserModeTime,WorkingSetSize,ReadTransferCount,WriteTransferCount | ConvertTo-Json -Compress';
export function procDelta(prev, raw, now = Date.now()) {
  let j; try { j = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return { rows: null, state: prev }; }
  if (j == null) return { rows: null, state: prev }; if (!Array.isArray(j)) j = [j];
  const map = new Map(), rows = [], dt = prev && prev.t ? (now - prev.t) / 1000 : 0;
  for (const p of j) {
    if (!p || p.ProcessId == null || !p.Name) continue;
    const cpu = (+p.KernelModeTime || 0) + (+p.UserModeTime || 0), io = (+p.ReadTransferCount || 0) + (+p.WriteTransferCount || 0), key = p.ProcessId + '|' + p.Name;
    map.set(key, { cpu, io }); const o = prev && prev.map && prev.map.get(key);
    rows.push({ Name: String(p.Name).replace(/\.exe$/i, ''), PercentProcessorTime: o && dt > 0 ? Math.max(0, (cpu - o.cpu) / 1e7 / dt * 100) : 0, IODataBytesPersec: o && dt > 0 ? Math.max(0, (io - o.io) / dt) : 0, WorkingSetPrivate: +p.WorkingSetSize || 0 });
  }
  return { rows, state: { t: now, map }, ready: dt > 0 };
}
let winProcState = null, winPerfBroken = false;
async function winProcs() {
  if (!winPerfBroken) {
    const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Select-Object Name,PercentProcessorTime,IODataBytesPersec,WorkingSetPrivate | ConvertTo-Json -Compress'], PROC_TIMEOUT);
    if (out && out.trim()) return out; winPerfBroken = true;   // class missing or too slow: use Win32_Process from now on
  }
  let r = null;
  for (let i = 0; i < 2; i++) {
    const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', WIN_PROC_PS], PROC_TIMEOUT); if (!out) return null;
    r = procDelta(winProcState, out); winProcState = r.state; if (r.ready) break; await new Promise((ok) => setTimeout(ok, 1000));
  }
  return r && r.rows;
}
// Linux/mac fallback: output of `ps -eo comm=,pcpu=,rss=` (pcpu is a lifetime average, so only a rough guide)
export function parsePs(text, { cores = os.cpus().length || 1, exclude = null } = {}) {
  const rows = [];
  for (const line of String(text || '').split('\n')) {
    const m = line.match(/^\s*(.*?)\s+([\d.]+)\s+(\d+)\s*$/); if (!m) continue;
    rows.push({ name: m[1].split('/').pop(), cpu: (+m[2] || 0) / Math.max(1, cores), disk: 0, ramMB: (+m[3] || 0) / 1024 });
  }
  return foldProcs(rows, exclude);
}
const score = (o) => o.cpu + o.disk / 10;
function tally(list) {
  const by = new Map(), n = list.length;
  for (const s of list) for (const p of s.procs) {
    const k = p.name.toLowerCase(); const o = by.get(k) || { name: p.name, cpu: 0, disk: 0, ramMB: 0, samples: 0 };
    o.cpu += p.cpu; o.disk += p.disk; o.ramMB = Math.max(o.ramMB, p.ramMB); o.samples++; by.set(k, o);
  }
  return { by, n };
}
// Average over every sample in the window (a process absent from a sample counts as 0).
// If spike times are given, each row also gets atSpikes (average over samples within +-5 s of a spike).
export function aggregateTop(samples, since = 0, { spikes: spk = [], limit = 5, bySpikes = false, window = 5000 } = {}) {
  const inWin = samples.filter((s) => s.t >= since);
  const all = tally(inWin);
  const near = spk.length ? inWin.filter((s) => spk.some((t) => Math.abs(s.t - t) <= window)) : [];
  const sp = tally(near);
  const rows = [];
  for (const [k, o] of all.by) {
    const q = sp.by.get(k);
    rows.push({
      name: o.name, cpu: +(o.cpu / all.n).toFixed(2), disk: +(o.disk / all.n).toFixed(2), ramMB: o.ramMB, samples: o.samples,
      atSpikes: spk.length ? (q && sp.n ? { cpu: +(q.cpu / sp.n).toFixed(2), disk: +(q.disk / sp.n).toFixed(2), samples: q.samples } : { cpu: 0, disk: 0, samples: 0 }) : null,
    });
  }
  const key = bySpikes && near.length ? (r) => score(r.atSpikes) : score;
  return rows.sort((a, b) => key(b) - key(a)).slice(0, limit);
}
let procBusy = false, lastNowReq = 0, lastFull = { t: 0, procs: [] };
const demandOn = () => Date.now() - lastNowReq < 15000;
async function sampleProcs() {
  const game = fpsInfo.app;
  if ((!game && !demandOn()) || procBusy) return;   // no game and nobody asking: do nothing at all
  procBusy = true;
  try {
    let procs = null;
    if (IS_WIN) {
      const out = await winProcs();
      if (out) procs = parseProcs(out, { exclude: game });
    } else {
      const out = await run('ps', ['-eo', 'comm=,pcpu=,rss=', '--sort=-pcpu'], PROC_TIMEOUT);
      if (out) procs = parsePs(out, { exclude: game });
    }
    if (procs) {
      procs.sort((a, b) => score(b) - score(a));
      lastFull = { t: Date.now(), procs: procs.slice(0, 300) };
      if (game) { procSamples.push({ t: lastFull.t, procs: procs.slice(0, PROC_PER_SAMPLE) }); while (procSamples.length > PROC_KEEP_SAMPLES) procSamples.shift(); }
    }
  } catch {} finally { procBusy = false; }
}
setInterval(sampleProcs, 5000).unref();
// On-demand top list (works without a game). Read-only: there is deliberately no kill endpoint here.
export function topNow(by = 'cpu', n = 5, list = lastFull.procs) {
  const key = { cpu: (p) => p.cpu, ram: (p) => p.ramMB, disk: (p) => p.disk }[by] || ((p) => p.cpu);
  return [...list].sort((a, b) => key(b) - key(a)).slice(0, Math.max(1, Math.min(20, n | 0 || 5))).map((p) => ({ name: p.name, cpu: p.cpu, ramMB: p.ramMB, diskMBs: p.disk }));
}
export async function procsNow(by, n) {
  lastNowReq = Date.now();
  if (Date.now() - lastFull.t > 6000) await sampleProcs();
  return { t: lastFull.t, procs: topNow(by, n) };
}
export const procsTop = (since, withSpikes, bySpikes) => aggregateTop(procSamples, since, { spikes: withSpikes ? getSpikes() : [], bySpikes });

let pmInfo = { exe: null, startedAt: 0, exited: false, code: null, err: '', lastLine: 0 };
function startPresentMon(exe, extraArgs) {
  const args = extraArgs || ['--output_stdout', '--stop_existing_session', '--no_console_stats'];
  const state = {};
  pmInfo = { exe, startedAt: Date.now(), exited: false, code: null, err: '', lastLine: 0 };
  const p = spawn(exe, args, { windowsHide: true });
  p.on('exit', (c) => { pmInfo.exited = true; pmInfo.code = c; });
  p.stdout.setEncoding('utf8');
  p.stdout.on('data', lineSplitter((line) => { pmInfo.lastLine = Date.now(); parsePresentMonLine(state, line); }));
  p.on('error', (e) => { pmInfo.exited = true; pmInfo.err = String(e.message).slice(0, 300); console.error('PresentMon could not start: ' + e.message); });
  p.stderr.on('data', (d) => { pmInfo.err = (pmInfo.err + d.toString()).slice(-300); });
  trackChild(p);
  return p;
}


// ---------- Network speed (on demand: only sampled while a client keeps asking for sensors) ----------
let lastSensorsAt = 0;
let netPrev = null, netRate = { down: null, up: null }, netBusy = false;
const NET_SKIP = /^(lo|docker\d*|veth.*|br-.*|virbr.*|tun\d*|tap\d*)$/;
export function parseNetDev(text) {
  let rx = 0, tx = 0;
  for (const line of String(text || '').split('\n')) {
    const m = line.match(/^\s*([^:\s]+):\s*(.*)$/);
    if (!m || NET_SKIP.test(m[1])) continue;
    const f = m[2].trim().split(/\s+/).map(Number);
    if (f.length >= 9 && isFinite(f[0]) && isFinite(f[8])) { rx += f[0]; tx += f[8]; }
  }
  return { rx, tx };
}
export function parseNetStats(raw) {
  let rx = 0, tx = 0;
  for (const a of arr(raw)) { rx += +a.ReceivedBytes || 0; tx += +a.SentBytes || 0; }
  return { rx, tx };
}
// bytes counters -> megabits per second; null on first sample or counter reset
export function netMbps(prev, cur) {
  if (!prev || !cur || cur.t <= prev.t) return { down: null, up: null };
  const dt = (cur.t - prev.t) / 1000, d = cur.rx - prev.rx, u = cur.tx - prev.tx;
  if (d < 0 || u < 0) return { down: null, up: null };
  return { down: (d * 8) / 1e6 / dt, up: (u * 8) / 1e6 / dt };
}
async function sampleNet() {
  if (netBusy) return;
  if (Date.now() - lastSensorsAt > 10000) { netPrev = null; netRate = { down: null, up: null }; return; }
  netBusy = true;
  try {
    let c = null;
    if (IS_WIN) {
      const out = await run('powershell.exe', ['-NoProfile', '-Command', "Get-NetAdapter -Physical -ErrorAction SilentlyContinue | Where-Object Status -eq 'Up' | Get-NetAdapterStatistics | Select-Object ReceivedBytes,SentBytes | ConvertTo-Json -Compress"], 4000);
      if (out && out.trim()) { try { c = parseNetStats(JSON.parse(out)); } catch {} }
    } else {
      try { c = parseNetDev(fs.readFileSync('/proc/net/dev', 'utf8')); } catch {}
    }
    if (c) { c.t = Date.now(); netRate = netMbps(netPrev, c); netPrev = c; }
  } finally { netBusy = false; }
}
setInterval(sampleNet, 2000).unref();

// ---------- Disk health (cached 60 s, fetched in the background) ----------
export function parseDisks(raw) {
  const n = (v) => (v == null || v === '' || isNaN(+v) ? null : +v);
  const disks = arr(raw).map((d) => ({
    model: String(d.FriendlyName || d.Model || '').trim(),
    gb: d.Size ? Math.round(+d.Size / 1e9) : null,
    type: String(d.MediaType || '').trim() || null,
    health: String(d.HealthStatus || '').trim() || null,
    tempC: n(d.Temperature) > 0 ? n(d.Temperature) : null,
    wearPct: n(d.Wear),
    readErrors: n(d.ReadErrorsTotal),
    powerOnHours: n(d.PowerOnHours),
  })).filter((d) => d.model);
  const hot = disks.filter((d) => d.tempC != null).sort((a, b) => b.tempC - a.tempC)[0];
  return { available: disks.length > 0, disks, hottest: hot ? hot.tempC : null };
}
// smartctl -j -a output of one device -> same shape as parseDisks input
export function parseSmartctl(j) {
  if (!j) return null;
  const nvme = j.nvme_smart_health_information_log;
  return {
    Model: j.model_name, Size: j.user_capacity && j.user_capacity.bytes, MediaType: j.rotation_rate === 0 ? 'SSD' : j.rotation_rate ? 'HDD' : (j.device && j.device.protocol === 'NVMe' ? 'SSD' : ''),
    HealthStatus: j.smart_status ? (j.smart_status.passed ? 'Healthy' : 'Unhealthy') : null,
    Temperature: j.temperature && j.temperature.current, Wear: nvme ? nvme.percentage_used : null,
    ReadErrorsTotal: nvme ? nvme.media_errors : null, PowerOnHours: j.power_on_time && j.power_on_time.hours,
  };
}
const DISK_PS = "$ErrorActionPreference='SilentlyContinue';@(Get-PhysicalDisk|ForEach-Object{$r=$_|Get-StorageReliabilityCounter;[pscustomobject]@{FriendlyName=$_.FriendlyName;Size=$_.Size;MediaType=[string]$_.MediaType;HealthStatus=[string]$_.HealthStatus;Temperature=$r.Temperature;Wear=$r.Wear;ReadErrorsTotal=$r.ReadErrorsTotal;PowerOnHours=$r.PowerOnHours}})|ConvertTo-Json -Compress";
let diskCache = { available: false, disks: [], hottest: null }, diskAt = 0, diskBusy = false;
async function fetchDisks() {
  let raw = null;
  if (IS_WIN) {
    const out = await run('powershell.exe', ['-NoProfile', '-Command', DISK_PS], 15000);
    try { raw = JSON.parse(out); } catch {}
  } else {
    const scan = await run('smartctl', ['--scan', '-j'], 4000);
    let devs = []; try { devs = (JSON.parse(scan).devices || []).map((d) => d.name).slice(0, 8); } catch {}
    const list = [];
    for (const dev of devs) { const o = await run('smartctl', ['-j', '-a', dev], 6000); try { const p = parseSmartctl(JSON.parse(o)); if (p) list.push(p); } catch {} }
    raw = list;
  }
  return parseDisks(raw);
}
export async function getDisks() {
  if (Date.now() - diskAt < 60000) return diskCache;
  if (diskBusy) return diskCache;
  diskBusy = true;
  try { diskCache = await fetchDisks(); } catch {} finally { diskAt = Date.now(); diskBusy = false; }
  return diskCache;
}

// ---------- Monitor page (NZXT-style overview): every drive, RAM in GB, GPU use per program. Only runs while the page is open. ----------
export function parseDrives(raw) {
  let j; try { j = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return []; }
  if (!j) return []; if (!Array.isArray(j)) j = [j];
  return j.map((d) => ({ name: String(d.Name || d.DeviceID || '').slice(0, 8), label: String(d.Label || d.VolumeName || '').slice(0, 40), usedGB: Math.round(((+d.Size || 0) - (+d.Free || +d.FreeSpace || 0)) / 1e9), totalGB: Math.round((+d.Size || 0) / 1e9) })).filter((d) => d.name && d.totalGB > 0).slice(0, 12);
}
export function parseGpuProcs(raw) {   // "\GPU Engine(pid_1234_..._engtype_3D)" samples -> { pid: percent }
  let j; try { j = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return {}; }
  if (!j) return {}; if (!Array.isArray(j)) j = [j]; const by = {};
  for (const x of j) { const m = /pid_(\d+)_.*engtype_3d/i.exec(String(x && x.Path || x && x.InstanceName || '')); if (m) by[m[1]] = (by[m[1]] || 0) + Math.max(0, +x.CookedValue || 0); }
  return by;
}
let monCache = { t: 0, drives: [], gpuByName: {} }, monBusy = false;
const MON_PS = "$ErrorActionPreference='SilentlyContinue';$d=@(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3'|Select-Object @{n='Name';e={$_.DeviceID}},@{n='Label';e={$_.VolumeName}},Size,@{n='Free';e={$_.FreeSpace}});$g=@((Get-Counter '\\GPU Engine(*engtype_3D)\\Utilization Percentage' -EA 0).CounterSamples|Where-Object {$_.CookedValue -gt 0.1}|Select-Object Path,CookedValue);$p=@{};Get-Process|ForEach-Object{$p[[string]$_.Id]=$_.ProcessName};$n=@{};Get-NetTCPConnection -State Established -EA 0|Group-Object OwningProcess|ForEach-Object{$n[[string]$_.Name]=$_.Count};[pscustomobject]@{d=$d;g=$g;p=$p;n=$n}|ConvertTo-Json -Depth 4 -Compress";
async function pollMonitor() {
  if (monBusy) return; monBusy = true;
  try {
    if (IS_WIN) {
      const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', MON_PS], 9000); let j = null; try { j = JSON.parse(out); } catch {}
      if (j) { const by = parseGpuProcs(j.g), names = j.p || {}, gn = {}; for (const [pid, v] of Object.entries(by)) { const n = (names[pid] || 'pid ' + pid) + '.exe'; gn[n.toLowerCase()] = (gn[n.toLowerCase()] || 0) + v; } const cn = {}; for (const [pid, c] of Object.entries(j.n || {})) { const k = ((names[pid] || 'pid ' + pid) + '.exe').toLowerCase(); cn[k] = (cn[k] || 0) + (+c || 0); } monCache = { t: Date.now(), drives: parseDrives(j.d), gpuByName: gn, connByName: cn }; }
    } else {
      const out = await run('df', ['-kP', '-x', 'tmpfs', '-x', 'devtmpfs', '-x', 'overlay'], 4000); const drives = [];
      for (const line of String(out || '').trim().split('\n').slice(1)) { const f = line.split(/\s+/); if (f.length >= 6 && +f[1] > 1e6) drives.push({ name: f[5].slice(0, 12), label: '', usedGB: Math.round(+f[2] / 1e6), totalGB: Math.round(+f[1] / 1e6) }); }
      monCache = { t: Date.now(), drives: drives.slice(0, 8), gpuByName: {} };
    }
  } catch {} finally { monBusy = false; }
}
export async function monitorNow() {
  lastNowReq = Date.now();
  if (Date.now() - monCache.t > 4000) await pollMonitor();
  if (Date.now() - lastFull.t > 6000) await sampleProcs();
  const total = os.totalmem(), free = os.freemem();
  const procs = [...lastFull.procs].sort((a, b) => b.cpu - a.cpu).slice(0, 40).map((p) => ({ name: p.name, cpu: p.cpu, ramMB: p.ramMB, diskMBs: p.disk, gpu: monCache.gpuByName[String(p.name).toLowerCase()] ?? null, conn: (monCache.connByName || {})[String(p.name).toLowerCase()] ?? null }));
  return { t: Date.now(), ram: { usedGB: +((total - free) / 1073741824).toFixed(1), totalGB: +(total / 1073741824).toFixed(1) }, drives: monCache.drives, procs,
    cpu: { clock: lhm.cpu_clock ?? null, fan: lhm.fan_rpm ?? null }, gpu: { fanPct: gpu && gpu.fanPct != null ? gpu.fanPct : null, fanRpm: lhm.gpu_fan ?? null, name: gpu && gpu.name } };
}

// ---------- Extras: Windows notifications, tray temperature, media, app shortcuts, ending a program, calendar, RGB (OpenRGB), fans ----------
const DATA_DIR = path.join(os.homedir(), '.atg-panel'), MEDIA_DIR = path.join(DATA_DIR, 'media');
const TOOLS_SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'tools');
const b64 = (x) => Buffer.from(String(x || ''), 'utf8').toString('base64');
let lastToast = 0;
export function notify(title, body) {
  if (!IS_WIN || Date.now() - lastToast < 8000) return false; lastToast = Date.now();
  try { spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(TOOLS_SRC, 'toast.ps1'), '-t', b64(String(title).slice(0, 80)), '-b', b64(String(body).slice(0, 200))], { windowsHide: true, stdio: 'ignore' }).on('error', () => {}); } catch {}
  return true;
}
let tray = null;
export function setTray(on) {
  if (!IS_WIN) return { on: false, reason: 'windows-only' };
  if (on && !tray) { try { tray = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-STA', '-ExecutionPolicy', 'Bypass', '-File', path.join(TOOLS_SRC, 'tray.ps1')], { windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'] }); tray.on('exit', () => { tray = null; }); tray.on('error', () => { tray = null; }); tray.stdin.on('error', () => {}); trackChild(tray); } catch { tray = null; } }
  if (!on && tray) { try { tray.stdin.end(); tray.kill(); } catch {} tray = null; }
  return { on: !!tray };
}
setInterval(() => { if (!tray) return; try { const s = sensors(); tray.stdin.write(`${Math.round(s.gpu_temp ?? 0)} ${Math.round(s.cpu_temp ?? 0)}\n`); } catch {} }, 2000).unref();
export function prefsGet() { try { const j = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'prefs.json'), 'utf8')); return j && typeof j === 'object' && !Array.isArray(j) ? j : {}; } catch { return {}; } }
export function prefsSet(p) { const cur = { ...prefsGet(), ...p }; try { writeAtomic(path.join(DATA_DIR, 'prefs.json'), JSON.stringify(cur)); } catch {} return cur; }
if (prefsGet().tray) setTimeout(() => setTray(true), 3000);
export const safeMediaName = (n) => { const m = /^([A-Za-z0-9_-]{1,60})\.(png|jpe?g|gif|webp|mp4|webm)$/i.exec(String(n || '')); return m ? m[1] + '.' + m[2].toLowerCase() : null; };
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };
// Programs the player may never end from the panel: Windows itself would crash or lock up.
export const NO_KILL = new Set(['system', 'system idle process', 'idle', 'registry', 'smss.exe', 'csrss.exe', 'wininit.exe', 'winlogon.exe', 'services.exe', 'lsass.exe', 'svchost.exe', 'dwm.exe', 'explorer.exe', 'fontdrvhost.exe', 'memory compression', 'secure system', 'node.exe', 'msedge.exe', 'electron.exe', 'powershell.exe', 'conhost.exe', 'sihost.exe', 'ctfmon.exe', 'audiodg.exe', 'msmpeng.exe']);
export function killProgram(name) {
  const n = String(name || '').trim().toLowerCase();
  if (!/^[a-z0-9 ._()+-]{1,80}\.exe$/i.test(n)) return { ok: false, error: 'bad-name' };
  if (NO_KILL.has(n)) return { ok: false, error: 'protected' };
  if (!IS_WIN) return { ok: false, error: 'windows-only' };
  return new Promise((res) => execFile('taskkill.exe', ['/IM', n, '/F'], { windowsHide: true, timeout: 8000 }, (e) => res(e ? { ok: false, error: 'failed' } : { ok: true })));
}
export function launchApp(i) {
  let apps = []; try { apps = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'apps.json'), 'utf8')) || []; } catch {}
  const a = apps[i]; if (!a || typeof a.path !== 'string' || !/^[A-Za-z]:\\[^"<>|*?]{1,250}$/.test(a.path)) return { ok: false, error: 'not-found' };
  if (!IS_WIN) return { ok: false, error: 'windows-only' };
  try { spawn('explorer.exe', [a.path], { detached: true, stdio: 'ignore', windowsHide: false }).unref(); return { ok: true }; } catch { return { ok: false, error: 'failed' }; }
}
export function parseIcs(text, from = Date.now(), days = 14) {
  const out = [], un = String(text || '').replace(/\r?\n[ \t]/g, '');
  for (const ev of un.split('BEGIN:VEVENT').slice(1)) {
    const g = (k) => { const m = new RegExp('^' + k + '[^:\\n]*:(.*)$', 'm').exec(ev); return m ? m[1].trim() : ''; };
    const d = g('DTSTART'), m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/.exec(d); if (!m) continue;
    const t = m[4] ? (m[7] ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime()) : new Date(+m[1], m[2] - 1, +m[3]).getTime();
    if (t >= from - 3600e3 && t <= from + days * 864e5) out.push({ t, allDay: !m[4], title: g('SUMMARY').replace(/\\([,;n])/g, (x, c) => (c === 'n' ? ' ' : c)).slice(0, 80) });
  }
  return out.sort((a, b) => a.t - b.t).slice(0, 30);
}
async function fetchIcs(u) {
  let url; try { url = new URL(String(u).replace(/^webcal:/i, 'https:')); } catch { return { error: 'bad-url' }; }
  if (url.protocol !== 'https:') return { error: 'https-only' };
  try { const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000) }); if (!r.ok) return { error: 'http ' + r.status }; const t = await r.text(); return { events: parseIcs(t.slice(0, 3e6)) }; } catch { return { error: 'fetch' }; }
}
// OpenRGB SDK (protocol 0): every brand OpenRGB supports. OpenRGB must be running with "SDK Server" on.
export function orgbPacket(dev, id, data = Buffer.alloc(0)) { const h = Buffer.alloc(16); h.write('ORGB', 0, 'ascii'); h.writeUInt32LE(dev, 4); h.writeUInt32LE(id, 8); h.writeUInt32LE(data.length, 12); return Buffer.concat([h, data]); }
export function orgbColorCount(d) {   // walk OpenRGB controller data (protocol 0) to the LED colour count
  try {
    let o = 4; const u16 = () => { const v = d.readUInt16LE(o); o += 2; return v; }, u32 = () => { const v = d.readUInt32LE(o); o += 4; return v; }, str = () => { const n = u16(); o += n; };
    o += 4; for (let i = 0; i < 5; i++) str();
    const modes = u16(); o += 4;
    for (let i = 0; i < modes; i++) { str(); o += 4 * 9; const nc = u16(); o += 4 * nc; }
    const zones = u16();
    for (let i = 0; i < zones; i++) { str(); o += 4 * 4; const ml = u16(); if (ml > 0) { const h = u32(), w = u32(); o += 4 * h * w; } }
    const leds = u16(); for (let i = 0; i < leds; i++) { str(); o += 4; }
    return u16();
  } catch { return 0; }
}
const RGB_CONTROL = process.env.ATG_RGB_CONTROL === '1';   // off by default: without the I2C driver OpenRGB only reached some devices and the lights went dark
async function openrgb(color) {
  if (!RGB_CONTROL) return { ok: false, error: 'disabled' };   // OpenRGB not running yet? start the copy our installer put down (SDK server, minimised) and try again
  let r = await openrgbOnce(color);
  if (!r.ok && r.error === 'openrgb-not-running' && IS_WIN) { const exe = readTools().openrgb; if (!exe || !fs.existsSync(exe)) return { ok: false, error: 'openrgb-missing' };
    try { spawn(exe, ['--server', '--startminimized'], { detached: true, stdio: 'ignore', cwd: path.dirname(exe) }).unref(); } catch { return { ok: false, error: 'openrgb-start' }; }
    for (let i = 0; i < 6 && !r.ok; i++) { await new Promise((res) => setTimeout(res, 2500)); r = await openrgbOnce(color); } }
  return r;
}
async function openrgbOnce(color) {
  const net = await import('node:net');
  return new Promise((resolve) => {
    const sock = net.connect(6742, '127.0.0.1'); let buf = Buffer.alloc(0), step = 0, count = 0, idx = 0, done = false, lit = 0;
    const end = (r) => { if (done) return; done = true; try { sock.end(); } catch {} resolve(r); };
    sock.setTimeout(6000, () => end({ ok: false, error: 'timeout' }));
    sock.on('error', () => end({ ok: false, error: 'openrgb-not-running' }));
    sock.on('connect', () => { sock.write(orgbPacket(0, 50, Buffer.from('ATG Panel\0'))); sock.write(orgbPacket(0, 0)); });
    const [r, g, b] = color === 'off' ? [0, 0, 0] : [1, 3, 5].map((i) => parseInt(String(color).slice(i, i + 2), 16) || 0);
    sock.on('data', (ch) => {
      buf = Buffer.concat([buf, ch]);
      while (buf.length >= 16) {
        const size = buf.readUInt32LE(12); if (buf.length < 16 + size) return; const id = buf.readUInt32LE(8), data = buf.subarray(16, 16 + size); buf = buf.subarray(16 + size);
        if (id === 0) { count = data.readUInt32LE(0); if (!count) return end({ ok: false, error: 'no-devices' }); sock.write(orgbPacket(0, 1)); }
        else if (id === 1) {
          const n = orgbColorCount(data); sock.write(orgbPacket(idx, 1100));
          if (n) { const p = Buffer.alloc(6 + n * 4); p.writeUInt32LE(p.length, 0); p.writeUInt16LE(n, 4); for (let k = 0; k < n; k++) { p[6 + k * 4] = r; p[7 + k * 4] = g; p[8 + k * 4] = b; } sock.write(orgbPacket(idx, 1050, p)); lit++; }
          idx++; if (idx < count) sock.write(orgbPacket(idx, 1)); else setTimeout(() => end({ ok: true, devices: count, lit }), 300);
        }
      }
    });
  });
}
let fanMode = { pct: -1 }, fanBusy = false;
let fanFlip = false;
const FAN_CONTROL = process.env.ATG_FAN_CONTROL === '1';   // off by default: 'automatic' also let the graphics card stop its fans (normal zero-rpm) and confused the user; needs a better design (per-fan, curves, CPU/GPU separated)
async function setFans(pct) {
  if (!FAN_CONTROL) return { ok: false, error: 'disabled' };
  if (!IS_WIN) return { ok: false, error: 'windows-only' };
  const lp = readTools().lhm, dll = lp ? path.join(path.dirname(lp), 'LibreHardwareMonitorLib.dll') : '';
  if (svcAlive()) {   // the sensor service has administrator rights: just leave it the number
    fanFlip = !fanFlip; fs.writeFileSync(path.join(SVC_DIR, 'fan-request.json'), String(Math.round(pct)) + (fanFlip ? ' ' : ''));   // only the number (a trailing space toggles so the same number can be sent again); never digits after it
    for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 500)); try { const a = JSON.parse(fs.readFileSync(path.join(SVC_DIR, 'fan-ack.json'), 'utf8')); if (a.pct === Math.round(pct)) { fanMode = { pct }; return { ok: true, fans: a.fans }; } } catch {} }
    return { ok: false, error: 'service-silent' };
  }
  if (!dll || !fs.existsSync(dll)) return { ok: false, error: 'lhm-missing' };
  if (fanBusy) return { ok: false, error: 'busy' }; fanBusy = true;
  try { const out = String(await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(TOOLS_SRC, 'fan.ps1'), '-Dll', dll, '-Pct', String(pct)], 20000) || ''); const m = /OK (\d+)/.exec(out);
    if (m) { fanMode = { pct }; return { ok: true, fans: +m[1] }; } return { ok: false, error: /admin/.test(out) ? 'needs-admin' : 'failed' }; } finally { fanBusy = false; }
}
// safety: a manual fan speed is dropped the moment anything gets hot, control goes back to the BIOS / card
setInterval(() => { if (fanMode.pct < 0 || fanBusy) return; try { const s = sensors(); if ((s.gpu_temp ?? 0) >= 85 || (s.cpu_temp ?? 0) >= 90) setFans(-1); } catch {} }, 5000).unref();
async function extrasApi(req, res, url, isMain) {
  const P = url.pathname, body = (n) => readJsonBody(req, n);
  const mm = P.match(/^\/api\/media\/([^/]+)$/);
  if (mm && req.method === 'GET') { let dn = null; try { dn = decodeURIComponent(mm[1]); } catch {} const n = safeMediaName(dn); if (!n) return json(res, 400, { error: 'bad-name' }); try { const b = fs.readFileSync(path.join(MEDIA_DIR, n)); res.writeHead(200, { 'content-type': MIME[n.split('.').pop()], 'cache-control': 'private, max-age=3600' }); return res.end(b); } catch { return json(res, 404, { error: 'not found' }); } }
  if (!isMain) return json(res, 403, { error: 'main-only' });
  if (P === '/api/notify' && req.method === 'POST') { const b = await body(2000); return json(res, 200, { ok: notify(b.title || 'ATG Panel', b.body || '') }); }
  if (P === '/api/tray' && req.method === 'POST') { const b = await body(100); prefsSet({ tray: !!b.on }); return json(res, 200, setTray(!!b.on)); }
  if (P === '/api/tray' && req.method === 'GET') return json(res, 200, { on: !!tray, saved: !!prefsGet().tray });
  if (P === '/api/media' && req.method === 'POST') { const b = await readJsonBody(req, 70e6); const n = safeMediaName(b.name); if (!n || typeof b.data !== 'string') return json(res, 400, { error: 'bad' }); try { writeAtomic(path.join(MEDIA_DIR, n), Buffer.from(b.data, 'base64')); } catch { return json(res, 500, { error: 'write' }); } return json(res, 200, { ok: true, name: n }); }
  if (P === '/api/media' && req.method === 'DELETE') { const n = safeMediaName(url.searchParams.get('name')); if (n) try { fs.unlinkSync(path.join(MEDIA_DIR, n)); } catch {} return json(res, 200, { ok: true }); }
  if (P === '/api/launch' && req.method === 'POST') { const b = await body(100); return json(res, 200, launchApp(+b.i)); }
  if (P === '/api/procs/kill' && req.method === 'POST') { const b = await body(300); return json(res, 200, await killProgram(b.name)); }
  if (P === '/api/ics' && req.method === 'GET') return json(res, 200, await fetchIcs(url.searchParams.get('url') || ''));
  if (P === '/api/rgb' && req.method === 'POST') { const b = await body(100); const c = b.color === 'off' ? 'off' : /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : null; if (!c) return json(res, 400, { error: 'bad-color' }); prefsSet({ rgbDefault: c }); return json(res, 200, await openrgb(c)); }   // the colour picked by hand is what games give back when they end
  if (P === '/api/fan' && req.method === 'POST') { const b = await body(100); const p = b.pct === -1 ? -1 : Math.max(30, Math.min(100, Math.round(+b.pct || 0))); return json(res, 200, await setFans(p)); }
  if (P === '/api/fan' && req.method === 'GET') return json(res, 200, fanMode);
  if (P === '/api/update' && req.method === 'GET') return json(res, 200, await checkUpdate(url.searchParams.get('force') === '1'));
  if (P === '/api/update/install' && req.method === 'POST') { const b = await body(100); if (b.confirm !== true) return json(res, 400, { ok: false, error: 'not-confirmed' }); return json(res, 200, await installUpdate()); }
  if (P === '/api/gamewatch' && req.method === 'GET') return json(res, 200, { current: gameWatch.current(), events: GAME_EVENTS.slice(-20) });
  if (P === '/api/health' && req.method === 'GET') return json(res, 200, healthTrend(healthLoad()));
  return null;
}

// ---------- Updates: GitHub releases of this project; the installer is checked against GitHub's SHA-256 before it runs ----------
// Which GitHub repo to ask for updates. ATG_NO_UPDATE_CHECK=1 turns the check off (no network call at all).
export function appInfo(p, env = process.env) {
  const m = /github\.com\/([^/]+)\/([^/.]+)/.exec((p && p.repository && p.repository.url) || '');
  return { version: (p && p.version) || '0.0.0', owner: m && env.ATG_NO_UPDATE_CHECK !== '1' ? m[1] : null, repo: m ? m[2] : 'atg-panel' };
}
export const APP = (() => { try { return appInfo(JSON.parse(fs.readFileSync(path.join(here, '..', 'package.json'), 'utf8'))); } catch { return { version: '0.0.0', owner: null, repo: 'atg-panel' }; } })();
export function cmpVer(a, b) {   // 1 if a is newer than b; a pre-release (-beta) is older than the same plain version
  const p = (v) => { const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-(.+))?/.exec(String(v || '')); return m ? [+m[1], +m[2], +m[3], m[4] || null] : [0, 0, 0, null]; };
  const x = p(a), y = p(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  if (x[3] === y[3]) return 0; if (!x[3]) return 1; if (!y[3]) return -1; return x[3] > y[3] ? 1 : x[3] < y[3] ? -1 : 0;
}
export function updateFromRelease(rel, cur, owner, repo) {
  if (!rel || !rel.tag_name) return { available: false };
  const a = (rel.assets || []).find((x) => /^ATG-Panel-Setup-[\w.-]+\.exe$/.test(x.name || '')), url = a ? String(a.browser_download_url || '') : '';
  const ok = a && url.startsWith(`https://github.com/${owner}/${repo}/releases/download/`), d = a && /^sha256:([0-9a-f]{64})$/i.exec(a.digest || '');
  return { available: cmpVer(rel.tag_name, cur) > 0 && !!ok, tag: rel.tag_name, notes: String(rel.body || '').slice(0, 4000), page: rel.html_url, asset: ok ? { name: a.name, url, size: a.size, sha256: d ? d[1].toLowerCase() : null } : null };
}
export const isInstalled = () => path.resolve(path.dirname(process.execPath)) === path.resolve(here, '..');   // our installer puts node.exe next to bin/ and src/
let updCache = { t: 0, r: null }, updBusy = false;
async function checkUpdate(force) {
  if (!APP.owner) return { available: false, current: APP.version, reason: 'no-repo' };
  if (!force && updCache.r && Date.now() - updCache.t < 6 * 3600e3) return updCache.r;
  try { const r = await fetch(`https://api.github.com/repos/${APP.owner}/${APP.repo}/releases/latest`, { headers: { 'user-agent': 'atg-panel', accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) return { available: false, current: APP.version, reason: 'http ' + r.status };
    updCache = { t: Date.now(), r: { ...updateFromRelease(await r.json(), APP.version, APP.owner, APP.repo), current: APP.version, installed: isInstalled() } }; return updCache.r;
  } catch { return { available: false, current: APP.version, reason: 'offline' }; }
}
async function installUpdate() {
  if (!IS_WIN) return { ok: false, error: 'windows-only' };
  if (updBusy) return { ok: false, error: 'busy' }; updBusy = true;
  try {
    const u = await checkUpdate(true); if (!u.available || !u.asset) return { ok: false, error: 'no-update' };
    if (!u.asset.sha256) return { ok: false, error: 'no-checksum' };
    const f = path.join(os.tmpdir(), u.asset.name), r = await fetch(u.asset.url, { redirect: 'follow', headers: { 'user-agent': 'atg-panel' } });
    if (!r.ok) return { ok: false, error: 'download ' + r.status };
    const h = crypto.createHash('sha256'), out = fs.createWriteStream(f); let n = 0;
    for await (const c of r.body) { n += c.length; if (n > (u.asset.size || 3e8) * 1.01 + 1024) { out.destroy(); try { fs.unlinkSync(f); } catch {} return { ok: false, error: 'too-large' }; } h.update(c); out.write(c); }
    await new Promise((res) => out.end(res));
    if (h.digest('hex') !== u.asset.sha256) { try { fs.unlinkSync(f); } catch {} return { ok: false, error: 'hash-mismatch' }; }
    spawn(f, ['/SILENT', '/SUPPRESSMSGBOXES', '/NORESTART'], { detached: true, stdio: 'ignore' }).unref();   // the installer closes this program, updates it and starts it again
    return { ok: true, tag: u.tag };
  } catch (e) { return { ok: false, error: 'failed' }; } finally { updBusy = false; }
}
if (APP.owner) setTimeout(() => checkUpdate(false).catch(() => {}), 15000).unref();

// ---------- Game watcher: a game starts / ends -> per-game profile (fans, lights) and Game mode (close chosen programs, reopen them after) ----------
export function createGameWatch({ getGame, now = Date.now, startAfterMs = 5000, stopAfterMs = 15000, onStart = () => {}, onEnd = () => {} } = {}) {
  let cur = null, cand = null, since = 0, gone = 0;
  return {
    current: () => cur,
    tick() {
      const t = now(), g = getGame() || null;
      if (cur) { if (g === cur) gone = 0; else { if (!gone) gone = t; if (t - gone >= stopAfterMs) { const a = cur; cur = null; gone = 0; cand = null; onEnd(a); } } return; }
      if (!g) { cand = null; return; } if (g !== cand) { cand = g; since = t; return; }
      if (t - since >= startAfterMs) { cur = g; cand = null; gone = 0; onStart(g); }
    },
  };
}
const storeRead = (k, def) => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, k + '.json'), 'utf8')) ?? def; } catch { return def; } };
export const GAME_EVENTS = []; let gmClosed = [], profApplied = null;
const gev = (type, app, did) => { GAME_EVENTS.push({ t: Date.now(), type, app, did }); if (GAME_EVENTS.length > 50) GAME_EVENTS.shift(); };
async function procPaths(name) {   // where a running program lives, so Game mode can start it again afterwards
  const base = name.replace(/\.exe$/i, ''); if (!/^[\w .()+-]{1,60}$/.test(base)) return [];
  const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Get-Process -Name '${base.replace(/'/g, "''")}' -EA 0 | Select-Object -ExpandProperty Path -Unique`], 6000);
  return String(out || '').split(/\r?\n/).map((x) => x.trim()).filter((x) => /^[A-Za-z]:\\/.test(x)).slice(0, 2);
}
async function onGameStart(app) {
  const did = [], k = String(app).toLowerCase(), p = (storeRead('profiles', {}) || {})[k] || null; profApplied = null;
  if (p) { profApplied = { fan: p.fan != null, rgb: !!p.rgb };
    if (p.fan != null) { const r = await setFans(p.fan); did.push(r.ok ? `fan ${p.fan < 0 ? 'auto' : p.fan + '%'}` : 'fan: ' + r.error); }
    if (p.rgb) { const r = await openrgb(p.rgb); did.push(r.ok ? 'rgb ' + p.rgb : 'rgb: ' + r.error); } }
  const gm = storeRead('gamemode', {}) || {}; gmClosed = [];
  if (gm.on && Array.isArray(gm.list) && IS_WIN) for (const n of gm.list.slice(0, 20)) {
    const name = String(n).toLowerCase(); if (!/\.exe$/.test(name) || NO_KILL.has(name) || name === k) continue;
    const paths = await procPaths(name); if (!paths.length) continue;
    const r = await killProgram(name); if (r.ok) { gmClosed.push(...paths); did.push('closed ' + name); }
  }
  gev('start', app, did);
}
async function onGameEnd(app) {
  const did = [];
  if (profApplied) { if (profApplied.fan) { const r = await setFans(-1); did.push(r.ok ? 'fan auto' : 'fan: ' + r.error); } if (profApplied.rgb) { const c = prefsGet().rgbDefault; if (c) { const r = await openrgb(c); did.push(r.ok ? 'rgb ' + c : 'rgb: ' + r.error); } } profApplied = null; }
  for (const p of gmClosed.splice(0)) { try { spawn('explorer.exe', [p], { detached: true, stdio: 'ignore' }).unref(); did.push('reopened ' + path.basename(p)); } catch {} }
  gev('end', app, did);
}
export const gameWatch = createGameWatch({ getGame: () => { try { return computeFps().app || null; } catch { return null; } }, onStart: (a) => onGameStart(a).catch(() => {}), onEnd: (a) => onGameEnd(a).catch(() => {}) });
if (IS_WIN) setInterval(() => { try { gameWatch.tick(); } catch {} }, 2000).unref();

// ---------- Cockpit: game story + stutter x-ray (OZ-021/022), ready to play (OZ-023), one-sentence summary (OZ-020) ----------
// Reads the game watcher above; all decisions live in story.js / ready.js / summary.js (unit-tested with fakes).
const r1c = (v) => (typeof v === 'number' && isFinite(v) ? Math.round(v * 10) / 10 : null);
let storyPmAt = 0;
export const story = createStory({ dataDir: DATA_DIR, getGame: () => gameWatch.current(), readSample: () => {
  if (IS_WIN && Date.now() - storyPmAt > 5000) { storyPmAt = Date.now(); pollMonitor().catch(() => {}); }   // per-program GPU use (cached 5 s)
  const s = sensors(), last = procSamples[procSamples.length - 1];
  return { fps: fpsInfo.fps, cpu: r1c(s.cpu_load), gpu: r1c(s.gpu_load), ram: r1c(s.ram), disk: r1c(s.disk), top: buildTop(last ? last.procs : [], monCache.gpuByName, gameWatch.current()) };
} });
setInterval(() => { try { story.tick(); } catch {} }, 1000).unref();
const pcc = () => sharedPcCare()._internal;
export const ready = createReady({ dataDir: DATA_DIR, getGame: () => gameWatch.current(), pccare: { boostGet: () => pcc().boostGet(), boostSet: (b) => pcc().boostSet(b), boostApply: (h) => pcc().boostApply(h) } });
setInterval(() => { try { ready.tick(); } catch {} }, 1000).unref();
export const summary = createSummary({ health: IS_WIN ? () => pcc().health() : null, cleanup: IS_WIN ? () => createCleanup().clean(null, { dryRun: true }) : null });
async function cockpitApi(req, res, url) {   // main window only (checked by the caller): program names and PC state stay on this computer
  const c = { json, readJsonBody };
  let r = handleStory(story, req, res, url, c); if (r !== null) return r;
  r = await handleReady(ready, req, res, url, c); if (r !== null) return r;
  return handleSummary(summary, req, res, url, c);
}

// ---------- Health: temperature under load, one number per day; a slow climb over weeks means dust or old thermal paste ----------
const HEALTH_F = path.join(DATA_DIR, 'health.json');
export function healthLoad() { try { return JSON.parse(fs.readFileSync(HEALTH_F, 'utf8')) || { days: {} }; } catch { return { days: {} }; } }
let HEALTH = null, healthDirty = false;
export function healthAdd(H, s, day) {
  const d = (H.days[day] = H.days[day] || { g: [0, 0, 0], c: [0, 0, 0] }); let added = false;
  if (s.gpu_load != null && s.gpu_load >= 80 && s.gpu_temp != null) { d.g[0] += s.gpu_temp; d.g[1]++; d.g[2] = Math.max(d.g[2], s.gpu_temp); added = true; }
  if (s.cpu_load != null && s.cpu_load >= 50 && s.cpu_temp != null) { d.c[0] += s.cpu_temp; d.c[1]++; d.c[2] = Math.max(d.c[2], s.cpu_temp); added = true; }
  const keys = Object.keys(H.days).sort(); while (keys.length > 120) delete H.days[keys.shift()];
  return added;
}
export function healthTrend(H, today = new Date()) {
  const day = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  const series = []; for (let i = 59; i >= 0; i--) { const k = day(i), v = H.days[k]; series.push({ d: k, g: v && v.g[1] >= 30 ? +(v.g[0] / v.g[1]).toFixed(1) : null, c: v && v.c[1] >= 30 ? +(v.c[0] / v.c[1]).toFixed(1) : null }); }
  const avg = (arr, f) => { const x = arr.map((r) => r[f]).filter((v) => v != null); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null; };
  const recent = series.slice(-7), base = series.slice(0, 46), out = { series };
  for (const f of ['g', 'c']) { const nr = recent.filter((r) => r[f] != null).length, nb = base.filter((r) => r[f] != null).length; const r = nr >= 3 ? avg(recent, f) : null, b = nb >= 5 ? avg(base, f) : null;
    out[f] = { recent: r && +r.toFixed(1), base: b && +b.toFixed(1), delta: r != null && b != null ? +(r - b).toFixed(1) : null, warn: r != null && b != null && r - b >= 6 }; }
  out.enough = out.g.delta != null || out.c.delta != null; return out;
}
setInterval(() => { try { const s = sensors(); if (s.gpu_temp == null && s.cpu_temp == null) return; if (!HEALTH) HEALTH = healthLoad(); if (healthAdd(HEALTH, s, new Date().toISOString().slice(0, 10))) healthDirty = true; } catch {} }, 10000).unref();
setInterval(() => { if (!healthDirty) return; healthDirty = false; try { writeAtomic(HEALTH_F, JSON.stringify(HEALTH)); } catch {} }, 300000).unref();

// ---------- Sensors ----------
function sensors() {
  lastSensorsAt = Date.now();
  if (Date.now() - diskAt > 60000 && !diskBusy) getDisks();
  const total = os.totalmem(), free = os.freemem();
  const pick = (a, b) => (a != null ? a : b != null ? b : null);
  return {
    fps: fpsInfo.fps, frametime: fpsInfo.frametime, fpsApp: fpsInfo.app, fps_1low: fpsInfo.low1, fps_01low: fpsInfo.low01,
    cpu_load: cpuPct, ram: ((total - free) / total) * 100, disk: diskPct,
    cpu_temp: lhm.cpu_temp ?? null, cpu_power: lhm.cpu_power ?? null, fan_rpm: lhm.fan_rpm ?? null,
    cpu_vcore: lhm.cpu_vcore ?? null, cpu_clock: lhm.cpu_clock ?? null, ram_vdimm: lhm.ram_vdimm ?? null,
    net_down_mbps: netRate.down, net_up_mbps: netRate.up, disk_temp: diskCache.hottest,
    gpu_temp: pick(gpu && gpu.temp, lhm.gpu_temp), gpu_load: pick(gpu && gpu.load, lhm.gpu_load), gpu_vram: pick(gpu && gpu.vram, lhm.gpu_vram),
    gpu_clock: pick(gpu && gpu.clock, lhm.gpu_clock), gpu_power: pick(gpu && gpu.power, lhm.gpu_power),
    gpuName: gpu && gpu.name, gpu_pcie: gpu ? gpu.pcie : null,
    cpu_core_max: cpuCores.length ? Math.max(...cpuCores) : null, cpu_cores: cpuCores,
    topProcs: procSamples.length ? procSamples[procSamples.length - 1].procs.slice(0, 3).map((p) => ({ name: p.name, cpu: p.cpu, disk: p.disk })) : [],
  };
}

// ---------- Layout store (so the panel window and phones get the editor's layout) ----------
const layoutFile = path.join(os.homedir(), '.atg-panel', 'layout.json');
let layoutJson = readJsonText(layoutFile);
function storeLayout(text) {   // false when the file could not be written (memory still has it for this run)
  layoutJson = text;
  try { writeAtomic(layoutFile, text); return true; } catch { return false; }
}

// ---------- Session history ----------
const sessionsFile = path.join(os.homedir(), '.atg-panel', 'sessions.json');
let sessionsJson = readJsonText(sessionsFile);
function storeSessions(text) {
  sessionsJson = text;
  try { writeAtomic(sessionsFile, text); return true; } catch { return false; }
}

// ---------- Hardware info (static, cached) ----------
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const DDR = { 20: 'DDR', 21: 'DDR2', 24: 'DDR3', 26: 'DDR4', 34: 'DDR5' };
const toGB = (b) => (b ? Math.round((+b / 1073741824) * 10) / 10 : null);
export function parseHw(raw) {
  raw = raw || {};
  const cpu = arr(raw.cpu)[0] || {};
  const ram = arr(raw.ram).map((m) => {
    const speed = +m.Speed || null, conf = +m.ConfiguredClockSpeed || null;
    const type = DDR[m.SMBIOSMemoryType] || (+m.SMBIOSMemoryType ? 'Type ' + m.SMBIOSMemoryType : null);
    return { slot: String(m.DeviceLocator || m.BankLabel || '').trim(), gb: toGB(m.Capacity), type, rated: speed, running: conf, brand: String(m.Manufacturer || '').trim(), part: String(m.PartNumber || '').trim() };
  });
  const gpus = arr(raw.gpu).map((g) => ({ name: String(g.Name || '').trim(), vramGB: g.vramMiB ? Math.round((g.vramMiB / 1024) * 10) / 10 : toGB(g.AdapterRAM), driver: g.driver || g.DriverVersion || null, pcie: g.pcie || null, vramNote: g.vramMiB ? null : g.AdapterRAM && +g.AdapterRAM >= 4293918720 ? 'Windows reports at most 4 GB here' : null }));
  const board = arr(raw.board)[0] || {}, osr = arr(raw.os)[0] || {};
  const disks = arr(raw.disks).map((d) => ({ model: String(d.Model || '').trim(), gb: d.Size ? Math.round(+d.Size / 1e9) : null }));
  // Windows reports resolution/refresh per video controller, not per monitor: the first monitor gets the controller values.
  const vcs = arr(raw.displays).filter((v) => +v.CurrentHorizontalResolution > 0);
  const mons = arr(raw.monitors).map((m) => String((m && m.name) || '').trim()).filter(Boolean);
  const count = Math.max(mons.length, vcs.length);
  const displays = Array.from({ length: count }, (_, i) => {
    const v = vcs[i] || (i === 0 ? vcs[0] : null);
    return { name: mons[i] || (v && String(v.Name || '').trim()) || '', width: v ? +v.CurrentHorizontalResolution : null, height: v ? +v.CurrentVerticalResolution : null, refreshHz: v && +v.CurrentRefreshRate > 0 ? +v.CurrentRefreshRate : null, primary: i === 0 };
  });
  const rated = ram.length ? Math.max(...ram.map((r) => r.rated || 0)) : 0, run = ram.length ? Math.max(...ram.map((r) => r.running || 0)) : 0;
  return {
    available: true,
    cpu: { name: String(cpu.Name || '').trim(), cores: +cpu.NumberOfCores || null, threads: +cpu.NumberOfLogicalProcessors || null, maxMHz: +cpu.MaxClockSpeed || null },
    ram: { totalGB: ram.length ? Math.round(ram.reduce((a, r) => a + (r.gb || 0), 0)) : null, modules: ram, ratedMTs: rated || null, runningMTs: run || null, profileOff: !!(rated && run && run < rated * 0.9) },
    gpus, board: { maker: String(board.Manufacturer || '').trim(), model: String(board.Product || '').trim() },
    os: { name: String(osr.Caption || '').trim(), version: String(osr.Version || '').trim() }, disks, displays,
  };
}
const HW_PS = "$ErrorActionPreference='SilentlyContinue';@{cpu=@(Get-CimInstance Win32_Processor|Select Name,NumberOfCores,NumberOfLogicalProcessors,MaxClockSpeed);ram=@(Get-CimInstance Win32_PhysicalMemory|Select DeviceLocator,BankLabel,Capacity,Speed,ConfiguredClockSpeed,Manufacturer,PartNumber,SMBIOSMemoryType);gpu=@(Get-CimInstance Win32_VideoController|Select Name,AdapterRAM,DriverVersion);board=@(Get-CimInstance Win32_BaseBoard|Select Manufacturer,Product);os=@(Get-CimInstance Win32_OperatingSystem|Select Caption,Version);disks=@(Get-CimInstance Win32_DiskDrive|Select Model,Size);displays=@(Get-CimInstance Win32_VideoController|Select Name,CurrentRefreshRate,CurrentHorizontalResolution,CurrentVerticalResolution);monitors=@(Get-CimInstance -Namespace root/wmi WmiMonitorID|ForEach-Object{@{name=[System.Text.Encoding]::ASCII.GetString(@($_.UserFriendlyName|Where-Object{$_ -ne 0}))}})}|ConvertTo-Json -Compress -Depth 4";
let hwCache = null, hwAt = 0;
export async function getHwInfo() {
  if (hwCache && Date.now() - hwAt < 60000) return hwCache;
  let info;
  if (IS_WIN) {
    const out = await run('powershell.exe', ['-NoProfile', '-Command', HW_PS], 15000);
    let raw = null; try { raw = JSON.parse(out); } catch {}
    if (raw) {
      const nv = await run('nvidia-smi', ['--query-gpu=name,memory.total,driver_version,pcie.link.gen.current,pcie.link.width.current', '--format=csv,noheader,nounits']);
      if (nv) { const f = nv.trim().split('\n')[0].split(',').map((s) => s.trim()); const g = arr(raw.gpu); const i = g.findIndex((x) => /nvidia/i.test(x.Name || '')); if (i >= 0 && +f[1]) { g[i] = { ...g[i], vramMiB: +f[1], driver: f[2], pcie: f[3] && f[4] ? `PCIe Gen ${f[3]} x${f[4]}` : null }; raw.gpu = g; } }
      info = parseHw(raw);
    }
  }
  if (!info) {
    const c = os.cpus();
    info = { available: false, cpu: { name: (c[0] && c[0].model || '').trim(), cores: null, threads: c.length, maxMHz: c[0] ? c[0].speed : null }, ram: { totalGB: Math.round(os.totalmem() / 1073741824), modules: [], ratedMTs: null, runningMTs: null, profileOff: false }, gpus: gpu ? [{ name: gpu.name, vramGB: null, driver: null, pcie: null, vramNote: null }] : [], board: { maker: '', model: '' }, os: { name: os.type() + ' ' + os.release(), version: '' }, disks: [], displays: [] };
  }
  hwCache = info; hwAt = Date.now();
  return info;
}

// ---------- HTTP ----------
// ---------- Helper programs (PresentMon, LibreHardwareMonitor): downloaded only after the user confirms, from official GitHub Releases ----------
const testMode = () => process.env.ATG_HELPERS_TEST === '1';
const toolsDir = () => (testMode() && process.env.ATG_TOOLS_DIR) || path.join(os.homedir(), '.atg-panel', 'tools');
export const readTools = () => { try { const j = JSON.parse(fs.readFileSync(path.join(toolsDir(), 'tools.json'), 'utf8')); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
const helpersOk = () => IS_WIN || testMode();
const hstate = { presentmon: { state: 'idle' }, lhm: { state: 'idle' }, electron: { state: 'idle' }, openrgb: { state: 'idle' } };
export const HELPER_KEYS = ['presentmon', 'lhm', 'electron', 'openrgb'];
const BUSY = ['lookup', 'download', 'verify', 'unpack', 'signature'];
let ftMod = null; const ft = async () => ftMod || (ftMod = await import('../tools/fetch-tools.mjs'));
export async function helperPlan(which) {
  if (!helpersOk()) return { ok: false, code: 'windows_only' };
  try { const m = await ft(); const a = await m.plan(which, process.env); return { ok: true, plan: { tag: a.tag, name: a.name, url: a.url, size: a.size, sha256: a.sha256, label: a.label } }; }
  catch (e) { return { ok: false, code: e.code || 'lookup_failed' }; }
}
export function helperStatus() {
  const t = readTools(), has = (k) => !!(t[k] && fs.existsSync(t[k]));
  return { platform: process.platform, supported: helpersOk(), tools: { presentmon: { ...hstate.presentmon, installed: has('presentmon'), running: !!(pmInfo.exe && !pmInfo.exited) }, electron: { ...hstate.electron, installed: has('electron') }, openrgb: { ...hstate.openrgb, installed: has('openrgb') }, lhm: { ...hstate.lhm, installed: has('lhm'), reachable: Object.keys(lhm).length > 0 } } };
}
export function helperInstall(which) {
  if (!helpersOk()) return { ok: false, code: 'windows_only' };
  if (!HELPER_KEYS.includes(which)) return { ok: false, code: 'bad_tool' };
  if (BUSY.includes(hstate[which].state)) return { ok: false, code: 'busy' };
  hstate[which] = { state: 'lookup', pct: 0 };
  (async () => {
    try {
      const m = await ft();
      await m.main(['--only', which, '--yes', '--dir', toolsDir()], process.env, { log: () => {}, stage: (st, n, a) => {
        if (st === 'download') hstate[which] = { state: 'download', pct: 0, name: a.name, size: a.size };
        else if (st === 'progress') hstate[which].pct = Math.min(99, Math.round(100 * a.bytes / (a.size || a.bytes || 1)));
        else hstate[which] = { ...hstate[which], state: st, pct: st === 'lookup' ? 0 : 100 };
      } });
      hstate[which] = { state: 'done', pct: 100 }; autoStartHelpers();
    } catch (e) { hstate[which] = { state: 'error', code: e.code || 'unknown', msg: String(e.message || e).slice(0, 300) }; }
  })();
  return { ok: true };
}
let helperPmStarted = false;
export function autoStartHelpers() {   // PresentMon from tools.json when no --presentmon was given (Windows only: it is a Windows program)
  if (!IS_WIN || testMode() || helperPmStarted || (pmInfo.exe && !pmInfo.exited)) return;   // test mode: never run the fake downloaded exe
  const t = readTools(); if (t.presentmon && fs.existsSync(t.presentmon)) { helperPmStarted = true; startPresentMon(t.presentmon, null); }
}
// FPS without running as administrator: Windows lets members of "Performance Log Users" (well-known SID S-1-5-32-559)
// read the ETW frame events PresentMon needs. One UAC prompt adds this user to it; it counts after signing in again.
export const fpsPerm = { asked: false };
// Windows user names can be Turkish (Ömer, Çağrı): letters/digits of any script, plus _ . @ - and space.
// No quote of any kind (PowerShell also treats ‘ ’ ‚ ‛ as single quotes), no $ ` ; or newline, so it is safe inside '...'.
export function fpsPermCommand(user) {
  if (!/^[\p{L}\p{M}\p{N}_ .@-]{1,64}$/u.test(String(user || ''))) return null;
  return `Add-LocalGroupMember -SID 'S-1-5-32-559' -Member '${user}' -ErrorAction SilentlyContinue`;
}
// For text inside a PowerShell '...' string: double every single-quote character PowerShell recognises.
export const psQuote = (x) => String(x).replace(/['\u2018\u2019\u201A\u201B]/g, '$&$&');
export function askFpsPermission() {   // one UAC prompt: FPS group + sensor service (tools/grant.ps1)
  if (!IS_WIN) return { ok: false, code: 'windows_only' };
  const user = os.userInfo().username; if (!fpsPermCommand(user)) return { ok: false, code: 'bad_user' };
  const lp = readTools().lhm || '', grant = path.join(TOOLS_SRC, 'grant.ps1'), q = psQuote;
  const inner = `& '${q(grant)}' -User '${q(user)}' -Lhm '${q(lp)}' -Out '${q(SVC_DIR)}'`, enc = Buffer.from(inner, 'utf16le').toString('base64');
  try { const p = spawn('powershell', ['-NoProfile', '-Command', `Start-Process powershell -Verb RunAs -WindowStyle Hidden -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-EncodedCommand','${enc}'`], { windowsHide: true, stdio: 'ignore', detached: true }); p.on('error', () => {}); p.unref(); fpsPerm.asked = true; return { ok: true }; }
  catch { return { ok: false, code: 'start_failed' }; }
}
export function startLhm() {   // needs administrator rights (sensor driver): Windows shows the UAC prompt; the user can say no
  if (!IS_WIN) return { ok: false, code: 'windows_only' };
  const t = readTools(); if (!t.lhm || !fs.existsSync(t.lhm)) return { ok: false, code: 'not_installed' };
  try { const p = spawn('powershell', ['-NoProfile', '-Command', 'Start-Process -FilePath $env:ATG_F -Verb RunAs'], { env: { ...process.env, ATG_F: t.lhm }, windowsHide: true, stdio: 'ignore', detached: true }); p.on('error', () => {}); p.unref(); return { ok: true }; }
  catch { return { ok: false, code: 'start_failed' }; }
}
let windowInfo = { mode: 'browser', app: '' };
export function setWindowInfo(i) { windowInfo = { mode: String(i && i.mode || 'browser'), app: String(i && i.app || '') }; }
export async function getDiag() {
  const t = Date.now(), pm = pmInfo, n = Object.keys(lhm).length;
  const c = [];
  c.push({ id: 'presentmon', ok: fpsInfo.fps != null, state: !pm.exe ? 'not_started' : pm.exited && /access denied|erişim engellendi/i.test(pm.err || '') ? (fpsPerm.asked ? 'need_relogin' : 'need_permission') : pm.exited ? 'exited' : fpsInfo.fps != null ? 'ok' : (pm.lastLine && t - pm.lastLine < 10000) ? 'no_game' : 'silent', detail: pm.exited ? (pm.err || 'exit ' + pm.code).slice(0, 200) : '' });
  c.push({ id: 'lhm', ok: n > 0, state: n > 0 ? 'ok' : (readTools().lhm && !svcAlive()) ? 'need_permission' : lhmFails > 0 ? 'unreachable' : 'empty', detail: n ? n + ' sensors' + (svcAlive() ? ' (service)' : '') : '' });
  if (IS_WIN && svcAlive() && lhm.gpu_temp != null && lhm.cpu_temp == null) c.push({ id: 'pawnio', ok: false, state: 'missing', detail: 'https://pawnio.eu' });   // the library runs, but CPU and motherboard chips need the PawnIO driver
  c.push({ id: 'nvidia', ok: !!gpu, state: gpu ? 'ok' : (lhm.gpu_temp != null ? 'via_lhm' : 'missing'), detail: gpu ? gpu.name : '' });
  c.push({ id: 'cpu', ok: true, state: 'ok', detail: '' });
  c.push({ id: 'disk', ok: diskPct != null, state: diskPct != null ? 'ok' : 'missing', detail: '' });
  c.push({ id: 'disk_health', ok: diskCache.available, state: diskCache.available ? 'ok' : 'missing', detail: '' });
  c.push({ id: 'net', ok: netRate.down != null, state: netRate.down != null ? 'ok' : (Date.now() - lastSensorsAt < 20000 ? 'missing' : 'idle'), detail: '' });
  c.push({ id: 'powershell', ok: IS_WIN ? !!(await run('powershell', ['-NoProfile', '-Command', '1'], 4000)) : null, state: IS_WIN ? 'checked' : 'not_windows', detail: '' });
  c.push({ id: 'window', ok: windowInfo.mode === 'app' ? true : null, state: windowInfo.mode, detail: windowInfo.app });
  return { platform: process.platform, checks: c, helpers: helperStatus() };
}
const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
// Request body as text (UTF-8 decoded across chunk borders), or null when it is over `limit` chars or the client went away.
const readBody = (req, limit = 3e6) => new Promise((resolve) => {
  let b = '', done = false; const fin = (v) => { if (!done) { done = true; resolve(v); } };
  req.setEncoding('utf8');
  let over = 0;   // past the limit: stop keeping it, let the caller answer 413, drop the connection if the client keeps going
  req.on('data', (c) => { if (done) { if ((over += c.length) > 8e6) req.destroy(); return; } b += c; if (b.length > limit) { b = ''; fin(null); } });
  req.on('end', () => fin(b)); req.on('error', () => fin(null)); req.on('close', () => fin(null));
});
// A JSON object body; anything else (bad JSON, null, a number, an array, too large) gives {} so handlers can read fields safely.
const readJsonBody = async (req, limit) => { try { const v = JSON.parse(await readBody(req, limit)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
const LOOP = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const HOST_LOCAL = /^(127\.0\.0\.1|localhost)(:\d+)?$/;
const HOST_LAN = /^((127\.0\.0\.1|localhost)|(10|192\.168)\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[\w-]+\.local)(:\d+)?$/;

// ui/ files that may be served (name -> content type). Nothing else under ui/ is reachable.
export const UI_FILES = [['tokens.css', 'text/css; charset=utf-8'], ['app.css', 'text/css; charset=utf-8'], ['app.js', 'text/javascript; charset=utf-8']];

export function lanAddress() {
  for (const list of Object.values(os.networkInterfaces())) for (const i of list || []) if (i.family === 'IPv4' && !i.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address)) return i.address;
  return null;
}

export function startServer({ port = 0, presentmon = null, presentmonArgs = null, lan = false, lhm: lhmArg = null, overlay = null } = {}) {
  if (lhmArg) lhmUrl = lhmArg;
  if (presentmon) startPresentMon(presentmon, presentmonArgs); else autoStartHelpers();
  const token = crypto.randomBytes(16).toString('hex');
  const lanToken = crypto.randomBytes(16).toString('hex');
  // ui/index.html links its files by plain names, so it also works opened from disk; the pages served at / and /p/<token> get absolute /ui/ paths
  // (a relative name would resolve to /p/app.js under the phone link)
  const html = fs.readFileSync(path.join(here, '..', 'ui', 'index.html'), 'utf8').replace(/(href|src)="(tokens\.css|app\.css|app\.js)"/g, '$1="/ui/$2"');
  // Files of ui/ that the page may load: a fixed list, read once, looked up by exact name (a request path is never joined to a disk path)
  const uiFiles = new Map(UI_FILES.map(([name, type]) => [name, { type, body: fs.readFileSync(path.join(here, '..', 'ui', name)) }]));
  const toolsApi = createToolsApi();
  setTimeout(() => { ready.recover().catch(() => {}); }, 3000).unref();   // a crash or close while "ready" was on: put every setting back
  const server = http.createServer(async (req, res) => {
    try { await handle(req, res); }
    catch (e) {   // a bug in one request must never stop the program
      try { if (!res.headersSent) json(res, 500, { error: 'internal' }); else res.destroy(); } catch {}
    }
  });
  async function handle(req, res) {
    const loop = LOOP.has(req.socket.remoteAddress);
    const host = req.headers.host || '';
    if (!(lan ? HOST_LAN : HOST_LOCAL).test(host) || (!lan && !loop)) { res.writeHead(403); return res.end('forbidden'); }
    let url; try { url = new URL(req.url, 'http://localhost'); } catch { res.writeHead(400); return res.end('bad request'); }
    // The page's own style sheets and script (same Host / DNS-rebinding checks as every other route; GET and HEAD only)
    const um = url.pathname.match(/^\/ui\/([A-Za-z0-9._-]{1,40})$/);
    if (um) {
      const f = uiFiles.get(um[1]);
      if (!f) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('not found'); }
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8', allow: 'GET, HEAD' }); return res.end('method not allowed'); }
      res.writeHead(200, { 'content-type': f.type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-length': f.body.length });
      return res.end(req.method === 'HEAD' ? undefined : f.body);
    }
    const page = (t) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(html.replace('__TOKEN__', t)); };
    // Editor and panel on this computer
    if (url.pathname === '/' && loop && HOST_LOCAL.test(host)) return page(token);
    // Read-only panel for phones and tablets on the same network (needs the secret link)
    if (lan && url.pathname === '/p/' + lanToken) return page(lanToken);
    // App-window assets: manifest + icon (this computer only)
    if (req.method === 'GET' && loop && HOST_LOCAL.test(host)) {
      if (url.pathname === '/manifest.webmanifest') { res.writeHead(200, { 'content-type': 'application/manifest+json', 'cache-control': 'no-store' }); return res.end(JSON.stringify({ name: 'ATG Panel', short_name: 'ATG Panel', start_url: '/', scope: '/', display: 'standalone', background_color: '#0b0d14', theme_color: '#0b0d14', icons: [{ src: '/icon.png', sizes: '256x256', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] })); }
      const im = url.pathname.match(/^\/icon(-512)?\.png$/);
      if (im) { try { const b = fs.readFileSync(path.join(here, '..', 'assets', im[1] ? 'atg-mark-512.png' : 'atg-mark-256.png')); res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'max-age=3600' }); return res.end(b); } catch { res.writeHead(404); return res.end('not found'); } }
    }
    // Layouts that ship with the package (read-only, fixed file names only)
    const gm = url.pathname.match(/^\/gallery\/([a-z0-9-]+\.json)$/);
    if (gm && req.method === 'GET' && loop && HOST_LOCAL.test(host)) {
      try { const b = fs.readFileSync(path.join(here, '..', 'gallery', gm[1])); res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(b); }
      catch { res.writeHead(404); return res.end('not found'); }
    }
    if (url.pathname.startsWith('/api/')) {
      const t = req.headers['x-token'] || (req.method === 'GET' && url.pathname.startsWith('/api/media/') ? url.searchParams.get('k') : undefined);   // <img>/<video> cannot send headers
      const isMain = t === token && loop, isLan = lan && t === lanToken;
      if (!isMain && !isLan) return json(res, 401, { error: 'unauthorized' });
      if (req.method !== 'GET' && !isMain) return json(res, 403, { error: 'read-only' });
      if (url.pathname.startsWith('/api/pccare/')) return pcCareHandle(req, res, url, { readJsonBody, json, isMain });
      if (/^\/api\/(story|ready|summary)(\/|$)/.test(url.pathname)) { if (!isMain) return json(res, 403, { error: 'main-only' }); const r = await cockpitApi(req, res, url); if (r !== null) return r; }
      if (/^\/api\/(notify|tray|media|launch|procs\/kill|ics|rgb|fan|update|gamewatch|health)(\/|$)/.test(url.pathname)) { const r = await extrasApi(req, res, url, isMain); if (r !== null) return r; }
      if (url.pathname.startsWith('/api/tools/')) { if (!isMain) return json(res, 403, { error: 'main-only' }); return toolsApi(req, res, url); }   // PC tools (cleanup, storage, organize, ...): this computer's main window only
      if (url.pathname.startsWith('/api/helpers/') || url.pathname === '/api/diag') {   // main window only: never the phone/LAN token
        if (!isMain) return json(res, 403, { error: 'main-only' });
        if (url.pathname === '/api/diag' && req.method === 'GET') return json(res, 200, await getDiag());
        if (url.pathname === '/api/helpers/status' && req.method === 'GET') return json(res, 200, helperStatus());
        if (url.pathname === '/api/helpers/plan' && req.method === 'GET') return json(res, 200, await helperPlan(url.searchParams.get('which')));
        if (url.pathname === '/api/helpers/install' && req.method === 'POST') { const b = await readJsonBody(req, 2000); if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' }); const r = helperInstall(b.which); return json(res, r.ok ? 202 : 400, r); }
        if (url.pathname === '/api/helpers/fps-permission' && req.method === 'POST') { const b = await readJsonBody(req, 200); if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' }); const r = askFpsPermission(); return json(res, r.ok ? 200 : 400, r); }
        if (url.pathname === '/api/helpers/start-lhm' && req.method === 'POST') { const r = startLhm(); return json(res, r.ok ? 200 : 400, r); }
        return json(res, 404, { error: 'not found' });
      }
      if (url.pathname.startsWith('/api/overlay/')) {   // main window only: start/stop the in-game overlay program
        if (!isMain) return json(res, 403, { error: 'main-only' });
        if (!overlay) return json(res, 200, { running: false, available: false, error: 'unavailable' });
        if (url.pathname === '/api/overlay/status' && req.method === 'GET') return json(res, 200, overlay.status());
        if (url.pathname === '/api/overlay/start' && req.method === 'POST') { const r = overlay.start(); return json(res, r.ok ? 200 : 400, { ...r, ...overlay.status() }); }
        if (url.pathname === '/api/overlay/auto' && req.method === 'POST') { const b = await readJsonBody(req, 500); return json(res, 200, { ...overlay.status(), ...(overlay.setAuto ? overlay.setAuto(b.on !== false) : {}) }); }
        if (url.pathname === '/api/overlay/stop' && req.method === 'POST') { const r = overlay.stop(); return json(res, 200, { ...r, ...overlay.status(), running: false }); }
        return json(res, 404, { error: 'not found' });
      }
      if (url.pathname === '/api/sensors' && req.method === 'GET') return json(res, 200, sensors());
      if (url.pathname === '/api/monitor' && req.method === 'GET') { if (!isMain) return json(res, 403, { error: 'main-only' }); return json(res, 200, await monitorNow()); }   // program names stay on this computer
      if (url.pathname === '/api/procs/now' && req.method === 'GET') {
        const by = ['cpu', 'ram', 'disk'].includes(url.searchParams.get('by')) ? url.searchParams.get('by') : 'cpu';
        return json(res, 200, await procsNow(by, parseInt(url.searchParams.get('n'), 10) || 5));
      }
      if (url.pathname === '/api/procs/top' && req.method === 'GET') {
        const q = +url.searchParams.get('since');
        const since = isFinite(q) && q > 0 ? q : Date.now() - 60000;
        const sp = url.searchParams.get('spikes') === '1';
        return json(res, 200, { since, sampling: !!fpsInfo.app, spikes: getSpikes().length, procs: procsTop(since, sp, sp) });
      }
      if (url.pathname === '/api/hwinfo' && req.method === 'GET') return json(res, 200, await getHwInfo());
      if (url.pathname === '/api/disks' && req.method === 'GET') return json(res, 200, await getDisks());
      if (url.pathname === '/api/layout' && req.method === 'GET') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(layoutJson || 'null'); }
      if (url.pathname === '/api/layout' && req.method === 'POST' && isMain) {
        const body = await readBody(req);
        if (body == null) return json(res, 413, { error: 'too large' });
        try { JSON.parse(body); } catch { return json(res, 400, { error: 'bad json' }); }
        return storeLayout(body) ? json(res, 200, { ok: true }) : json(res, 500, { error: 'write' });
      }
      const sk = url.pathname.match(/^\/api\/store\/(games|bench|alerts|apps|ovlpick|extras|profiles|gamemode)$/);
      if (sk) {   // small JSON files the app keeps between runs (game history, benchmarks, alert rules, app shortcuts)
        const f = path.join(os.homedir(), '.atg-panel', sk[1] + '.json');
        if (req.method === 'GET') { const t = readJsonText(f) ?? 'null'; res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(t); }
        if (req.method === 'POST' && isMain) { const body = await readBody(req, 3e6); if (body == null) return json(res, 413, { error: 'too large' }); try { JSON.parse(body); } catch { return json(res, 400, { error: 'bad json' }); } try { writeAtomic(f, body); } catch { return json(res, 500, { error: 'write' }); } return json(res, 200, { ok: true }); }
      }
      if (url.pathname === '/api/bench' && req.method === 'GET') return json(res, 200, { on: bench.on, t0: bench.t0, app: bench.app, frames: bench.ms.length });
      if (url.pathname === '/api/bench' && req.method === 'POST' && isMain) { const b = await readJsonBody(req, 200); return json(res, 200, benchToggle(typeof b.on === 'boolean' ? b.on : null)); }
      if (url.pathname === '/api/sessions' && req.method === 'GET') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(sessionsJson || '[]'); }
      if (url.pathname === '/api/sessions' && req.method === 'POST' && isMain) {
        const body = await readBody(req, 1e6);
        if (body == null) return json(res, 413, { error: 'too large' });
        try { JSON.parse(body); } catch { return json(res, 400, { error: 'bad json' }); }
        return storeSessions(body) ? json(res, 200, { ok: true }) : json(res, 500, { error: 'write' });
      }
    }
    res.writeHead(404); res.end('not found');
  }
  return new Promise((resolve, reject) => {
    server.once('error', reject);   // e.g. EADDRINUSE: the caller decides what to tell the user
    server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
      server.off('error', reject);
      const p = server.address().port, ip = lan ? lanAddress() : null;
      resolve({ server, lanToken, url: `http://127.0.0.1:${p}/`, lanUrl: lan && ip ? `http://${ip}:${p}/p/${lanToken}` : null });
    });
  });
}
