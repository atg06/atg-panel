// PC Care: app uninstaller, game boost, junk extras and health check, served under /api/pccare/*.
// Windows work is done by small PowerShell scripts in tools/pccare-*.ps1 (results come back as UTF-8 JSON files,
// so Turkish program names survive). Everything that decides WHAT to touch lives in pccare-core.js and is unit-tested.
// Wiring into server.js: see /pccare-api.md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as core from './pccare-core.js';

const TOOLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'tools');
const PS_BASE = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass'];   // same as server.js uses for its scripts

function tempDir() { return fs.mkdtempSync(path.join(os.tmpdir(), 'atg-pccare-')); }
function readOut(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; } }

// Run tools/<script> with -In/-Out files; resolves to the parsed JSON or { ok:false, code }.
export function runScript(script, params = {}, input = null, timeout = 60000) {
  const dir = tempDir(), inF = path.join(dir, 'in.json'), outF = path.join(dir, 'out.json');
  const args = [...PS_BASE, '-File', path.join(TOOLS, script)];
  for (const [k, v] of Object.entries(params)) args.push('-' + k, String(v));
  if (input != null) { fs.writeFileSync(inF, JSON.stringify(input)); args.push('-In', inF); }
  args.push('-Out', outF);
  return new Promise((resolve) => execFile('powershell.exe', args, { windowsHide: true, timeout, maxBuffer: 1 << 20 }, (err) => {
    const r = readOut(outF); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    resolve(r || { ok: false, code: err && err.killed ? 'timeout' : 'script_failed' });
  }));
}
// Same, but through one UAC prompt (tools/pccare-admin.ps1). Saying "No" gives { ok:false, code:'uac_declined' }.
export function runElevated(action, timeout = 2 * 3600e3) {
  const dir = tempDir(), outF = path.join(dir, 'out.json');
  const inner = `-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "${path.join(TOOLS, 'pccare-admin.ps1')}" -Action ${action} -Out "${outF}"`;
  const cmd = 'try { $p = Start-Process -FilePath powershell.exe -Verb RunAs -Wait -PassThru -WindowStyle Hidden -ArgumentList $env:ATG_PCCARE_ARGS; exit $p.ExitCode } catch { exit 1223 }';
  return new Promise((resolve) => {
    let p; try { p = spawn('powershell.exe', [...PS_BASE, '-Command', cmd], { env: { ...process.env, ATG_PCCARE_ARGS: inner }, windowsHide: true, stdio: 'ignore' }); } catch { return resolve({ ok: false, code: 'spawn_failed' }); }
    const t = setTimeout(() => { try { p.kill(); } catch {} }, timeout);
    p.on('error', () => { clearTimeout(t); resolve({ ok: false, code: 'spawn_failed' }); });
    p.on('exit', (code) => {
      clearTimeout(t); const r = readOut(outF); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
      resolve(r || { ok: false, code: code === 1223 ? 'uac_declined' : 'no_result' });
    });
  });
}
const tasklist = () => new Promise((resolve) => execFile('tasklist.exe', ['/fo', 'csv', '/nh'], { windowsHide: true, timeout: 10000, maxBuffer: 8 << 20 }, (e, out) => resolve(core.parseTasklist(e ? '' : out))));

