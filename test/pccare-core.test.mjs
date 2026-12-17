// PC Care logic that decides what may be touched: parsing, matching, path safety, boost save/restore.
// Runs on any OS: Windows-only parts are fed with recorded/fake data.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/pccare-core.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'atg-pcc-'));
const mk = (p, size = 0) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(size, 1)); };
const md = (p) => fs.mkdirSync(p, { recursive: true });
function fakeEnv(base) {
  const U = path.join(base, 'Users', 'Ömer'), env = {
    SystemDrive: path.join(base, 'C'), SystemRoot: path.join(base, 'C', 'Windows'), ProgramFiles: path.join(base, 'C', 'Program Files'), 'ProgramFiles(x86)': path.join(base, 'C', 'Program Files (x86)'),
    ProgramData: path.join(base, 'C', 'ProgramData'), USERPROFILE: U, APPDATA: path.join(U, 'AppData', 'Roaming'), LOCALAPPDATA: path.join(U, 'AppData', 'Local'), TEMP: path.join(U, 'AppData', 'Local', 'Temp') };
  for (const k of Object.keys(env)) md(env[k]);
  md(path.join(U, 'AppData', 'LocalLow'));
  return env;
}

test('OZ-011 names: versions, bitness, trademarks and Turkish letters are folded', () => {
  assert.equal(C.normName('Mozilla Firefox (x64 tr) 133.0.3'), 'mozilla firefox tr');
  assert.equal(C.normName('NVIDIA® GeForce Experience 3.28.0.417'), 'nvidia geforce experience');
  assert.equal(C.normName('Çağrı İşlem Aracı'), 'cagri islem araci');
  assert.equal(C.normPublisher('Valve Corporation'), 'valve');
});

