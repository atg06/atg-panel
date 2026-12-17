// PC Care HTTP handler end to end with a fake Windows (registry, scripts, UAC) and a real temp folder tree.
// What this cannot prove (real uninstallers, UAC, Recycle Bin, DISM, cleanmgr) is listed as "not verified" in pccare-api.md.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPcCare } from '../src/pccare.js';
import * as C from '../src/pccare-core.js';

const mk = (p, size = 0) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(size, 7)); };
const md = (p) => fs.mkdirSync(p, { recursive: true });
const json = (res, code, obj) => ({ code, obj: JSON.parse(JSON.stringify(obj)) });

function world() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-pcapi-')), U = path.join(base, 'Users', 'Ömer');
  const env = { SystemDrive: path.join(base, 'C'), SystemRoot: path.join(base, 'C', 'Windows'), ProgramFiles: path.join(base, 'C', 'Program Files'), 'ProgramFiles(x86)': path.join(base, 'C', 'Program Files (x86)'),
    ProgramData: path.join(base, 'C', 'ProgramData'), USERPROFILE: U, APPDATA: path.join(U, 'AppData', 'Roaming'), LOCALAPPDATA: path.join(U, 'AppData', 'Local'), TEMP: path.join(U, 'AppData', 'Local', 'Temp') };
  for (const v of Object.values(env)) md(v);
  const bin = path.join(base, 'RecycleBin'); md(bin);
  const W = { base, env, bin, calls: [], elevated: [], running: new Set(), uac: true, setFails: false, hangUninstall: false,
    reg: { 'HKCU\\Software\\Microsoft\\GameBar\\AutoGameModeEnabled': 0, 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced\\TaskbarAnimations': 1 },
    active: C.POWER.balanced, plans: [[C.POWER.balanced, 'Dengeli'], [C.POWER.high, 'Yüksek performans']], apps: [], dismStep: 0 };
  const powerText = () => W.plans.map(([g, n]) => `Güç Düzeni GUID'si: ${g}  (${n})${g === W.active ? ' *' : ''}`).join('\n');
  const regRead = (q) => ({ values: q.values.map((v) => { const k = `${v.hive}\\${v.path}\\${v.name}`; return { ...v, exists: k in W.reg, value: k in W.reg ? W.reg[k] : null }; }), power: powerText(), build: 19045 });
  const runScript = async (script, params, input) => {
    W.calls.push([script, params.Action || null, input]);
    if (script === 'pccare-query.ps1') {
      if (params.Action === 'apps') return { win32: W.apps.map((a) => ({ ...a })), appx: [] };
      if (params.Action === 'appcheck') return { ok: true, exists: W.apps.some((a) => a.KeyName === input.name && a.Hive === input.hive) };
      if (params.Action === 'boost') return regRead(input);
      if (params.Action === 'steam') return { steamPath: W.steamPath || null };
      if (params.Action === 'health') return { disks: [{ FriendlyName: 'NVMe', MediaType: 'SSD', HealthStatus: 'Healthy', Size: 2e12 }], volumes: [{ DeviceID: 'C:', Size: 1e12, FreeSpace: 4e11 }], mem: { TotalVisibleMemorySize: 67108864, FreePhysicalMemory: 33554432 }, top: [], pending: {}, lastUpdate: new Date().toISOString() };
    }
    if (script === 'pccare-set.ps1') {
      if (W.setFails) return { ok: false, code: 'script_failed' };
      for (const w of input.writes) { const k = `${w.hive}\\${w.path}\\${w.name}`; assert.equal(w.hive, 'HKCU'); if (w.remove) delete W.reg[k]; else W.reg[k] = w.value; }
      if (input.power?.duplicate) W.plans.push([input.power.duplicate.to, 'copy']);
      if (input.power?.setactive) W.active = input.power.setactive;
      return { ok: true, done: input.writes.map((w) => w.name), errors: [] };
    }
    if (script === 'pccare-uninstall.ps1') {
      W.uninstallInput = input;
      if (W.hangUninstall) { W.apps = W.apps.filter((a) => a.UninstallString !== `"${input.exe}"`); return new Promise(() => {}); }
      W.apps = W.apps.filter((a) => !(input.kind === 'exe' && a.UninstallString.startsWith(`"${input.exe}"`)));
      return { ok: true, exitCode: 0 };
    }
    if (script === 'pccare-recycle.ps1') {
      return { ok: true, results: input.items.map((it) => { const to = path.join(bin, String(Math.random()).slice(2)); fs.renameSync(it.path, to); return { path: it.path, ok: true, code: null }; }) };
    }
    throw new Error('unexpected script ' + script);
  };
  const runElevated = async (action) => {
    W.elevated.push(action);
    if (!W.uac) return { ok: false, code: 'uac_declined' };
    const k = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers\\HwSchMode';
    if (action === 'hags-on') { W.reg[k] = 2; return { ok: true, reboot: true }; }
    if (action === 'hags-off') { W.reg[k] = 1; return { ok: true, reboot: true }; }
    if (action === 'hags-remove') { delete W.reg[k]; return { ok: true, reboot: true }; }
    if (action === 'dism-cleanup') return { ok: true, exitCode: 0, before: 'a : 8.00 GB\nb : 7.50 GB\nc : 5 GB\nd : 2 GB\ne : 100 MB\nf : 3\ng : Yes', after: 'a : 6.00 GB\nb : 5.50 GB\nc : 5 GB\nd : 0 GB\ne : 1 MB\nf : 0\ng : No' };
    if (action === 'do-cache') return { ok: true, beforeBytes: 5000, afterBytes: 0, freedBytes: 5000 };
    return { ok: false, error: 'x' };
  };
  const pc = createPcCare({ platform: 'win32', env, dataDir: path.join(base, 'data'), runScript, runElevated, tasklist: async () => W.running, sleep: (ms) => new Promise((r) => setTimeout(r, ms)), pollMs: 5, graceMs: 20 });
  W.call = (method, p, body = {}, isMain = true) => pc.handle({ method }, {}, new URL('http://127.0.0.1' + p), { readJsonBody: async () => body, json, isMain });
  W.pc = pc;
  return W;
}
async function waitJob(W, id) { for (let i = 0; i < 400; i++) { const r = await W.call('GET', '/api/pccare/job?id=' + id); if (r.obj.state !== 'running') return r.obj; await new Promise((x) => setTimeout(x, 10)); } throw new Error('job never ended'); }