export function createPcCare(deps = {}) {
  const d = { platform: process.platform, env: process.env, dataDir: path.join(os.homedir(), '.atg-panel'), runScript, runElevated, tasklist, fsx: fs, fsp: fs.promises, sleep: (ms) => new Promise((r) => setTimeout(r, ms)), pollMs: 10000, graceMs: 30000, ...deps };
  const stateFile = path.join(d.dataDir, 'pccare-boost.json');
  const ci = d.platform === 'win32';
  const jobs = new Map(), scans = new Map(), gone = new Map();
  let lastApps = [], busy = { uninstall: null, admin: null };

  function startJob(kind, fn) {
    const job = { id: crypto.randomBytes(8).toString('hex'), kind, state: 'running', startedAt: Date.now(), progress: null, result: null };
    jobs.set(job.id, job); if (jobs.size > 30) jobs.delete(jobs.keys().next().value);
    Promise.resolve().then(() => fn(job)).then((r) => { job.state = 'done'; job.result = r; }, () => { job.state = 'error'; job.result = { ok: false, code: 'internal' }; }).finally(() => { job.endedAt = Date.now(); if (busy[kind] === job.id) busy[kind] = null; });
    busy[kind] = job.id; return job;
  }
  const pubJob = (j) => ({ id: j.id, kind: j.kind, state: j.state, startedAt: j.startedAt, endedAt: j.endedAt || null, progress: j.progress, result: j.result });
  function newScan(kind, items, extra = {}) {
    const id = crypto.randomBytes(8).toString('hex'); scans.set(id, { id, kind, at: Date.now(), items: new Map(items.map((i) => [i.id, i])), ...extra });
    if (scans.size > 10) scans.delete(scans.keys().next().value); return id;
  }

  // ---------------- apps
  async function listApps() {
    const raw = await d.runScript('pccare-query.ps1', { Action: 'apps' }, null, 120000);
    if (!raw || raw.ok === false) return null;
    lastApps = core.parseApps(raw); return lastApps;
  }
  async function stillInstalled(app) {
    if (app.kind === 'appx') { const l = await listApps(); return l ? l.some((a) => a._family && a._family === app._family) : null; }
    const r = await d.runScript('pccare-query.ps1', { Action: 'appcheck' }, app._key, 30000);
    return r && r.ok ? !!r.exists : null;
  }
  async function uninstallOne(app, silent) {
    const plan = core.uninstallPlan(app, silent);
    if (!plan.ok) return { id: app.id, name: app.name, ok: false, code: plan.code };
    const { ok: _ok, ...input } = plan;
    let finished = false; const run = d.runScript('pccare-uninstall.ps1', {}, input, 3600e3).then((r) => { finished = true; return r; });
    // Some uninstallers leave a helper running long after the program is gone; stop waiting once the entry has been gone for a while.
    const watch = (async () => {
      if (app.kind === 'appx') return null;
      let goneSince = 0;
      while (!finished) {
        await d.sleep(d.pollMs); if (finished) break;
        const ex = await stillInstalled(app);
        if (ex === false) { goneSince = goneSince || Date.now(); if (Date.now() - goneSince >= d.graceMs) return { ok: true, exitCode: null, stillRunning: true }; } else goneSince = 0;
      }
      return null;
    })();
    const r = await Promise.race([run, watch.then((x) => x || run)]);
    if (r && r.ok === false && r.error) return { id: app.id, name: app.name, ok: false, code: r.error === 'uac_declined' ? 'uac_declined' : r.error === 'missing-uninstaller' ? 'missing_uninstaller' : 'failed' };
    const ex = await stillInstalled(app);
    if (ex === false) gone.set(app.id, app);
    return { id: app.id, name: app.name, ok: ex === false, removed: ex === false, code: ex === false ? null : ex === true ? 'still_installed' : 'unknown', exitCode: r && r.exitCode != null ? r.exitCode : null, helperStillRunning: !!(r && r.stillRunning) };
  }
  async function leftovers(id) {
    const list = await listApps(); if (!list) return [500, { ok: false, code: 'list_failed' }];
    const app = gone.get(id) || list.find((a) => a.id === id);
    if (!app) return [404, { ok: false, code: 'not_found' }];
    if (list.some((a) => a.id === id) || (await stillInstalled(app)) !== false) return [409, { ok: false, code: 'still_installed' }];
    if (app.kind === 'appx') return [200, { ok: true, scanId: newScan('leftovers', []), items: [] }];   // Windows removes a Store app's data itself
    const others = list.filter((a) => a.id !== id).map((a) => a.installLocation).filter(Boolean);
    const found = core.findLeftovers(app, { env: d.env, others, fsx: d.fsx, ci });
    for (const f of found) { Object.assign(f, await core.measure(f.path, { fsp: d.fsp })); if (f.bytes > 2 * 2 ** 30) { f.preselect = false; f.large = true; } }   // e.g. a Steam folder that still holds games
    const scanId = newScan('leftovers', found, { keep: others });
    return [200, { ok: true, scanId, app: core.publicApp(app), items: found.map(pubItem) }];
  }
  const pubItem = (i) => ({ id: i.id, cat: i.cat || null, kind: i.kind || null, action: i.action || 'recycle', task: i.task || null, path: i.path, paths: i.paths || null, reason: i.reason || null, game: i.game || null, appid: i.appid || null,
    exists: i.exists !== false, bytes: i.bytes ?? null, files: i.files ?? null, denied: i.denied || 0, truncated: !!i.truncated, preselect: !!i.preselect, large: !!i.large, requiresClosed: i.requiresClosed || [] });

  // ---------------- recycle (leftovers and junk): dry run first, then the Recycle Bin, with measured sizes
  async function recycle(b) {
    const scan = scans.get(String(b.scanId || '')); if (!scan) return [404, { ok: false, code: 'scan_expired' }];
    const ids = Array.isArray(b.ids) ? [...new Set(b.ids.map(String))].slice(0, 500) : [];
    if (!ids.length) return [400, { ok: false, code: 'nothing_selected' }];
    const running = ids.some((id) => (scan.items.get(id)?.requiresClosed || []).length) ? await d.tasklist() : new Set();
    const results = [], go = [];
    for (const id of ids) {
      const it = scan.items.get(id); if (!it) { results.push({ id, ok: false, code: 'unknown_item' }); continue; }
      if ((it.action || 'recycle') !== 'recycle') { results.push({ id, path: it.path, ok: false, code: 'not_recyclable' }); continue; }
      const open = (it.requiresClosed || []).filter((n) => running.has(n.toLowerCase()));
      if (open.length) { results.push({ id, path: it.path, ok: false, code: 'app_running', apps: open }); continue; }
      const c = core.checkPath(it.path, { base: it.base, minDepth: it.minDepth ?? 1, maxDepth: it.maxDepth ?? 2, env: d.env, keep: scan.keep || [], fsx: d.fsx, ci });
      if (!c.ok) { results.push({ id, path: it.path, ok: c.code === 'missing', code: c.code === 'missing' ? 'already_gone' : c.code, movedBytes: 0 }); continue; }
      const m = await core.measure(it.path, { fsp: d.fsp }); go.push({ id, it, before: m.bytes });
    }
    if (b.dryRun === true) return [200, { ok: true, dryRun: true, results: [...results, ...go.map((g) => ({ id: g.id, path: g.it.path, ok: true, wouldMoveBytes: g.before }))], totalBytes: go.reduce((s, g) => s + g.before, 0) }];
    if (b.confirm !== true) return [400, { ok: false, code: 'not_confirmed' }];
    let moved = 0;
    if (go.length) {
      const r = await d.runScript('pccare-recycle.ps1', {}, { items: go.map((g) => ({ path: g.it.path, base: g.it.base })) }, 30 * 60e3);
      const byPath = new Map((r && r.results || []).map((x) => [String(x.path).toLowerCase(), x]));
      for (const g of go) {
        const x = byPath.get(g.it.path.toLowerCase()) || { ok: false, code: r && r.code || 'failed' };
        const after = await core.measure(g.it.path, { fsp: d.fsp }); const mv = Math.max(0, g.before - (after.exists ? after.bytes : 0));
        moved += mv; if (!after.exists) scan.items.delete(g.id);
        results.push({ id: g.id, path: g.it.path, ok: !!x.ok, code: x.code || null, movedBytes: mv });
      }
    }
    return [200, { ok: results.every((x) => x.ok), results, movedBytes: moved, where: 'recycle-bin' }];
  }

  // ---------------- junk extras
  async function junkScan() {
    const s = await d.runScript('pccare-query.ps1', { Action: 'steam' }, null, 20000);
    const items = core.junkCatalogue(d.env, { steamPath: s && s.steamPath, fsx: d.fsx });
    await Promise.all(items.map(async (i) => {
      if (!i.path) return;
      if (i.paths) { let bytes = 0, denied = 0, files = 0, exists = false; for (const p of i.paths) { const m = await core.measure(p, { fsp: d.fsp }); if (m.exists) { exists = true; bytes += m.bytes; files += m.files; denied += m.denied; } } Object.assign(i, { bytes, files, denied, exists }); }
      else Object.assign(i, await core.measure(i.path, { fsp: d.fsp }));
    }));
    const shown = items.filter((i) => i.action === 'admin' || i.exists !== false);
    return { ok: true, scanId: newScan('junk', shown), items: shown.map(pubItem) };
  }
  const ADMIN_TASKS = { 'dism-analyze': 'dism-analyze', 'dism-cleanup': 'dism-cleanup', 'do-cache': 'do-cache', 'windows-old': 'windows-old' };
  async function adminTask(task) {
    const r = await d.runElevated(ADMIN_TASKS[task]);
    if (!r || r.ok === false) return { ok: false, code: r && r.code || (r && r.error ? 'failed' : 'no_result'), message: r && r.error || null };
    if (task.startsWith('dism')) {
      const before = core.parseDismAnalyze(r.before), after = r.after ? core.parseDismAnalyze(r.after) : null;
      return { ok: true, task, before, after, freedBytes: before && after && before.actualSize != null && after.actualSize != null ? Math.max(0, before.actualSize - after.actualSize) : null, exitCode: r.exitCode ?? null, measuredBy: 'DISM /AnalyzeComponentStore actual size, before vs after' };
    }
    return { ok: true, task, beforeBytes: r.beforeBytes ?? null, afterBytes: r.afterBytes ?? null, freedBytes: r.freedBytes ?? null, exitCode: r.exitCode ?? null, measuredBy: 'folder size before vs after (as administrator, junctions not followed)' };
  }

  // ---------------- boost
  const readBoost = () => d.runScript('pccare-query.ps1', { Action: 'boost' }, { values: core.readSpec() }, 30000);
  async function boostGet() {
    const read = await readBoost(); if (!read || read.ok === false) return { ok: false, code: 'read_failed' };
    const saved = core.loadSaved(stateFile);
    return { ok: true, build: read.build || null, items: core.boostState(read, saved), saved: Object.keys(saved) };
  }
  // Apply planned toggles: remember originals (atomic write) BEFORE changing anything, then one HKCU script call
  // and, if needed, one UAC prompt for HAGS. Returns per-part results.
  async function applyPlans(plans, saved, { saveFirst }) {
    if (saveFirst) core.storeSaved(stateFile, saved);
    const writes = plans.flatMap((p) => (p.admin ? [] : p.writes || [])), power = plans.find((p) => p.power)?.power || null, anim = plans.some((p) => p.applyAnimation);
    const out = { ok: true, reboot: false };
    if (writes.length || power) { const r = await d.runScript('pccare-set.ps1', {}, { writes, power, applyAnimation: anim }, 60000); out.user = r; if (!r || r.ok !== true) out.ok = false; }
    const h = plans.find((p) => p.admin);
    if (h) { const w = h.writes[0]; const act = w.remove ? 'hags-remove' : String(w.value) === '2' ? 'hags-on' : 'hags-off'; const r = await d.runElevated(act); out.admin = r; if (!r || r.ok !== true) out.ok = false; else out.reboot = true; }
    return out;
  }
  async function boostSet(b) {
    const id = String(b.id || ''); const it = core.BOOST_ITEMS.find((x) => x.id === id);
    if (!it || it.kind === 'info') return [400, { ok: false, code: 'unknown_item' }];
    if (it.admin && b.confirm !== true) return [400, { ok: false, code: 'not_confirmed' }];
    const read = await readBoost(); if (!read || read.ok === false) return [500, { ok: false, code: 'read_failed' }];
    const saved = core.loadSaved(stateFile);
    const on = it.kind === 'power' ? (b.on === false ? false : b.plan || 'high') : b.on === true;
    const p = core.planToggle(id, on, read, saved); if (!p.ok) return [400, p];
    if (id === 'hags' && on && !core.boostState(read, saved).find((x) => x.id === 'hags').supported) return [400, { ok: false, code: 'unsupported' }];
    const r = await applyPlans([p], p.saved, { saveFirst: !!on });
    if (!on) { if (r.ok) core.storeSaved(stateFile, p.saved); }
    else if (!r.ok && it.admin && r.admin && r.admin.code === 'uac_declined') core.storeSaved(stateFile, saved);   // nothing changed: forget the remembered value again
    return [200, { ...r, state: await boostGet() }];
  }
  async function boostApply(includeHags) {
    const read = await readBoost(); if (!read || read.ok === false) return [500, { ok: false, code: 'read_failed' }];
    let saved = core.loadSaved(stateFile); const plans = [];
    for (const it of core.BOOST_ITEMS.filter((x) => x.inGamerSet || (includeHags && x.id === 'hags'))) {
      const st = core.boostState(read, saved).find((x) => x.id === it.id);
      if (st.on) continue;   // already boosted: leave it (and its remembered original) alone
      if (it.id === 'hags' && !st.supported) continue;
      const p = core.planToggle(it.id, it.kind === 'power' ? 'high' : true, read, saved); if (p.ok) { plans.push(p); saved = p.saved; }
    }
    if (!plans.length) return [200, { ok: true, changed: 0, state: await boostGet() }];
    const r = await applyPlans(plans, saved, { saveFirst: true });
    return [200, { ...r, changed: plans.length, state: await boostGet() }];
  }
  async function boostUndo() {
    const read = await readBoost(); if (!read || read.ok === false) return [500, { ok: false, code: 'read_failed' }];
    const saved = core.loadSaved(stateFile); let next = { ...saved }; const plans = [];
    for (const id of Object.keys(saved)) { const p = core.planToggle(id, false, read, next); if (p.ok) { plans.push(p); next = p.saved; } }
    if (!plans.length) return [200, { ok: true, restored: 0, state: await boostGet() }];
    const r = await applyPlans(plans, next, { saveFirst: false });
    if (r.ok) core.storeSaved(stateFile, next);
    else { const keep = { ...next }; if (r.user && r.user.ok !== true) for (const id of Object.keys(saved)) if (id !== 'hags') keep[id] = saved[id]; if (r.admin && r.admin.ok !== true && saved.hags) keep.hags = saved.hags; core.storeSaved(stateFile, keep); }
    return [200, { ...r, restored: plans.length, state: await boostGet() }];
  }

  // ---------------- health
  async function health() {
    const raw = await d.runScript('pccare-query.ps1', { Action: 'health' }, null, 90000);
    if (!raw || raw.ok === false) return { ok: false, code: 'read_failed' };
    return { ok: true, ...core.parseHealth(raw), at: new Date().toISOString() };
  }

  // ---------------- HTTP
  async function handle(req, res, url, { readJsonBody, json, isMain }) {
    const P = url.pathname; if (!P.startsWith('/api/pccare/')) return null;
    if (isMain !== true) return json(res, 403, { error: 'main-only' });   // never the phone/LAN token
    if (d.platform !== 'win32') return json(res, 200, { ok: false, code: 'windows_only' });
    const M = req.method, body = () => readJsonBody(req, 20000), send = ([c, o]) => json(res, c, o);
    if (P === '/api/pccare/apps' && M === 'GET') { const l = await listApps(); return l ? json(res, 200, { ok: true, apps: l.map(core.publicApp), at: new Date().toISOString() }) : json(res, 500, { ok: false, code: 'list_failed' }); }
    if (P === '/api/pccare/apps/uninstall' && M === 'POST') {
      const b = await body(); if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' });
      const ids = Array.isArray(b.ids) ? [...new Set(b.ids.map(String))].slice(0, 50) : []; if (!ids.length) return json(res, 400, { ok: false, code: 'nothing_selected' });
      if (busy.uninstall) return json(res, 409, { ok: false, code: 'busy', jobId: busy.uninstall });
      const silent = b.silent === true;
      const job = startJob('uninstall', async (j) => {
        const results = [];
        for (let i = 0; i < ids.length; i++) {   // one at a time: two uninstallers at once (MSI especially) fail
          const l = await listApps(); const app = l && l.find((a) => a.id === ids[i]);
          j.progress = { index: i, total: ids.length, current: app ? app.name : null };
          results.push(app ? await uninstallOne(app, silent) : { id: ids[i], ok: false, code: l ? 'not_found' : 'list_failed' });
        }
        j.progress = { index: ids.length, total: ids.length, current: null };
        return { ok: results.every((r) => r.ok), results };
      });
      return json(res, 202, { ok: true, jobId: job.id });
    }
    if (P === '/api/pccare/apps/leftovers' && M === 'POST') { const b = await body(); return send(await leftovers(String(b.id || ''))); }
    if (P === '/api/pccare/recycle' && M === 'POST') { const b = await body(); return send(await recycle(b)); }
    if (P === '/api/pccare/job' && M === 'GET') { const j = jobs.get(url.searchParams.get('id') || ''); return j ? json(res, 200, pubJob(j)) : json(res, 404, { ok: false, code: 'not_found' }); }
    if (P === '/api/pccare/junk' && M === 'GET') return json(res, 200, await junkScan());
    if (P === '/api/pccare/junk/admin' && M === 'POST') {
      const b = await body(); if (!ADMIN_TASKS[b.task]) return json(res, 400, { ok: false, code: 'unknown_task' });
      if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' });
      if (busy.admin) return json(res, 409, { ok: false, code: 'busy', jobId: busy.admin });
      const job = startJob('admin', () => adminTask(b.task)); return json(res, 202, { ok: true, jobId: job.id });
    }
    if (P === '/api/pccare/boost' && M === 'GET') return json(res, 200, await boostGet());
    if (P === '/api/pccare/boost/set' && M === 'POST') return send(await boostSet(await body()));
    if (P === '/api/pccare/boost/apply' && M === 'POST') { const b = await body(); if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' }); return send(await boostApply(b.includeHags === true)); }
    if (P === '/api/pccare/boost/undo' && M === 'POST') { const b = await body(); if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' }); return send(await boostUndo()); }
    if (P === '/api/pccare/health' && M === 'GET') return json(res, 200, await health());
    return json(res, 404, { error: 'not found' });
  }
  return { handle, _internal: { listApps, leftovers, recycle, junkScan, boostGet, boostSet, boostApply, boostUndo, health, jobs, scans, gone, stateFile } };
}

let shared = null;
export function sharedPcCare() { if (!shared) shared = createPcCare(); return shared; }   // the same instance the HTTP handler uses (OZ-023 "ready to play" drives its boost/undo)
// For server.js: `if (url.pathname.startsWith('/api/pccare/')) return pcCareHandle(req, res, url, { readJsonBody, json, isMain });`
export function handle(req, res, url, ctx) { return sharedPcCare().handle(req, res, url, ctx); }