const RAW_APPS = {
  win32: [
    { Hive: 'HKLM', View: '64', KeyName: 'Discord', DisplayName: 'Discord', DisplayVersion: '1.0.9', Publisher: 'Discord Inc.', InstallDate: '20261130', EstimatedSize: 2048, UninstallString: '"C:\\Users\\Ö\\AppData\\Local\\Discord\\Update.exe" --uninstall', QuietUninstallString: '"C:\\Users\\Ö\\AppData\\Local\\Discord\\Update.exe" --uninstall -s', InstallLocation: 'C:\\Users\\Ö\\AppData\\Local\\Discord' },
    { Hive: 'HKLM', View: '64', KeyName: 'Hidden', DisplayName: 'Some Component', SystemComponent: 1, UninstallString: 'x.exe' },
    { Hive: 'HKLM', View: '64', KeyName: 'Upd', DisplayName: 'Update for Thing', ParentKeyName: 'Thing', UninstallString: 'x.exe' },
    { Hive: 'HKLM', View: '64', KeyName: 'KB5001716', DisplayName: 'Security Update', UninstallString: 'x.exe' },
    { Hive: 'HKLM', View: '32', KeyName: '{11111111-2222-3333-4444-555555555555}', DisplayName: 'Microsoft Visual C++ 2015-2022 Redistributable (x64) - 14.38', WindowsInstaller: 1, Publisher: 'Microsoft Corporation', UninstallString: 'MsiExec.exe /X{11111111-2222-3333-4444-555555555555}' },
    { Hive: 'HKLM', View: '64', KeyName: 'Display.Driver', DisplayName: 'NVIDIA Graphics Driver 566.36', Publisher: 'NVIDIA Corporation', UninstallString: '"C:\\Windows\\SysWOW64\\RunDll32.EXE" "C:\\Program Files\\NVIDIA Corporation\\Installer2\\InstallerCore\\NVI2.DLL",UninstallPackage Display.Driver' },
    { Hive: 'HKCU', View: '64', KeyName: 'Çay', DisplayName: 'Çay Saati', Publisher: 'Ömer Yazılım', NoRemove: 1, UninstallString: 'C:\\x\\u.exe' },
    { Hive: 'HKLM', View: '64', KeyName: 'NoCmd', DisplayName: 'Broken entry' },
  ],
  appx: [
    { Name: 'Microsoft.BingWeather', PackageFullName: 'Microsoft.BingWeather_4.53_x64__8wekyb3d8bbwe', PackageFamilyName: 'Microsoft.BingWeather_8wekyb3d8bbwe', Publisher: 'CN=Microsoft Corporation, O=Microsoft Corporation', SignatureKind: 'Store', IsFramework: false, NonRemovable: false },
    { Name: 'Microsoft.WindowsStore', PackageFullName: 'Microsoft.WindowsStore_1_x64__8wekyb3d8bbwe', PackageFamilyName: 'Microsoft.WindowsStore_8wekyb3d8bbwe', SignatureKind: 'Store' },
    { Name: 'Microsoft.VCLibs.140.00', PackageFullName: 'Microsoft.VCLibs.140.00_14_x64__8wekyb3d8bbwe', IsFramework: true, SignatureKind: 'Store' },
    { Name: 'Microsoft.Windows.ShellExperienceHost', PackageFullName: 'Microsoft.Windows.ShellExperienceHost_10_neutral', SignatureKind: 'System' },
  ],
};
test('OZ-011 installed programs: system components, updates and entries without uninstaller are hidden; runtimes/drivers protected', () => {
  const l = C.parseApps(RAW_APPS); const by = (n) => l.find((a) => a.name === n);
  assert.deepEqual(l.map((a) => a.name).sort(), ['Çay Saati', 'Discord', 'Microsoft Visual C++ 2015-2022 Redistributable (x64) - 14.38', 'Microsoft.BingWeather', 'Microsoft.WindowsStore', 'NVIDIA Graphics Driver 566.36'].sort());
  const d = by('Discord'); assert.equal(d.sizeBytes, 2048 * 1024); assert.equal(d.installDate, '2026-11-30'); assert.equal(d.hasQuiet, true); assert.equal(d.protected, false); assert.equal(d.scope, 'machine');
  assert.equal(by('Microsoft Visual C++ 2015-2022 Redistributable (x64) - 14.38').protectReason, 'runtime');
  assert.equal(by('NVIDIA Graphics Driver 566.36').protectReason, 'driver');
  assert.equal(by('Çay Saati').protectReason, 'no-remove');
  assert.equal(by('Microsoft.BingWeather').protected, false); assert.equal(by('Microsoft.BingWeather').publisher, 'Microsoft Corporation');
  assert.equal(by('Microsoft.WindowsStore').protected, true);
  assert.equal(C.parseApps(RAW_APPS)[0].id, l[0].id, 'ids are stable between listings');
  assert.ok(Object.keys(C.publicApp(d)).every((k) => !k.startsWith('_')), 'commands never leave the server');
});

test('OZ-011 uninstall command: the program\'s own uninstaller, MSI as /x, silent only with a quiet string', () => {
  assert.deepEqual(C.parseCommand('"C:\\Program Files\\A B\\unins000.exe" /LOG'), { exe: 'C:\\Program Files\\A B\\unins000.exe', args: '/LOG' });
  assert.deepEqual(C.parseCommand('C:\\Program Files\\A B\\uninst.exe -q'), { exe: 'C:\\Program Files\\A B\\uninst.exe', args: '-q' });
  const l = C.parseApps(RAW_APPS), by = (n) => l.find((a) => a.name === n);
  const d = by('Discord');
  assert.deepEqual(C.uninstallPlan(d, false), { ok: true, kind: 'exe', exe: 'C:\\Users\\Ö\\AppData\\Local\\Discord\\Update.exe', args: '--uninstall', silent: false });
  assert.equal(C.uninstallPlan(d, true).args, '--uninstall -s');
  assert.deepEqual(C.uninstallPlan({ ...d, _quiet: '' }, true), { ok: false, code: 'no_quiet' });
  const msi = { id: 'm', kind: 'win32', _uninst: 'MsiExec.exe /I{AAAAAAAA-2222-3333-4444-555555555555}', _quiet: '', _msi: null };
  assert.deepEqual(C.uninstallPlan(msi, true), { ok: true, kind: 'msi', guid: '{AAAAAAAA-2222-3333-4444-555555555555}', silent: true }, 'MSI /I (repair) becomes /x');
  assert.deepEqual(C.uninstallPlan(by('NVIDIA Graphics Driver 566.36'), false), { ok: false, code: 'protected' });
  assert.deepEqual(C.uninstallPlan({ kind: 'win32', _uninst: 'cmd /c del x', _quiet: '' }, false), { ok: false, code: 'unsupported_uninstaller' });
  assert.deepEqual(C.uninstallPlan({ kind: 'win32', _uninst: 'uninst.exe', _quiet: '' }, false), { ok: false, code: 'unsupported_uninstaller' }, 'relative exe refused');
  assert.deepEqual(C.uninstallPlan(by('Microsoft.BingWeather'), false), { ok: true, kind: 'appx', fullName: 'Microsoft.BingWeather_4.53_x64__8wekyb3d8bbwe' });
});

