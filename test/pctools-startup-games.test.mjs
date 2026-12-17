import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseStartup, approvedOn, approvedBytes, startupSetScript, startupFolders, parseVdf, steamGames, epicGames, findGames, createToolsApi } from '../src/pctools.js';

const b = (...x) => Buffer.from(x).toString('base64');
test('OZ-010 startup: Run keys + Startup folder, on/off from StartupApproved like Task Manager (parsing only; not verified on real Windows)', () => {
  const raw = JSON.stringify({ run: { hkcu: { Discord: 'C:\\Discord\\Update.exe --processStart Discord.exe', Steam: '"C:\\Steam\\steam.exe" -silent' }, hklm: { SecurityHealth: 'C:\\Windows\\system32\\SecurityHealthSystray.exe' }, hklm32: {} },
    approved: { hkcu: { Steam: b(3, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8), Discord: b(2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) }, hklm: {}, fuser: { 'OneNote.lnk': b(7, 0) } } });
  const items = parseStartup(raw, { fuser: [{ name: 'OneNote.lnk', path: 'C:\\x\\OneNote.lnk' }], fall: [] });
  const by = Object.fromEntries(items.map((i) => [i.name, i]));
  assert.equal(by.Discord.enabled, true); assert.equal(by.Steam.enabled, false); assert.equal(by.SecurityHealth.enabled, true, 'no StartupApproved value = on');
  assert.equal(by.SecurityHealth.admin, true); assert.equal(by.OneNote.enabled, false); assert.equal(by.OneNote.src, 'fuser'); assert.equal(by.OneNote.file, 'OneNote.lnk');
  assert.deepEqual(parseStartup('not json'), []);
  assert.equal(approvedOn(null), true); assert.equal(approvedOn(b(6, 0)), true); assert.equal(approvedOn(b(3)), false);
});

test('OZ-010 startup: bytes written are what Task Manager writes (02.. on, 03 + FILETIME off)', () => {
  const on = approvedBytes(true); assert.equal(on.length, 12); assert.equal(on[0], 2); assert.ok(on.subarray(1).every((x) => x === 0));
  const t = Date.UTC(2026, 0, 1); const off = approvedBytes(false, t); assert.equal(off[0], 3);
  assert.equal(off.readBigUInt64LE(4), (BigInt(t) + 11644473600000n) * 10000n);
});

test('OZ-010 startup: the switch only writes StartupApproved (never deletes), and the name reaches PowerShell as base64', () => {
  const evil = "x' ; Remove-ItemProperty -Name '*"; const s = startupSetScript('hkcu', evil, false, 0);
  assert.match(s, /StartupApproved\\Run'/); assert.match(s, /Set-ItemProperty/); assert.doesNotMatch(s, /Remove-Item/);
  assert.ok(s.includes(Buffer.from(evil).toString('base64')));
  assert.match(startupSetScript('fall', 'a.lnk', true), /HKEY_LOCAL_MACHINE\\.*StartupApproved\\StartupFolder/);
  assert.equal(startupSetScript('HKCU\\Run', 'x', true), null, 'unknown source refused');
});

test('OZ-010 startup HTTP: only an entry that exists right now can be switched', async () => {
  const scripts = []; const ps = async (s) => { scripts.push(s); return /Set-ItemProperty/.test(s) ? 'OK' : JSON.stringify({ run: { hkcu: { Discord: 'd.exe' } }, approved: {} }); };
  const h = createToolsApi({ ps, env: {}, recycler: null });
  const call = (m, p, body) => new Promise((ok) => { const res = { writeHead(c) { this.c = c; }, end(x) { ok({ code: this.c, j: JSON.parse(x) }); } }; const req = { method: m, on(ev, f) { if (ev === 'data' && body) f(JSON.stringify(body)); if (ev === 'end') f(); return req; } }; h(req, res, new URL('http://x/api/tools/' + p)); });
  const l = await call('GET', 'startup'); assert.equal(l.j.items[0].name, 'Discord');
  assert.equal((await call('POST', 'startup/set', { id: 'hkcu|NotThere', enabled: false })).code, 404);
  const r = await call('POST', 'startup/set', { id: 'hkcu|Discord', enabled: false }); assert.equal(r.j.ok, true);
  assert.ok(scripts.some((s) => /Set-ItemProperty/.test(s) && s.includes(Buffer.from('Discord').toString('base64'))));
  const off = createToolsApi({ ps: null, env: {} }); const res = await new Promise((ok) => off({ method: 'GET', on() { return this; } }, { writeHead() {}, end: (x) => ok(JSON.parse(x)) }, new URL('http://x/api/tools/startup')));
  assert.equal(res.available, false);
});

test('OZ-010 startup folders are read with Node', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-su-')); const d = path.join(base, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup'); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'App.lnk'), ''); fs.writeFileSync(path.join(d, 'desktop.ini'), '');
  assert.deepEqual(startupFolders({ APPDATA: base }).fuser.map((f) => f.name), ['App.lnk']);
});