test('OZ-011 only the main window, only Windows; unknown paths fall through', async () => {
  const W = world();
  assert.equal((await W.call('GET', '/api/pccare/apps', {}, false)).code, 403);
  assert.equal(await W.pc.handle({ method: 'GET' }, {}, new URL('http://x/api/other'), { readJsonBody: async () => ({}), json, isMain: true }), null);
  const lin = createPcCare({ platform: 'linux' });
  assert.deepEqual((await lin.handle({ method: 'GET' }, {}, new URL('http://x/api/pccare/apps'), { readJsonBody: async () => ({}), json, isMain: true })).obj, { ok: false, code: 'windows_only' });
});

test('OZ-012 game boost: one click applies the gamer set, twice changes nothing, undo restores every original value', async () => {
  const W = world(); const regBefore = { ...W.reg };
  assert.equal((await W.call('POST', '/api/pccare/boost/apply', {})).code, 400, 'needs confirm');
  const r = await W.call('POST', '/api/pccare/boost/apply', { confirm: true });
  assert.equal(r.code, 200); assert.equal(r.obj.ok, true); assert.equal(r.obj.changed, 5);
  assert.equal(W.active, C.POWER.high); assert.equal(W.reg['HKCU\\Software\\Microsoft\\GameBar\\AutoGameModeEnabled'], 1);
  assert.equal(W.reg['HKCU\\System\\GameConfigStore\\GameDVR_Enabled'], 0);
  assert.ok(r.obj.state.items.filter((i) => i.inGamerSet).every((i) => i.on), 'every item reads back as on');
  assert.deepEqual(W.elevated, [], 'no UAC prompt for the default set (HAGS not included)');
  const savedFile = JSON.parse(fs.readFileSync(path.join(W.base, 'data', 'pccare-boost.json'), 'utf8'));
  assert.deepEqual(Object.keys(savedFile.saved).sort(), ['animations', 'backgroundApps', 'gameDvr', 'gameMode', 'power']);
  const r2 = await W.call('POST', '/api/pccare/boost/apply', { confirm: true }); assert.equal(r2.obj.changed, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(W.base, 'data', 'pccare-boost.json'), 'utf8')), savedFile, 'second apply keeps the originals');
  const u = await W.call('POST', '/api/pccare/boost/undo', { confirm: true }); assert.equal(u.obj.ok, true);
  assert.deepEqual(W.reg, regBefore); assert.equal(W.active, C.POWER.balanced);
  assert.deepEqual(u.obj.state.saved, []);
  assert.equal((await W.call('POST', '/api/pccare/boost/undo', { confirm: true })).obj.restored, 0, 'undo twice is harmless');
});