test('OZ-013 path safety: depth, outside root, ".." and protected folders refused', () => {
  const b = tmp(), env = fakeEnv(b), base = path.join(env.LOCALAPPDATA, 'EpicGamesLauncher', 'Saved'); md(path.join(base, 'webcache'));
  assert.deepEqual(C.checkPath(path.join(base, 'webcache'), { base, env }), { ok: true });
  assert.equal(C.checkPath(base, { base, env }).code, 'bad_depth');
  assert.equal(C.checkPath(base + path.sep + '..' + path.sep + 'x', { base, env }).code, 'bad_path');
  assert.equal(C.checkPath(env.TEMP, { base: env.LOCALAPPDATA, env }).code, 'protected');
  assert.equal(C.checkPath(path.join(env.SystemRoot, 'Temp'), { base: env.SystemDrive, env }).code, 'protected');
  assert.equal(C.checkPath(path.join(b, 'elsewhere'), { base, env }).code, 'outside_root');
  assert.equal(C.checkPath(path.join(base, 'nope'), { base, env }).code, 'missing');
  // a folder that holds another installed program is never offered
  md(path.join(env.ProgramFiles, 'Suite', 'OtherApp'));
  assert.equal(C.checkPath(path.join(env.ProgramFiles, 'Suite'), { base: env.ProgramFiles, env, keep: [path.join(env.ProgramFiles, 'Suite', 'OtherApp')] }).code, 'in_use_by_other_app');
  assert.equal(C.checkPath(path.join(env.ProgramFiles, 'Suite'), { base: env.ProgramFiles, env, keep: [env.ProgramFiles, 'C:'] }).ok, true, 'a bogus "install location" of C:\\ or Program Files does not block everything');
});

test('OZ-013 path safety: a symlink/junction anywhere between the root and the target is refused', () => {
  const b = tmp(), env = fakeEnv(b), victim = path.join(b, 'victim'); mk(path.join(victim, 'precious.txt'), 10);
  const sc = path.join(b, 'Steam', 'steamapps', 'shadercache'); md(sc);
  fs.symlinkSync(victim, path.join(sc, '570'), 'dir');
  assert.equal(C.checkPath(path.join(sc, '570'), { base: sc, env }).code, 'link');
  md(path.join(victim, '730')); fs.rmSync(sc, { recursive: true }); fs.symlinkSync(victim, sc, 'dir');   // the shadercache folder itself is a link
  assert.equal(C.checkPath(path.join(sc, '730'), { base: sc, env }).code, 'link');
});

test('OZ-013 measure: counts bytes and files, never follows links', async () => {
  const b = tmp(); mk(path.join(b, 'd', 'a.bin'), 1000); mk(path.join(b, 'd', 's', 'b.bin'), 24); mk(path.join(b, 'big', 'huge.bin'), 50000);
  fs.symlinkSync(path.join(b, 'big'), path.join(b, 'd', 'link'), 'dir');
  const m = await C.measure(path.join(b, 'd'));
  assert.equal(m.bytes, 1024); assert.equal(m.files, 2); assert.equal(m.links, 1); assert.equal(m.exists, true);
  assert.equal((await C.measure(path.join(b, 'none'))).exists, false);
});