test('OZ-010 VDF: new and old libraryfolders formats, escapes, comments', () => {
  const v = parseVdf('"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"C:\\\\Program Files (x86)\\\\Steam"\n\t\t"apps" { "570" "123" }\n\t}\n\t// comment\n\t"1" { "path" "D:\\\\SteamLibrary" }\n}');
  assert.equal(v.libraryfolders['0'].path, 'C:\\Program Files (x86)\\Steam'); assert.equal(v.libraryfolders['1'].path, 'D:\\SteamLibrary'); assert.equal(v.libraryfolders['0'].apps['570'], '123');
  assert.equal(parseVdf('"LibraryFolders" { "TimeNextStatsReport" "1" "1" "E:\\\\Games" }').LibraryFolders['1'], 'E:\\Games');
});

function fakeSteam() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-steam-')); const steam = path.join(base, 'Steam'), lib2 = path.join(base, 'Lib2');
  const man = (lib, id, name, dir, size) => { fs.mkdirSync(path.join(lib, 'steamapps'), { recursive: true }); fs.writeFileSync(path.join(lib, 'steamapps', `appmanifest_${id}.acf`), `"AppState"\n{\n"appid" "${id}"\n"name" "${name}"\n"installdir" "${dir}"\n"SizeOnDisk" "${size}"\n}`); };
  man(steam, 570, 'Dota 2', 'dota 2 beta', 40e9); man(lib2, 1091500, 'Cyberpunk 2077', 'Cyberpunk 2077', 70e9);
  fs.writeFileSync(path.join(steam, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders" { "0" { "path" "${steam.replace(/\\/g, '\\\\')}" } "1" { "path" "${lib2.replace(/\\/g, '\\\\')}" } }`);
  const epic = path.join(base, 'ProgramData', 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests'); fs.mkdirSync(epic, { recursive: true });
  fs.writeFileSync(path.join(epic, 'A.item'), JSON.stringify({ DisplayName: 'Fortnite', InstallLocation: 'C:\\Epic\\Fortnite', InstallSize: 30e9, AppName: 'Fortnite' }));
  fs.writeFileSync(path.join(epic, 'B.item'), JSON.stringify({ DisplayName: 'Half', InstallLocation: 'C:\\Epic\\Half', InstallSize: 1, bIsIncompleteInstall: true }));
  fs.writeFileSync(path.join(epic, 'bad.item'), '{');
  return { base, steam, lib2, epic };
}
test('OZ-010 game sizes: Steam libraries + Epic manifests, biggest first', async () => {
  const { base, steam, epic } = fakeSteam();
  const s = steamGames([steam]); assert.deepEqual(s.map((g) => g.name).sort(), ['Cyberpunk 2077', 'Dota 2']);
  assert.equal(s.find((g) => g.name === 'Dota 2').path, path.join(steam, 'steamapps', 'common', 'dota 2 beta'));
  assert.deepEqual(epicGames(epic).map((g) => g.name), ['Fortnite']);
  fs.mkdirSync(path.join(base, 'home', '.local', 'share'), { recursive: true }); fs.symlinkSync(steam, path.join(base, 'home', '.local', 'share', 'Steam'), 'dir');
  const all = await findGames({ env: { ProgramData: path.join(base, 'ProgramData') }, home: path.join(base, 'home'), platform: 'linux' });
  assert.deepEqual(all.map((g) => [g.name, g.launcher]), [['Cyberpunk 2077', 'steam'], ['Dota 2', 'steam'], ['Fortnite', 'epic']]);
});