test('OZ-012 game boost: originals are written down BEFORE the change, so a failed apply can still be undone', async () => {
  const W = world(); W.setFails = true;
  const r = await W.call('POST', '/api/pccare/boost/apply', { confirm: true }); assert.equal(r.obj.ok, false);
  const saved = JSON.parse(fs.readFileSync(path.join(W.base, 'data', 'pccare-boost.json'), 'utf8')).saved;
  assert.equal(saved.gameMode.values[0].value, 0); assert.equal(saved.power.active, C.POWER.balanced);
  W.setFails = true; const u = await W.call('POST', '/api/pccare/boost/undo', { confirm: true }); assert.equal(u.obj.ok, false);
  assert.ok(JSON.parse(fs.readFileSync(path.join(W.base, 'data', 'pccare-boost.json'), 'utf8')).saved.gameMode, 'failed undo keeps what it needs for the next try');
});

test('OZ-012 single toggles: power plan choice, HAGS needs confirm + UAC and asks for a restart; declined UAC forgets nothing wrong', async () => {
  const W = world();
  let r = await W.call('POST', '/api/pccare/boost/set', { id: 'power', plan: 'ultimate' }); assert.equal(r.obj.ok, true);
  assert.equal(W.active, C.ATG_ULTIMATE); r = await W.call('POST', '/api/pccare/boost/set', { id: 'power', plan: 'ultimate' });
  assert.equal(W.plans.filter(([g]) => g === C.ATG_ULTIMATE).length, 1, 'Ultimate copy made only once');
  await W.call('POST', '/api/pccare/boost/set', { id: 'power', on: false }); assert.equal(W.active, C.POWER.balanced);
  assert.equal((await W.call('POST', '/api/pccare/boost/set', { id: 'hags', on: true })).code, 400);
  W.uac = false; r = await W.call('POST', '/api/pccare/boost/set', { id: 'hags', on: true, confirm: true });
  assert.equal(r.obj.ok, false); assert.equal(r.obj.admin.code, 'uac_declined'); assert.ok(!r.obj.state.saved.includes('hags'));
  W.uac = true; r = await W.call('POST', '/api/pccare/boost/set', { id: 'hags', on: true, confirm: true });
  assert.equal(r.obj.ok, true); assert.equal(r.obj.reboot, true); assert.equal(W.reg['HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers\\HwSchMode'], 2);
  r = await W.call('POST', '/api/pccare/boost/set', { id: 'hags', on: false, confirm: true });
  assert.ok(!('HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers\\HwSchMode' in W.reg), 'value that did not exist is removed again'); assert.deepEqual(W.elevated.slice(-1), ['hags-remove']);
  assert.equal((await W.call('POST', '/api/pccare/boost/set', { id: 'fastStartup', on: false })).code, 400, 'Fast Startup is info only');
});