test('OZ-011 leftovers: install folder, AppData and Start-menu items by name; shared and other apps\' folders left alone', () => {
  const b = tmp(), env = fakeEnv(b);
  const app = { name: 'Mozilla Firefox (x64 tr)', publisher: 'Mozilla', installLocation: path.join(env.ProgramFiles, 'Mozilla Firefox') };
  md(app.installLocation); mk(path.join(app.installLocation, 'leftover.dll'), 5);
  md(path.join(env.APPDATA, 'Mozilla', 'Firefox')); md(path.join(env.APPDATA, 'Mozilla', 'Thunderbird'));
  md(path.join(env.LOCALAPPDATA, 'Mozilla', 'Firefox'));
  md(path.join(env.LOCALAPPDATA, 'Firefoxish'));
  md(path.join(env.LOCALAPPDATA, 'Microsoft'));
  const sm = path.join(env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'); mk(path.join(sm, 'Firefox.lnk'), 1); mk(path.join(sm, 'Word.lnk'), 1);
  // a junction named like the program pointing elsewhere must not be offered
  fs.symlinkSync(path.join(b, 'C'), path.join(env.APPDATA, 'Firefox'), 'dir');
  const out = C.findLeftovers(app, { env, others: [path.join(env.APPDATA, 'Mozilla', 'Thunderbird')] });
  const rel = out.map((o) => path.relative(b, o.path)).sort();
  assert.deepEqual(rel, [
    path.join('C', 'Program Files', 'Mozilla Firefox'),
    path.join('C', 'ProgramData', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Firefox.lnk'),
    path.join('Users', 'Ömer', 'AppData', 'Local', 'Mozilla', 'Firefox'),
    path.join('Users', 'Ömer', 'AppData', 'Roaming', 'Mozilla', 'Firefox'),
  ].sort());
  assert.ok(out.every((o) => C.checkPath(o.path, { base: o.base, minDepth: o.minDepth, maxDepth: o.maxDepth, env }).ok), 'every offered item passes the same check again');
  const out2 = C.findLeftovers(app, { env, others: [path.join(env.LOCALAPPDATA, 'Mozilla', 'Firefox', 'Profiles of another install')] });
  assert.ok(!out2.some((o) => o.path === path.join(env.LOCALAPPDATA, 'Mozilla', 'Firefox')), 'a folder holding another installed program is not offered');
});

test('OZ-013 Steam: libraries from libraryfolders.vdf, shader cache per game with its name', () => {
  const b = tmp(), env = fakeEnv(b), steam = path.join(env['ProgramFiles(x86)'], 'Steam'), lib2 = path.join(b, 'D', 'SteamLibrary');
  mk(path.join(steam, 'steamapps', 'libraryfolders.vdf'));
  fs.writeFileSync(path.join(steam, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"${steam.replace(/\\/g, '\\\\')}"\n\t}\n\t"1"\n\t{\n\t\t"path"\t\t"${lib2.replace(/\\/g, '\\\\')}"\n\t\t"apps"\n\t\t{\n\t\t\t"1086940"\t\t"123"\n\t\t}\n\t}\n}\n`);
  mk(path.join(lib2, 'steamapps', 'shadercache', '1086940', 'fozpipelinesv6', 'x.foz'), 4096);
  fs.writeFileSync(path.join(lib2, 'steamapps', 'appmanifest_1086940.acf'), '"AppState"\n{\n\t"appid"\t\t"1086940"\n\t"name"\t\t"Baldur\'s Gate 3"\n}\n');
  mk(path.join(steam, 'steamapps', 'shadercache', 'notanid', 'x'), 1);
  assert.deepEqual(C.steamLibraries(steam).map((p) => path.relative(b, p)), [path.relative(b, steam), path.relative(b, lib2)]);
  md(path.join(env.LOCALAPPDATA, 'EpicGamesLauncher', 'Saved', 'webcache_4430')); md(path.join(env.LOCALAPPDATA, 'EpicGamesLauncher', 'Saved', 'Config'));
  md(path.join(env.SystemDrive, 'NVIDIA', 'DisplayDriver'));
  const items = C.junkCatalogue(env, { steamPath: steam });
  const sh = items.filter((i) => i.cat === 'steamShader'); assert.equal(sh.length, 1); assert.equal(sh[0].game, "Baldur's Gate 3"); assert.deepEqual(sh[0].requiresClosed, ['steam.exe']);
  assert.deepEqual(items.filter((i) => i.cat === 'epicCache').map((i) => path.basename(i.path)), ['webcache_4430'], 'Epic Config is not a cache');
  assert.deepEqual(items.filter((i) => i.cat === 'nvidiaInstaller').map((i) => path.basename(i.path)), ['DisplayDriver']);
  assert.ok(items.find((i) => i.cat === 'windowsOld' && i.action === 'admin')); assert.ok(items.find((i) => i.cat === 'packageCache' && i.action === 'info'));
  for (const i of items.filter((x) => x.action === 'recycle')) assert.ok(C.checkPath(i.path, { base: i.base, env }).ok, i.path);
});

test('OZ-013 DISM report read by position (English and Turkish Windows, decimal comma)', () => {
  const en = `Component Store (WinSxS) information:\n\nWindows Explorer Reported Size of Component Store : 8.42 GB\n\nActual Size of Component Store : 8.20 GB\n\n    Shared with Windows : 5.89 GB\n    Backups and Disabled Features : 2.14 GB\n    Cache and Temporary Data : 162.38 MB\n\nDate of Last Cleanup : 2026-11-30 10:12:33\n\nNumber of Reclaimable Packages : 3\nComponent Store Cleanup Recommended : Yes\n\nThe operation completed successfully.`;
  const r = C.parseDismAnalyze(en);
  assert.equal(r.actualSize, Math.round(8.2 * 2 ** 30)); assert.equal(r.cache, Math.round(162.38 * 2 ** 20)); assert.equal(r.reclaimablePackages, 3); assert.equal(r.recommended, true);
  const tr = `Windows Gezgini Taraf\u0131ndan Bildirilen Bile\u015fen Deposu Boyutu : 7,50 GB\nBile\u015fen Deposunun Ger\u00e7ek Boyutu : 7,10 GB\n    Windows ile Payla\u015f\u0131lan : 5,00 GB\n    Yedekler ve Devre D\u0131\u015f\u0131 \u00d6zellikler : 2,00 GB\n    \u00d6nbellek ve Ge\u00e7ici Veriler : 100,00 MB\nSon Temizleme Tarihi : 2026-11-30 10:12:33\nGeri Kazan\u0131labilir Paket Say\u0131s\u0131 : 0\nBile\u015fen Deposu Temizleme \u00d6nerilir : Hay\u0131r`;
  const t = C.parseDismAnalyze(tr); assert.equal(t.actualSize, Math.round(7.1 * 2 ** 30)); assert.equal(t.reclaimablePackages, 0); assert.equal(t.recommended, false);
  assert.equal(C.parseDismAnalyze('Error: 740 Elevated permissions are required'), null);
});

test('OZ-012 power plans from powercfg /list in any language; active marked', () => {
  const l = C.parsePowerList('Existing Power Schemes (* Active)\n-----------------------------------\nPower Scheme GUID: 381b4222-f694-41f0-9685-ff5bb260df2e  (Dengeli) *\nPower Scheme GUID: 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c  (Yüksek performans)\n');
  assert.deepEqual(l.map((p) => [p.known, p.active]), [['balanced', true], ['high', false]]);
});

// --- boost: a tiny fake registry so save/restore can be checked end to end
function fakeRead(reg, power) { return { values: C.readSpec().map((v) => { const k = `${v.hive}\\${v.path}\\${v.name}`; return { ...v, exists: k in reg, value: k in reg ? reg[k] : null }; }), power, build: 19045 }; }
function applyWrites(reg, writes) { for (const w of writes) { const k = `${w.hive}\\${w.path}\\${w.name}`; if (w.remove) delete reg[k]; else reg[k] = w.value; } }
test('OZ-012 boost toggle: original remembered once, restored exactly (missing values removed again)', () => {
  const reg = { 'HKCU\\Software\\Microsoft\\GameBar\\AutoGameModeEnabled': 0 };
  let saved = {};
  let p = C.planToggle('gameMode', true, fakeRead(reg), saved); assert.ok(p.ok); applyWrites(reg, p.writes); saved = p.saved;
  assert.equal(reg['HKCU\\Software\\Microsoft\\GameBar\\AutoGameModeEnabled'], 1);
  p = C.planToggle('gameMode', true, fakeRead(reg), saved); applyWrites(reg, p.writes); assert.deepEqual(p.saved, saved, 'second apply keeps the real original (0), not 1');
  p = C.planToggle('gameMode', false, fakeRead(reg), saved); applyWrites(reg, p.writes); saved = p.saved;
  assert.equal(reg['HKCU\\Software\\Microsoft\\GameBar\\AutoGameModeEnabled'], 0); assert.deepEqual(saved, {});
  const before = { ...reg };
  p = C.planToggle('gameDvr', true, fakeRead(reg), saved); applyWrites(reg, p.writes); saved = p.saved;
  assert.equal(C.boostState(fakeRead(reg), saved).find((x) => x.id === 'gameDvr').on, true);
  p = C.planToggle('gameDvr', false, fakeRead(reg), saved); applyWrites(reg, p.writes);
  assert.deepEqual(reg, before, 'values that did not exist before are removed again');
  // off without anything remembered: Windows default
  p = C.planToggle('animations', false, fakeRead(reg), {}); assert.deepEqual(p.writes.map((w) => w.value), ['1', 1, 0]);
  assert.equal(C.planToggle('fastStartup', true, fakeRead(reg), {}).code, 'unknown_item', 'Fast Startup is information only');
});
test('OZ-012 power: High performance used when present; Ultimate copy made once with our fixed GUID; undo goes back', () => {
  const list = (active, extra = '') => `GUID: 381b4222-f694-41f0-9685-ff5bb260df2e  (Balanced)${active === 'b' ? ' *' : ''}\nGUID: 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c  (High performance)${active === 'h' ? ' *' : ''}\n${extra}`;
  let p = C.planToggle('power', 'high', fakeRead({}, list('b')), {});
  assert.deepEqual(p.power, { setactive: C.POWER.high }); assert.equal(p.saved.power.active, C.POWER.balanced);
  p = C.planToggle('power', 'ultimate', fakeRead({}, list('b')), {});
  assert.deepEqual(p.power, { duplicate: { from: C.POWER.ultimate, to: C.ATG_ULTIMATE }, setactive: C.ATG_ULTIMATE });
  p = C.planToggle('power', 'ultimate', fakeRead({}, list('x', `GUID: ${C.ATG_ULTIMATE}  (Ultimate Performance) *`)), { power: { active: C.POWER.balanced } });
  assert.deepEqual(p.power, { duplicate: null, setactive: C.ATG_ULTIMATE }); assert.equal(p.saved.power.active, C.POWER.balanced, 'first remembered plan kept');
  p = C.planToggle('power', 'high', fakeRead({}, `GUID: 381b4222-f694-41f0-9685-ff5bb260df2e  (Balanced) *`), {});
  assert.deepEqual(p.power, { duplicate: { from: C.POWER.high, to: C.ATG_HIGH }, setactive: C.ATG_HIGH }, 'hidden High performance: our own copy');
  p = C.planToggle('power', false, fakeRead({}, list('h')), { power: { active: C.POWER.balanced } }); assert.deepEqual(p.power, { setactive: C.POWER.balanced }); assert.deepEqual(p.saved, {});
  assert.equal(C.planToggle('power', 'deadbeef-0000-0000-0000-000000000000', fakeRead({}, list('b')), {}).code, 'unknown_plan');
});
test('OZ-012 HAGS: shown as supported on Windows 10 2004+, needs admin + restart; never in the one-click set by default', () => {
  const st = C.boostState(fakeRead({}, ''), {}).find((x) => x.id === 'hags');
  assert.equal(st.supported, true); assert.equal(st.on, false); assert.equal(st.admin, true); assert.equal(st.reboot, true); assert.equal(st.inGamerSet, false);
});
test('OZ-012 the PowerShell allow-list matches exactly the values the panel may write (and nothing security-related)', () => {
  const ps = fs.readFileSync(path.join(root, 'tools', 'pccare-set.ps1'), 'utf8');
  const allow = [...ps.matchAll(/'(HKCU\\[^'|]+\|[A-Za-z_]+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual(allow, C.allowList().filter((x) => x.startsWith('HKCU')).sort());
  const adm = fs.readFileSync(path.join(root, 'tools', 'pccare-admin.ps1'), 'utf8');
  assert.match(adm, /GraphicsDrivers'/); assert.ok(C.allowList().filter((x) => x.startsWith('HKLM')).every((x) => /GraphicsDrivers\|HwSchMode$/.test(x)));
  for (const f of fs.readdirSync(path.join(root, 'tools')).filter((x) => /^pccare-.*\.ps1$/.test(x))) {
    const t = fs.readFileSync(path.join(root, 'tools', f), 'utf8').split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
    assert.doesNotMatch(t, /Windows Defender|Set-MpPreference|EnableLUA|SmartScreen|wuauserv|Set-Service|Stop-Service|netsh advfirewall|NetFirewall|Remove-Item\b[^\n]*-Recurse|ResetBase/i, f);
  }
});
test('OZ-012 state file: written atomically; a corrupt file means "nothing remembered", not a crash', () => {
  const b = tmp(), f = path.join(b, 'pccare-boost.json');
  C.storeSaved(f, { gameMode: { values: [] } }); assert.deepEqual(C.loadSaved(f), { gameMode: { values: [] } });
  assert.deepEqual(fs.readdirSync(b), ['pccare-boost.json'], 'no temp file left');
  fs.writeFileSync(f, '{"version":1,"saved":'); assert.deepEqual(C.loadSaved(f), {});
});

test('OZ-014 health: enums as numbers or text, free-space levels, pending restart, last update age', () => {
  const now = Date.now();
  const h = C.parseHealth({
    disks: [{ FriendlyName: 'Samsung SSD 990 PRO 2TB', MediaType: 4, BusType: 'NVMe', HealthStatus: 0, OperationalStatus: 'OK', Size: 2e12, Temperature: 41, Wear: 2 }, { FriendlyName: 'Old HDD', MediaType: 'HDD', HealthStatus: 'Warning', Size: 1e12 }],
    volumes: { DeviceID: 'C:', VolumeName: '', Size: 1000 * 2 ** 30, FreeSpace: 80 * 2 ** 30 },
    mem: { TotalVisibleMemorySize: 64 * 1024 * 1024, FreePhysicalMemory: 3 * 1024 * 1024 },
    top: [{ Name: 'chrome', Count: 30, Bytes: 4e9 }, { Name: 'Discord', Count: 5, Bytes: 9e8 }],
    pending: { cbs: false, wu: true, rename: true, computerName: false }, lastUpdate: new Date(now - 60 * 864e5).toISOString() });
  assert.deepEqual(h.disks.map((d) => [d.media, d.health, d.level]), [['SSD', 'Healthy', 'ok'], ['HDD', 'Warning', 'warn']]);
  assert.equal(h.volumes[0].level, 'low'); assert.equal(h.memory.usedPct, 95); assert.equal(h.memory.top[0].name, 'chrome');
  assert.deepEqual(h.pending, { required: true, reasons: ['wu', 'rename'] }); assert.equal(h.daysSinceUpdate, 60);
  assert.deepEqual(h.warnings.map((w) => w.code).sort(), ['disk_health', 'low_space', 'ram_high', 'reboot_pending', 'updates_old']);
  assert.equal(C.freeLevel(3 * 2 ** 30, 500 * 2 ** 30), 'critical'); assert.equal(C.freeLevel(200 * 2 ** 30, 1000 * 2 ** 30), 'ok');
  assert.deepEqual(C.parseHealth({ pending: { rename: true } }).pending, { required: false, reasons: ['rename'] }, 'a pending file rename alone does not nag');
});
test('OZ-013 tasklist CSV -> running program names', () => {
  assert.deepEqual([...C.parseTasklist('"steam.exe","1234","Console","1","120,000 K"\r\n"EpicGamesLauncher.exe","5","Console","1","1 K"\r\n')], ['steam.exe', 'epicgameslauncher.exe']);
});
