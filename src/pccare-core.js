// PC Care: platform-neutral logic (parsing PowerShell/registry output, leftover matching, path safety,
// boost state save/restore). No Windows calls here, so all of it is unit-tested on any OS with fakes.
// Ideas (not code) from: Bulk Crap Uninstaller (Apache-2.0), Chris Titus winutil (MIT), BleachBit (GPL, ideas only),
// Optimizer by hellzerg (GPL, ideas only), Microsoft PC Manager (features list). See /pccare-api.md THIRD-PARTY.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const IS_WIN = process.platform === 'win32';
export const shortId = (s) => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 16);

// Write a temp file next to the target, then rename over it (same pattern as server.js writeAtomic).
let seq = 0;
export function atomicWrite(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${++seq}.tmp`;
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

// ---------------------------------------------------------------- names
// "Mozilla Firefox (x64 tr) 133.0.3" -> "mozilla firefox tr"; Turkish letters folded so "Çağlar" matches "Caglar".
export function normName(s) {
  let t = String(s || '').replace(/[ıİ]/g, (c) => (c === 'ı' ? 'i' : 'I')).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  t = t.replace(/[®™©]|\((r|tm|c)\)/g, ' ')
    .replace(/\b(x64|x86|amd64|arm64|win64|win32|64[- ]?bit|32[- ]?bit)\b/g, ' ')
    .replace(/\bv?\d+(\.\d+)+[a-z0-9-]*\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t;
}
const PUB_SUFFIX = /\b(inc|ltd|llc|gmbh|corp|corporation|co|company|limited|s a|sa|ag|bv|software|technologies|games|entertainment|studios?|interactive)\b/g;
export function normPublisher(s) { return normName(s).replace(PUB_SUFFIX, ' ').replace(/\s+/g, ' ').trim(); }

// ---------------------------------------------------------------- installed programs
const HIDE_RELEASE = /^(update|security update|hotfix|service pack|update rollup)$/i;
// Runtimes and drivers other programs and games depend on: shown, never uninstalled from here.
const PROTECT_RULES = [
  [/visual c\+\+ .*redistributable|visual c\+\+ \d{4}.*runtime|vc_?redist/i, 'runtime'],
  [/\.net (framework|runtime|desktop runtime|core runtime)|windows desktop runtime|asp\.net core/i, 'runtime'],
  [/directx|microsoft gameinput|physx|microsoft xna|openal/i, 'runtime'],
  [/microsoft edge( webview2)?( runtime)?$|webview2/i, 'system'],
  [/windows (sdk|software development kit|driver kit|app runtime)|windowsappruntime|microsoft update health tools|update for windows/i, 'system'],
  [/\bdriver\b|chipset|graphics driver|audio driver|hd audio|realtek|intel\(r\) management engine|intel.*serial io|amd chipset|nvidia (graphics driver|hd audio|usbc|frameview sdk)/i, 'driver'],
];
export function protectReason(name, publisher) {
  for (const [re, why] of PROTECT_RULES) if (re.test(name)) return why;
  if (/^microsoft (windows|corporation)?$/i.test(String(publisher || '')) && /^windows\b/i.test(name)) return 'system';
  return null;
}
// Store packages other apps need (store itself, app installer, frameworks, Xbox sign-in for games)
const APPX_PROTECT = /^(Microsoft\.(WindowsStore|DesktopAppInstaller|StorePurchaseApp|VCLibs|NET\.|UI\.Xaml|WindowsAppRuntime|Services\.Store|XboxIdentityProvider|GamingServices|SecHealthUI|Windows\.|AAD\.|AccountsControl|LockApp|ECApp|Win32WebViewHost|WebpImageExtension|WebMediaExtensions|HEIFImageExtension|VP9VideoExtensions|HEVCVideoExtension|AV1VideoExtension|RawImageExtension)|windows\.|MicrosoftWindows\.|NcsiUwpApp|c5e2524a-ea46-4f67-841f-6a9465d9d515|E2A4F912-2574-4A75-9BB0-0D023378592B|F46D4000-FD22-4DB4-AC8E-4E1DDDE828FE|1527c705-839a-4832-9118-54d4Bd6a0c89)/i;

function isoDate(d) {
  const s = String(d || ''); const m = /^(\d{4})(\d{2})(\d{2})$/.exec(s) || /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const m2 = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(s); return m2 ? `${m2[3]}-${m2[2].padStart(2, '0')}-${m2[1].padStart(2, '0')}` : null;
}
const num = (v) => { const n = typeof v === 'string' ? parseInt(v, 10) : v; return Number.isFinite(n) ? n : null; };
const str = (v) => (v == null ? '' : String(v)).replace(/\0/g, '').trim();

// Raw output of tools/pccare-query.ps1 -Action apps -> list of programs (internal fields kept for the server; see publicApp)
export function parseApps(raw) {
  const out = [], seen = new Set();
  for (const e of Array.isArray(raw && raw.win32) ? raw.win32 : []) {
    const name = str(e.DisplayName); if (!name) continue;
    if (num(e.SystemComponent) === 1 || str(e.ParentKeyName) || HIDE_RELEASE.test(str(e.ReleaseType)) || /^KB\d{6,}$/i.test(str(e.KeyName))) continue;
    const uninst = str(e.UninstallString), quiet = str(e.QuietUninstallString), msi = num(e.WindowsInstaller) === 1 && /^\{[0-9A-F-]{36}\}$/i.test(str(e.KeyName));
    if (!uninst && !msi) continue;
    const dupe = (name + '|' + str(e.DisplayVersion) + '|' + str(e.Publisher)).toLowerCase(); if (seen.has(dupe)) continue; seen.add(dupe);
    const kb = num(e.EstimatedSize);
    const why = num(e.NoRemove) === 1 ? 'no-remove' : protectReason(name, e.Publisher);
    out.push({ id: shortId(`${e.Hive}|${e.View}|${e.KeyName}`), kind: 'win32', name, version: str(e.DisplayVersion), publisher: str(e.Publisher),
      installDate: isoDate(e.InstallDate), sizeBytes: kb && kb > 0 ? kb * 1024 : null, installLocation: str(e.InstallLocation), hasQuiet: !!quiet || msi,
      protected: !!why, protectReason: why, scope: e.Hive === 'HKCU' ? 'user' : 'machine',
      _key: { hive: e.Hive, view: e.View, name: str(e.KeyName) }, _uninst: uninst, _quiet: quiet, _msi: msi ? str(e.KeyName) : null, _icon: str(e.DisplayIcon) });
  }
  for (const a of Array.isArray(raw && raw.appx) ? raw.appx : []) {
    if (!a || !a.PackageFullName || a.IsFramework === true || a.IsResourcePackage === true || a.NonRemovable === true || /^system$/i.test(str(a.SignatureKind))) continue;
    const why = APPX_PROTECT.test(str(a.Name)) ? 'system' : null;
    out.push({ id: shortId('appx|' + a.PackageFullName), kind: 'appx', name: str(a.DisplayName) || str(a.Name), version: str(a.Version),
      publisher: str(a.PublisherDisplayName) || str(a.Publisher).replace(/^CN=([^,]+).*$/, '$1'), installDate: isoDate(a.InstallDate), sizeBytes: null,
      installLocation: str(a.InstallLocation), hasQuiet: true, protected: !!why, protectReason: why, scope: 'user', _appx: str(a.PackageFullName), _family: str(a.PackageFamilyName) });
  }
  return out.sort((x, y) => x.name.localeCompare(y.name, 'tr', { sensitivity: 'base' }));
}
export const publicApp = (a) => Object.fromEntries(Object.entries(a).filter(([k]) => !k.startsWith('_')));

// "C:\Program Files\X\unins000.exe" /SILENT  |  C:\Program Files\X\uninst.exe -q  |  MsiExec.exe /I{GUID}
export function parseCommand(cmd) {
  const s = str(cmd); if (!s) return null;
  let exe, rest;
  if (s[0] === '"') { const e = s.indexOf('"', 1); if (e < 0) return null; exe = s.slice(1, e); rest = s.slice(e + 1); }
  else { const m = /^(.*?\.exe)(?=\s|$)/i.exec(s); if (m) { exe = m[1]; rest = s.slice(m[1].length); } else { const sp = s.indexOf(' '); exe = sp < 0 ? s : s.slice(0, sp); rest = sp < 0 ? '' : s.slice(sp); } }
  return { exe: exe.trim(), args: rest.trim() };
}
const GUID = /\{[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}\}/i;
// What to run for one program. The command always comes from the registry entry, never from the browser.
export function uninstallPlan(app, silent) {
  if (!app) return { ok: false, code: 'not_found' };
  if (app.protected) return { ok: false, code: 'protected' };
  if (app.kind === 'appx') return { ok: true, kind: 'appx', fullName: app._appx };
  const pick = silent && app._quiet ? app._quiet : app._uninst;
  const c = parseCommand(pick);
  const msiGuid = (c && /(^|\\)msiexec(\.exe)?$/i.test(c.exe) && (GUID.exec(c.args) || [])[0]) || (!c && app._msi) || null;
  if (msiGuid) return { ok: true, kind: 'msi', guid: msiGuid.toUpperCase(), silent: !!silent };
  if (silent && !app._quiet) return { ok: false, code: 'no_quiet' };
  if (!c || !/\.exe$/i.test(c.exe) || !(path.win32.isAbsolute(c.exe) || path.isAbsolute(c.exe))) return { ok: false, code: 'unsupported_uninstaller' };
  return { ok: true, kind: 'exe', exe: c.exe, args: c.args, silent: !!silent };
}

// ---------------------------------------------------------------- path safety
const sep = path.sep;
export function samePath(a, b, ci = IS_WIN) { const x = path.resolve(a), y = path.resolve(b); return ci ? x.toLowerCase() === y.toLowerCase() : x === y; }
export function isInside(child, parent, ci = IS_WIN) {
  let c = path.resolve(child), p = path.resolve(parent); if (ci) { c = c.toLowerCase(); p = p.toLowerCase(); }
  if (!p.endsWith(sep)) p += sep; return c.startsWith(p);
}
const depthBelow = (child, parent) => path.relative(path.resolve(parent), path.resolve(child)).split(sep).filter(Boolean).length;

// Folders that are never deleted themselves, and that nothing is deleted from unless a rule names an exact sub-folder.
export function protectedPaths(env) {
  const sd = (env.SystemDrive || 'C:') + sep;
  return [sd, env.SystemRoot, env.windir, env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432, env.ProgramData, env.USERPROFILE, env.APPDATA, env.LOCALAPPDATA,
    env.CommonProgramFiles, env['CommonProgramFiles(x86)'], env.PUBLIC, env.ALLUSERSPROFILE, env.TEMP, env.TMP,
    env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, '..', 'LocalLow'), env.APPDATA && path.join(env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    env.ProgramData && path.join(env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'), env.USERPROFILE && path.join(env.USERPROFILE, 'Desktop'),
    env.USERPROFILE && path.join(env.USERPROFILE, 'Documents'), env.USERPROFILE && path.join(env.USERPROFILE, 'Downloads')].filter(Boolean).map((p) => path.resolve(p));
}

// Is `p` safe to send to the Recycle Bin? It must sit `minDepth..maxDepth` levels inside `base`, no folder from `base`
// down to `p` may be a symlink or junction (Node reports junctions as symbolic links), the real path must equal the
// path, and it must not be (or contain) a protected folder, the Windows folder, or another installed program.
export function checkPath(p, { base, minDepth = 1, maxDepth = 8, env = {}, keep = [], fsx = fs, ci = IS_WIN } = {}) {
  if (typeof p !== 'string' || !path.isAbsolute(p) || !base || !path.isAbsolute(base)) return { ok: false, code: 'bad_path' };
  if (path.resolve(p) !== p.replace(/[\\/]+$/, '') || p.includes('\0')) return { ok: false, code: 'bad_path' };
  if (samePath(p, base, ci)) return { ok: false, code: 'bad_depth' };
  if (!isInside(p, base, ci)) return { ok: false, code: 'outside_root' };
  const d = depthBelow(p, base); if (d < minDepth || d > maxDepth) return { ok: false, code: 'bad_depth' };
  const prot = protectedPaths(env);
  for (const q of prot) { if (samePath(p, q, ci) || isInside(q, p, ci)) return { ok: false, code: 'protected' }; }
  for (const w of [env.SystemRoot, env.windir].filter(Boolean)) if (isInside(p, w, ci)) return { ok: false, code: 'protected' };
  if (/[\\/]WindowsApps([\\/]|$)/i.test(p)) return { ok: false, code: 'protected' };
  for (const k of keep.filter((x) => x && path.isAbsolute(x) && depthBelow(x, path.parse(path.resolve(x)).root) >= 1 && !prot.some((q) => samePath(x, q, ci)))) if ((samePath(p, k, ci) || isInside(k, p, ci) || isInside(p, k, ci))) return { ok: false, code: 'in_use_by_other_app' };
  // walk base -> p, refusing any link on the way (a junction could point a "cache" folder at C:\Windows)
  const parts = path.relative(path.resolve(base), path.resolve(p)).split(sep).filter(Boolean);
  let cur = path.resolve(base);
  for (let i = -1; i < parts.length; i++) {
    if (i >= 0) cur = path.join(cur, parts[i]);
    let st; try { st = fsx.lstatSync(cur); } catch (e) { return { ok: false, code: e.code === 'ENOENT' ? 'missing' : 'unreadable' }; }
    if (st.isSymbolicLink()) return { ok: false, code: 'link' };
  }
  let real; try { real = fsx.realpathSync.native ? fsx.realpathSync.native(p) : fsx.realpathSync(p); } catch { return { ok: false, code: 'unreadable' }; }
  if (!samePath(real, p, ci)) return { ok: false, code: 'link' };
  return { ok: true };
}

// Size of a folder or file without following links. Unreadable parts are counted in `denied`, not guessed.
export async function measure(p, { fsp = fs.promises, limit = 2e6, deadline = Date.now() + 60000 } = {}) {
  const r = { bytes: 0, files: 0, dirs: 0, links: 0, denied: 0, truncated: false, exists: true };
  let st; try { st = await fsp.lstat(p); } catch (e) { if (e.code === 'ENOENT') return { ...r, exists: false }; r.denied++; return r; }
  if (st.isSymbolicLink()) { r.links++; return r; }
  if (!st.isDirectory()) { r.bytes = st.size; r.files = 1; return r; }
  const stack = [p];
  while (stack.length) {
    if (r.files + r.dirs > limit || Date.now() > deadline) { r.truncated = true; break; }
    const d = stack.pop(); r.dirs++;
    let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { r.denied++; continue; }
    for (const e of ents) {
      const q = path.join(d, e.name);
      if (e.isSymbolicLink()) { r.links++; continue; }
      if (e.isDirectory()) { stack.push(q); continue; }
      try { const s = await fsp.lstat(q); if (s.isSymbolicLink()) { r.links++; continue; } r.bytes += s.size; r.files++; } catch { r.denied++; }
    }
  }
  return r;
}

// ---------------------------------------------------------------- leftovers after an uninstall
const GENERIC = new Set(['microsoft', 'windows', 'packages', 'temp', 'tmp', 'programs', 'common files', 'cache', 'crashdumps', 'nvidia corporation', 'nvidia', 'intel', 'amd', 'google', 'apple', 'apple computer', 'adobe', 'oracle', 'java', 'mozilla', 'valve', 'steam', 'epic games', 'ubisoft', 'electronic arts', 'package cache', 'installer', 'downloaded installations', 'squirrel temp', 'd3dscache', 'nvidia corporation', 'start menu', 'startup', 'accessories', 'administrative tools', 'system tools', 'windows powershell', 'maintenance']);
function nameKeys(app) {
  const pub = normPublisher(app.publisher), keys = new Set();
  // "Mozilla Firefox (x64 tr)": try the name with and without the bracketed part
  for (const n of new Set([normName(app.name), normName(String(app.name || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' '))])) {
    if (n.length >= 3) keys.add(n);
    if (pub && n.startsWith(pub + ' ') && n.length - pub.length - 1 >= 3) keys.add(n.slice(pub.length + 1));   // "Mozilla Firefox" -> "firefox"
    const firstTwo = n.split(' ').slice(0, 2).join(' '); if (firstTwo.length >= 5 && firstTwo !== n && !GENERIC.has(firstTwo) && firstTwo !== pub) keys.add(firstTwo);
  }
  return [...keys].filter((k) => !GENERIC.has(k));
}
export function nameMatches(folder, app) {
  const f = normName(folder); if (f.length < 3 || GENERIC.has(f)) return false;
  return nameKeys(app).includes(f) || nameKeys(app).some((k) => f === k.replace(/ /g, ''));
}
function listDir(fsx, d) { try { return fsx.readdirSync(d, { withFileTypes: true }); } catch { return []; } }

// Candidate leftovers of a program that is gone. Offered to the user; nothing is removed here.
export function findLeftovers(app, { env, others = [], fsx = fs, ci = IS_WIN } = {}) {
  const out = [], add = (p, kind, base, reason, preselect, minDepth = 1, maxDepth = 2) => {
    if (out.some((o) => samePath(o.path, p, ci))) return;
    const c = checkPath(p, { base, minDepth, maxDepth, env, keep: others, fsx, ci });
    if (c.ok) out.push({ id: shortId(p.toLowerCase()), path: p, kind, base, minDepth, maxDepth, reason, preselect });
  };
  const bases = {
    appData: [env.APPDATA, env.LOCALAPPDATA, env.LOCALAPPDATA && path.resolve(env.LOCALAPPDATA, '..', 'LocalLow'), env.ProgramData].filter(Boolean),
    programs: [env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432].filter(Boolean),
    startMenu: [env.APPDATA && path.join(env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs'), env.ProgramData && path.join(env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs')].filter(Boolean),
  };
  // 1) its own install folder, if the uninstaller left it behind
  const loc = str(app.installLocation).replace(/^"|"$/g, '').replace(/[\\/]+$/, '');
  if (loc && path.isAbsolute(loc) && fsx.existsSync(loc)) {
    const pb = bases.programs.find((b) => isInside(loc, b, ci));
    if (pb) add(loc, 'installDir', pb, 'install-folder', true, 1, 3);
    else { const root = path.parse(loc).root; if (depthBelow(loc, root) >= 2 || nameMatches(path.basename(loc), app)) add(loc, 'installDir', root, 'install-folder', true, 1, 6); }
  }
  // 2) Program Files / AppData folders named after the program (or Publisher\Program)
  const pub = normPublisher(app.publisher);
  for (const [kind, list] of [['installDir', bases.programs], ['appData', bases.appData]]) for (const b of list) {
    for (const e of listDir(fsx, b)) {
      if (!e.isDirectory()) continue;
      const p1 = path.join(b, e.name);
      if (nameMatches(e.name, app)) { add(p1, kind, b, 'name', true); continue; }
      const f = normPublisher(e.name);
      if (pub && f && (f === pub || f.replace(/ /g, '') === pub.replace(/ /g, ''))) for (const c of listDir(fsx, p1)) if (c.isDirectory() && nameMatches(c.name, app)) add(path.join(p1, c.name), kind, b, 'publisher-name', true);
    }
  }
  // 3) Start menu shortcuts and folders
  for (const b of bases.startMenu) for (const e of listDir(fsx, b)) {
    const p1 = path.join(b, e.name);
    if (e.isFile() && /\.(lnk|url)$/i.test(e.name) && nameMatches(e.name.replace(/\.(lnk|url)$/i, ''), app)) add(p1, 'startMenu', b, 'shortcut', true);
    if (e.isDirectory() && (nameMatches(e.name, app) || (pub && normPublisher(e.name) === pub))) {
      const kids = listDir(fsx, p1);   // a Start-menu folder is offered only if it holds nothing but shortcuts
      if (kids.every((k) => k.isFile() && /\.(lnk|url|ini)$/i.test(k.name))) add(p1, 'startMenu', b, 'shortcut-folder', nameMatches(e.name, app));
    }
  }
  return out;
}

// ---------------------------------------------------------------- junk extras (catalogue of exact places)
export const LAUNCHERS = { steam: ['steam.exe'], epic: ['EpicGamesLauncher.exe'], battlenet: ['Battle.net.exe', 'Agent.exe'], ea: ['EADesktop.exe', 'EALauncher.exe'] };

// Minimal Valve KeyValues (VDF/ACF) reader: "key" "value" and "key" { ... }
export function parseVdf(text) {
  const root = {}, stack = [root]; const re = /"((?:[^"\\]|\\.)*)"|([{}])/g; let m, key = null;
  while ((m = re.exec(String(text || '')))) {
    if (m[2] === '{') { const o = {}; if (key != null) stack[stack.length - 1][key] = o; stack.push(o); key = null; continue; }
    if (m[2] === '}') { if (stack.length > 1) stack.pop(); key = null; continue; }
    const s = m[1].replace(/\\\\/g, '\\').replace(/\\"/g, '"');
    if (key == null) key = s; else { stack[stack.length - 1][key] = s; key = null; }
  }
  return root;
}
export function steamLibraries(steamPath, fsx = fs) {
  const libs = []; const addL = (p) => { if (p && !libs.some((x) => samePath(x, p))) libs.push(path.resolve(p)); };
  if (!steamPath) return libs; addL(steamPath);
  for (const f of [path.join(steamPath, 'steamapps', 'libraryfolders.vdf'), path.join(steamPath, 'config', 'libraryfolders.vdf')]) {
    let t; try { t = fsx.readFileSync(f, 'utf8'); } catch { continue; }
    const v = parseVdf(t); const lf = v.libraryfolders || v.LibraryFolders || {};
    for (const [k, val] of Object.entries(lf)) { if (!/^\d+$/.test(k)) continue; addL(typeof val === 'string' ? val : val && val.path); }
  }
  return libs;
}

// Exact cache folders, each offered on its own. `base` is the exact parent; nothing above it can be touched.
export function junkCatalogue(env, { steamPath = null, fsx = fs } = {}) {
  const items = [], sd = (env.SystemDrive || 'C:') + path.sep, L = env.LOCALAPPDATA, PD = env.ProgramData;
  const push = (o) => items.push({ id: shortId(o.cat + '|' + (o.path || o.task)), preselect: false, requiresClosed: [], ...o });
  push({ cat: 'dism', action: 'admin', task: 'dism', path: null });
  push({ cat: 'windowsOld', action: 'admin', task: 'windows-old', paths: [path.join(sd, 'Windows.old'), path.join(sd, '$Windows.~BT'), path.join(sd, '$Windows.~WS')], path: path.join(sd, 'Windows.old') });
  if (env.SystemRoot) push({ cat: 'deliveryOptimization', action: 'admin', task: 'do-cache', path: path.join(env.SystemRoot, 'ServiceProfiles', 'NetworkService', 'AppData', 'Local', 'Microsoft', 'Windows', 'DeliveryOptimization', 'Cache') });
  for (const p of [L && path.join(L, 'Package Cache'), PD && path.join(PD, 'Package Cache')].filter(Boolean)) push({ cat: 'packageCache', action: 'info', path: p });
  for (const lib of steamLibraries(steamPath, fsx)) {
    const sc = path.join(lib, 'steamapps', 'shadercache');
    for (const e of listDir(fsx, sc)) {
      if (!e.isDirectory() || !/^\d+$/.test(e.name)) continue;
      let game = null; try { game = parseVdf(fsx.readFileSync(path.join(lib, 'steamapps', `appmanifest_${e.name}.acf`), 'utf8')).AppState?.name || null; } catch {}
      push({ cat: 'steamShader', action: 'recycle', path: path.join(sc, e.name), base: sc, appid: e.name, game, requiresClosed: LAUNCHERS.steam, preselect: false });
    }
  }
  if (L) { const s = path.join(L, 'EpicGamesLauncher', 'Saved'); for (const e of listDir(fsx, s)) if (e.isDirectory() && /^webcache(_\d+)?$/i.test(e.name)) push({ cat: 'epicCache', action: 'recycle', path: path.join(s, e.name), base: s, requiresClosed: LAUNCHERS.epic, preselect: true }); }
  if (PD) { const b = path.join(PD, 'Blizzard Entertainment', 'Battle.net'); if (fsx.existsSync(path.join(b, 'Cache'))) push({ cat: 'battlenetCache', action: 'recycle', path: path.join(b, 'Cache'), base: b, requiresClosed: LAUNCHERS.battlenet, preselect: true }); }
  if (L) for (const d of ['EADesktop', 'EALaunchHelper']) { const b = path.join(L, d); if (fsx.existsSync(path.join(b, 'cache'))) push({ cat: 'eaCache', action: 'recycle', path: path.join(b, 'cache'), base: b, requiresClosed: LAUNCHERS.ea, preselect: true }); }
  const nv = path.join(sd, 'NVIDIA'); for (const e of listDir(fsx, nv)) if (e.isDirectory()) push({ cat: 'nvidiaInstaller', action: 'recycle', path: path.join(nv, e.name), base: nv, preselect: true });
  if (PD) { const dl = path.join(PD, 'NVIDIA Corporation', 'Downloader'); for (const e of listDir(fsx, dl)) if (e.isDirectory()) push({ cat: 'nvidiaDownloader', action: 'recycle', path: path.join(dl, e.name), base: dl, preselect: false }); }
  return items;
}

// "Image Name","PID",... (tasklist /fo csv /nh) -> lower-case names
export function parseTasklist(text) {
  const s = new Set(); for (const line of String(text || '').split(/\r?\n/)) { const m = /^"([^"]+)"/.exec(line.trim()); if (m) s.add(m[1].toLowerCase()); } return s;
}

// ---------------------------------------------------------------- DISM component store report
// Read by position, so it works in any Windows language: the five sizes come in a fixed order.
const toBytes = (n, u) => { const v = parseFloat(String(n).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); const k = { b: 0, kb: 1, mb: 2, gb: 3, tb: 4 }[String(u).toLowerCase()]; return Number.isFinite(v) && k != null ? Math.round(v * 1024 ** k) : null; };
export function parseDismAnalyze(text) {
  const sizes = [], lines = String(text || '').split(/\r?\n/).filter((l) => /\s:\s/.test(l));
  for (const l of lines) { const m = /:\s*([\d.,\s]+?)\s*(TB|GB|MB|KB|B)\s*$/i.exec(l); if (m) sizes.push(toBytes(m[1], m[2])); }
  if (sizes.length < 2) return null;
  const last = lines[lines.length - 1] || '', intLine = [...lines].reverse().find((l) => /:\s*\d+\s*$/.test(l));
  return { explorerSize: sizes[0], actualSize: sizes[1], sharedWithWindows: sizes[2] ?? null, backups: sizes[3] ?? null, cache: sizes[4] ?? null,
    reclaimablePackages: intLine ? parseInt(/:\s*(\d+)\s*$/.exec(intLine)[1], 10) : null,
    recommended: /:\s*(yes|evet|ja|oui|s[ií]|sim|да)\s*$/i.test(last) ? true : /:\s*(no|hay[ıi]r|nein|non|нет|n[aã]o)\s*$/i.test(last) ? false : null };
}

// ---------------------------------------------------------------- power plans
export const POWER = { balanced: '381b4222-f694-41f0-9685-ff5bb260df2e', high: '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c', ultimate: 'e9a42b02-d5df-448d-aa00-03f14749eb61', saver: 'a1841308-3541-4fab-bc81-f71556f20b4a' };
// Our own fixed GUID for the copy of "Ultimate Performance", so creating it twice never makes a second plan.
export const ATG_ULTIMATE = '0a7c0606-a7c0-4a7c-a7c0-a7c06a7c0606';
// and for "High performance" on PCs where Windows hides it (Modern Standby laptops)
export const ATG_HIGH = '0a7c0606-a7c0-4a7c-a7c0-a7c06a7c0607';
export function parsePowerList(text) {
  const out = []; for (const l of String(text || '').split(/\r?\n/)) {
    const m = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\s*\(([^)]*)\)\s*(\*)?/i.exec(l); if (!m) continue;
    const guid = m[1].toLowerCase(); out.push({ guid, name: m[2].trim(), active: !!m[3], known: Object.keys(POWER).find((k) => POWER[k] === guid) || (guid === ATG_ULTIMATE ? 'ultimate' : guid === ATG_HIGH ? 'high' : null) });
  }
  return out;
}

// ---------------------------------------------------------------- speed-up / game boost
// Each item: exact registry values (allow-listed again inside tools/pccare-set.ps1 and pccare-admin.ps1),
// the "boost" value and the Windows default. Nothing here touches Defender, UAC, updates, SmartScreen or the firewall.
const GB = 'Software\\Microsoft\\GameBar', DVR = 'Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR', GCS = 'System\\GameConfigStore';
export const BOOST_ITEMS = [
  { id: 'power', kind: 'power', inGamerSet: true },
  { id: 'gameMode', kind: 'reg', inGamerSet: true, values: [{ hive: 'HKCU', path: GB, name: 'AutoGameModeEnabled', type: 'DWord', on: 1, def: 1 }] },
  { id: 'gameDvr', kind: 'reg', inGamerSet: true, onMeansOff: true, values: [
    { hive: 'HKCU', path: GCS, name: 'GameDVR_Enabled', type: 'DWord', on: 0, def: 1 },
    { hive: 'HKCU', path: DVR, name: 'AppCaptureEnabled', type: 'DWord', on: 0, def: 1 },
    { hive: 'HKCU', path: DVR, name: 'HistoricalCaptureEnabled', type: 'DWord', on: 0, def: 0 }] },
  { id: 'animations', kind: 'reg', inGamerSet: true, applyAnimation: true, values: [
    { hive: 'HKCU', path: 'Control Panel\\Desktop\\WindowMetrics', name: 'MinAnimate', type: 'String', on: '0', def: '1' },
    { hive: 'HKCU', path: 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced', name: 'TaskbarAnimations', type: 'DWord', on: 0, def: 1 },
    { hive: 'HKCU', path: 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects', name: 'VisualFXSetting', type: 'DWord', on: 3, def: 0 }] },
  { id: 'backgroundApps', kind: 'reg', inGamerSet: true, values: [
    { hive: 'HKCU', path: 'Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications', name: 'GlobalUserDisabled', type: 'DWord', on: 1, def: 0 },
    { hive: 'HKCU', path: 'Software\\Microsoft\\Windows\\CurrentVersion\\Search', name: 'BackgroundAppGlobalToggle', type: 'DWord', on: 0, def: 1 }] },
  { id: 'hags', kind: 'reg', admin: true, reboot: true, inGamerSet: false, values: [{ hive: 'HKLM', path: 'SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers', name: 'HwSchMode', type: 'DWord', on: 2, def: 1 }] },
  { id: 'fastStartup', kind: 'info', values: [{ hive: 'HKLM', path: 'SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power', name: 'HiberbootEnabled', type: 'DWord', def: 1 }] },
];
export const readSpec = () => BOOST_ITEMS.flatMap((i) => (i.values || []).map((v) => ({ hive: v.hive, path: v.path, name: v.name })));
const vkey = (v) => `${v.hive}\\${v.path}\\${v.name}`.toLowerCase();

// Current state of every item from one registry read (tools/pccare-query.ps1 -Action boost)
export function boostState(read, saved = {}) {
  const map = new Map(); (read && read.values || []).forEach((r) => map.set(vkey(r), r));
  const build = num(read && read.build) || 0, plans = parsePowerList(read && read.power);
  return BOOST_ITEMS.map((it) => {
    const vals = (it.values || []).map((v) => { const r = map.get(vkey(v)) || { exists: false }; const cur = r.exists ? r.value : v.def; return { name: v.name, exists: !!r.exists, value: r.exists ? r.value : null, effective: cur, boosted: v.on === undefined ? null : String(cur) === String(v.on) }; });
    const o = { id: it.id, kind: it.kind, admin: !!it.admin, reboot: !!it.reboot, inGamerSet: !!it.inGamerSet, saved: !!saved[it.id], values: vals };
    if (it.kind === 'power') { const a = plans.find((p) => p.active); o.plans = plans; o.active = a ? a.guid : null; o.on = !!a && ['high', 'ultimate'].includes(a.known); }
    else if (it.kind === 'info') { o.on = vals[0] ? String(vals[0].effective) === '1' : null; }
    else o.on = vals.every((v) => v.boosted);
    if (it.id === 'hags') { o.supported = vals[0].exists || build >= 19041; o.on = vals[0].exists ? String(vals[0].value) === '2' : false; }
    if (it.id === 'backgroundApps') o.note = build >= 22000 ? 'win11-ignored' : null;
    return o;
  });
}

// Plan the registry writes for turning one item on/off. On: remember the values first (only the first time, so
// applying twice keeps the real original). Off: put back what was remembered, or the Windows default.
export function planToggle(itemId, on, read, saved = {}) {
  const it = BOOST_ITEMS.find((x) => x.id === itemId);
  if (!it || it.kind === 'info') return { ok: false, code: 'unknown_item' };
  const map = new Map(); (read && read.values || []).forEach((r) => map.set(vkey(r), r));
  const plans = parsePowerList(read && read.power), active = (plans.find((p) => p.active) || {}).guid || null;
  const next = { ...saved };
  if (it.kind === 'power') {
    if (on) {
      const target = on === 'ultimate' ? 'ultimate' : /^[0-9a-f-]{36}$/i.test(String(on)) ? String(on).toLowerCase() : 'high';
      if (/^[0-9a-f-]{36}$/.test(target) && !plans.some((p) => p.guid === target)) return { ok: false, code: 'unknown_plan' };
      if (!next.power) next.power = { active };
      if (target === 'ultimate') { const have = plans.find((p) => p.guid === ATG_ULTIMATE); return { ok: true, saved: next, power: { duplicate: have ? null : { from: POWER.ultimate, to: ATG_ULTIMATE }, setactive: ATG_ULTIMATE } }; }
      if (target === 'high') {
        if (plans.some((p) => p.guid === POWER.high)) return { ok: true, saved: next, power: { setactive: POWER.high } };
        const have = plans.some((p) => p.guid === ATG_HIGH); return { ok: true, saved: next, power: { duplicate: have ? null : { from: POWER.high, to: ATG_HIGH }, setactive: ATG_HIGH } };
      }
      return { ok: true, saved: next, power: { setactive: target } };
    }
    const back = saved.power && saved.power.active && plans.some((p) => p.guid === saved.power.active) ? saved.power.active : POWER.balanced;
    delete next.power; return { ok: true, saved: next, power: { setactive: back } };
  }
  const writes = [];
  if (on) {
    if (!next[it.id]) next[it.id] = { values: it.values.map((v) => { const r = map.get(vkey(v)) || { exists: false }; return { hive: v.hive, path: v.path, name: v.name, type: v.type, existed: !!r.exists, value: r.exists ? r.value : null }; }) };
    for (const v of it.values) writes.push({ hive: v.hive, path: v.path, name: v.name, type: v.type, value: v.on });
  } else {
    const s = saved[it.id];
    if (s) for (const v of s.values) writes.push(v.existed ? { hive: v.hive, path: v.path, name: v.name, type: v.type, value: v.value } : { hive: v.hive, path: v.path, name: v.name, remove: true });
    else for (const v of it.values) writes.push({ hive: v.hive, path: v.path, name: v.name, type: v.type, value: v.def });
    delete next[it.id];
  }
  return { ok: true, saved: next, writes, admin: !!it.admin, reboot: !!it.reboot, applyAnimation: !!it.applyAnimation };
}
// The allow-list the scripts enforce, as text, so a test can prove both sides agree.
export const allowList = () => BOOST_ITEMS.flatMap((i) => (i.values || []).filter((v) => v.on !== undefined).map((v) => `${v.hive}\\${v.path}|${v.name}`));

export function loadSaved(file) { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return j && typeof j.saved === 'object' && j.saved ? j.saved : {}; } catch { return {}; } }
export function storeSaved(file, saved) { atomicWrite(file, JSON.stringify({ version: 1, saved }, null, 1)); }

// ---------------------------------------------------------------- health quick-check
const HEALTH_NUM = { 0: 'Healthy', 1: 'Warning', 2: 'Unhealthy', 5: 'Unknown' }, MEDIA = { 0: 'Unspecified', 3: 'HDD', 4: 'SSD', 5: 'SCM' };
export function freeLevel(free, size) {
  if (!(size > 0) || !(free >= 0)) return 'unknown';
  const pct = free / size * 100;
  if (pct < 5 || free < 5 * 2 ** 30) return 'critical';
  if (pct < 10 || free < 20 * 2 ** 30) return 'low';
  return 'ok';
}
export function parseHealth(raw) {
  const r = raw || {}, arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  const disks = arr(r.disks).map((d) => {
    const h = typeof d.HealthStatus === 'number' ? HEALTH_NUM[d.HealthStatus] || 'Unknown' : str(d.HealthStatus) || 'Unknown';
    const m = typeof d.MediaType === 'number' ? MEDIA[d.MediaType] || 'Unspecified' : str(d.MediaType) || 'Unspecified';
    return { name: str(d.FriendlyName), media: m, bus: str(d.BusType), health: h, status: str(d.OperationalStatus), sizeBytes: num(d.Size),
      temperatureC: num(d.Temperature) || null, wearPct: num(d.Wear), readErrors: num(d.ReadErrorsUncorrected), level: /^healthy$/i.test(h) ? 'ok' : /^warning$/i.test(h) ? 'warn' : /^unhealthy$/i.test(h) ? 'bad' : 'unknown' };
  });
  const volumes = arr(r.volumes).map((v) => ({ drive: str(v.DeviceID), label: str(v.VolumeName), sizeBytes: num(v.Size), freeBytes: num(v.FreeSpace), level: freeLevel(num(v.FreeSpace), num(v.Size)) }));
  const totalKB = num(r.mem && r.mem.TotalVisibleMemorySize), freeKB = num(r.mem && r.mem.FreePhysicalMemory);
  const memory = { totalBytes: totalKB ? totalKB * 1024 : null, freeBytes: freeKB != null ? freeKB * 1024 : null, usedPct: totalKB && freeKB != null ? Math.round((1 - freeKB / totalKB) * 100) : null,
    top: arr(r.top).map((p) => ({ name: str(p.Name), count: num(p.Count) || 1, bytes: num(p.Bytes) })).filter((p) => p.name).sort((a, b) => b.bytes - a.bytes).slice(0, 10) };
  const pr = r.pending || {}, reasons = ['cbs', 'wu', 'rename', 'computerName'].filter((k) => pr[k] === true);
  const pending = { required: reasons.some((k) => k !== 'rename'), reasons };   // a pending file rename alone is common and not a must-restart
  const lu = r.lastUpdate && !Number.isNaN(Date.parse(r.lastUpdate)) ? new Date(r.lastUpdate).toISOString() : null;
  const days = lu ? Math.floor((Date.now() - Date.parse(lu)) / 864e5) : null;
  const warnings = [];
  for (const d of disks) if (d.level === 'warn' || d.level === 'bad') warnings.push({ code: 'disk_health', target: d.name, level: d.level });
  for (const v of volumes) if (v.level === 'low' || v.level === 'critical') warnings.push({ code: 'low_space', target: v.drive, level: v.level });
  if (memory.usedPct != null && memory.usedPct >= 90) warnings.push({ code: 'ram_high', level: 'warn' });
  if (pending.required) warnings.push({ code: 'reboot_pending', level: 'info' });
  if (days != null && days > 45) warnings.push({ code: 'updates_old', level: 'warn', days });
  return { disks, volumes, memory, pending, lastUpdate: lu, lastUpdateSource: str(r.lastUpdateSource) || null, daysSinceUpdate: days, warnings };
}