function addApp(W, name, extra = {}) {
  const loc = path.join(W.env.ProgramFiles, name); mk(path.join(loc, 'game.dat'), 3000); mk(path.join(loc, 'unins000.exe'), 10);
  W.apps.push({ Hive: 'HKLM', View: '64', KeyName: name + '_is1', DisplayName: name, Publisher: 'Ufuk Studio', InstallLocation: loc, UninstallString: `"${path.join(loc, 'unins000.exe')}"`, QuietUninstallString: `"${path.join(loc, 'unins000.exe')}" /VERYSILENT`, ...extra });
  return loc;
}
test('OZ-011 uninstall: confirm needed; runs the program\'s own uninstaller one at a time; protected ones refused', async () => {
  const W = world(); addApp(W, 'Kale Savunma'); W.apps.push({ Hive: 'HKLM', View: '64', KeyName: 'vc', DisplayName: 'Microsoft Visual C++ 2015-2022 Redistributable (x64)', UninstallString: 'C:\\x\\vc.exe' });
  const list = (await W.call('GET', '/api/pccare/apps')).obj.apps; const kale = list.find((a) => a.name === 'Kale Savunma'), vc = list.find((a) => a.protected);
  assert.ok(!('_uninst' in kale));
  assert.equal((await W.call('POST', '/api/pccare/apps/uninstall', { ids: [kale.id] })).code, 400);
  const st = await W.call('POST', '/api/pccare/apps/uninstall', { ids: [kale.id, vc.id], silent: true, confirm: true }); assert.equal(st.code, 202);
  const job = await waitJob(W, st.obj.jobId);
  assert.deepEqual(job.result.results.map((r) => [r.name, r.ok, r.code]), [['Kale Savunma', true, null], [vc.name, false, 'protected']]);
  assert.equal(W.uninstallInput.args, '/VERYSILENT', 'silent used the QuietUninstallString');
});

test('OZ-011 uninstall → leftovers → dry run → Recycle Bin, with measured bytes; still-installed programs get no leftover scan', async () => {
  const W = world(); const loc = addApp(W, 'Kale Savunma'); const other = addApp(W, 'Başka Oyun');
  mk(path.join(W.env.APPDATA, 'Kale Savunma', 'save.dat'), 500); mk(path.join(W.env.LOCALAPPDATA, 'Ufuk Studio', 'Kale Savunma', 'log.txt'), 20);
  mk(path.join(W.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Kale Savunma.lnk'), 1);
  const ids = Object.fromEntries((await W.call('GET', '/api/pccare/apps')).obj.apps.map((a) => [a.name, a.id]));
  assert.equal((await W.call('POST', '/api/pccare/apps/leftovers', { id: ids['Kale Savunma'] })).code, 409);
  const st = await W.call('POST', '/api/pccare/apps/uninstall', { ids: [ids['Kale Savunma']], confirm: true }); await waitJob(W, st.obj.jobId);
  fs.rmSync(path.join(loc, 'unins000.exe'));   // its uninstaller removed itself but left the rest
  const lo = await W.call('POST', '/api/pccare/apps/leftovers', { id: ids['Kale Savunma'] }); assert.equal(lo.code, 200);
  const rel = lo.obj.items.map((i) => path.relative(W.base, i.path)).sort();
  assert.deepEqual(rel, [path.join('C', 'Program Files', 'Kale Savunma'), path.join('Users', 'Ömer', 'AppData', 'Local', 'Ufuk Studio', 'Kale Savunma'), path.join('Users', 'Ömer', 'AppData', 'Roaming', 'Kale Savunma'), path.join('Users', 'Ömer', 'AppData', 'Roaming', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Kale Savunma.lnk')].sort());
  const total = lo.obj.items.reduce((s, i) => s + i.bytes, 0); assert.equal(total, 3000 + 500 + 20 + 1);
  const all = lo.obj.items.map((i) => i.id);
  assert.equal((await W.call('POST', '/api/pccare/recycle', { scanId: lo.obj.scanId, ids: all })).code, 400, 'needs confirm');
  const dry = await W.call('POST', '/api/pccare/recycle', { scanId: lo.obj.scanId, ids: all, dryRun: true });
  assert.equal(dry.obj.totalBytes, total); assert.ok(fs.existsSync(loc), 'dry run moves nothing');
  const rc = await W.call('POST', '/api/pccare/recycle', { scanId: lo.obj.scanId, ids: all, confirm: true });
  assert.equal(rc.obj.ok, true); assert.equal(rc.obj.movedBytes, total); assert.equal(rc.obj.where, 'recycle-bin');
  assert.ok(!fs.existsSync(loc) && fs.existsSync(other), 'the other program is untouched');
  assert.ok(fs.existsSync(path.join(W.env.LOCALAPPDATA, 'Ufuk Studio')), 'the shared publisher folder stays');
  const again = await W.call('POST', '/api/pccare/recycle', { scanId: lo.obj.scanId, ids: all, confirm: true });
  assert.ok(again.obj.results.every((r) => r.code === 'unknown_item' || r.code === 'already_gone'), 'running it twice is harmless');
});

test('OZ-011 uninstall: an uninstaller that never exits does not hang the job once the program is gone', async () => {
  const W = world(); addApp(W, 'Takılan Oyun'); W.hangUninstall = true;
  const id = (await W.call('GET', '/api/pccare/apps')).obj.apps[0].id;
  const st = await W.call('POST', '/api/pccare/apps/uninstall', { ids: [id], confirm: true });
  const job = await waitJob(W, st.obj.jobId); assert.equal(job.result.results[0].ok, true); assert.equal(job.result.results[0].helperStillRunning, true);
  assert.equal((await W.call('POST', '/api/pccare/apps/uninstall', { ids: [id], confirm: true })).code, 202, 'not stuck busy');
});

test('OZ-013 junk extras: launcher must be closed; a folder swapped for a junction after the scan is refused', async () => {
  const W = world(); const steam = path.join(W.env['ProgramFiles(x86)'], 'Steam'); W.steamPath = steam;
  mk(path.join(steam, 'steamapps', 'shadercache', '730', 'a.foz'), 700);
  mk(path.join(W.env.LOCALAPPDATA, 'EpicGamesLauncher', 'Saved', 'webcache', 'x'), 300);
  mk(path.join(W.env.LOCALAPPDATA, 'EADesktop', 'cache', 'y'), 50);
  const sc = await W.call('GET', '/api/pccare/junk'); const it = (cat) => sc.obj.items.find((i) => i.cat === cat);
  assert.equal(it('steamShader').bytes, 700); assert.equal(it('epicCache').bytes, 300); assert.equal(it('dism').action, 'admin');
  W.running = new Set(['steam.exe']);
  const victim = path.join(W.base, 'victim'); mk(path.join(victim, 'precious'), 5);
  fs.rmSync(path.join(W.env.LOCALAPPDATA, 'EADesktop', 'cache'), { recursive: true }); fs.symlinkSync(victim, path.join(W.env.LOCALAPPDATA, 'EADesktop', 'cache'), 'dir');
  const r = await W.call('POST', '/api/pccare/recycle', { scanId: sc.obj.scanId, ids: [it('steamShader').id, it('epicCache').id, it('eaCache').id, it('dism').id], confirm: true });
  const by = Object.fromEntries(r.obj.results.map((x) => [x.id, x]));
  assert.equal(by[it('steamShader').id].code, 'app_running'); assert.equal(by[it('epicCache').id].movedBytes, 300);
  assert.equal(by[it('eaCache').id].code, 'link'); assert.ok(fs.existsSync(path.join(victim, 'precious')));
  assert.equal(by[it('dism').id].code, 'not_recyclable');
});

test('OZ-013 junk admin jobs: DISM freed bytes measured by DISM itself before/after; UAC "No" reported', async () => {
  const W = world();
  assert.equal((await W.call('POST', '/api/pccare/junk/admin', { task: 'format-c' , confirm: true })).code, 400);
  let st = await W.call('POST', '/api/pccare/junk/admin', { task: 'dism-cleanup', confirm: true }); let j = await waitJob(W, st.obj.jobId);
  assert.equal(j.result.freedBytes, 2 * 2 ** 30); assert.equal(j.result.before.recommended, true);
  W.uac = false; st = await W.call('POST', '/api/pccare/junk/admin', { task: 'do-cache', confirm: true }); j = await waitJob(W, st.obj.jobId);
  assert.deepEqual([j.result.ok, j.result.code], [false, 'uac_declined']);
});

test('OZ-014 health check is read-only and returns warnings', async () => {
  const W = world(); const h = await W.call('GET', '/api/pccare/health');
  assert.equal(h.obj.ok, true); assert.equal(h.obj.disks[0].level, 'ok'); assert.equal(h.obj.memory.usedPct, 50);
  assert.ok(W.calls.every(([s]) => s === 'pccare-query.ps1'));
});
