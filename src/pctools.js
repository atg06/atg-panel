// PC tools: cleanup, storage, organize, duplicates, startup apps, game sizes.
// Safety rules for everything that changes the disk:
//  - only exact, whitelisted roots are cleaned; a root that is itself a link/junction is refused
//  - links and junctions inside a root are never followed and never deleted through
//  - every path is checked to still be inside the real (resolved) root right before it is touched
//  - locked / denied files are skipped silently
//  - cleanup is a dry run unless the caller confirms; freed bytes = sum before - sum after
//  - user files only ever go to the Recycle Bin (never a permanent delete), and only paths that a
//    scan in this session showed to the user can be sent there
//  - the organizer writes its journal before it moves anything, and undo is idempotent
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';

const IS_WIN = process.platform === 'win32';
const PS_TIMEOUT = 30000;
export const runPs = (script, timeout = PS_TIMEOUT) => new Promise((resolve) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], { timeout, windowsHide: true, maxBuffer: 16 * 1024 * 1024 }, (err, out) => resolve(err ? null : String(out || ''))));
const b64 = (s) => Buffer.from(String(s), 'utf8').toString('base64');   // values reach PowerShell only as base64, never spliced in as text
const psStr = (s) => `([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64(s)}')))`;

// ---------- path helpers ----------
const P = (platform) => (platform === 'win32' ? path.win32 : path.posix);
// true when p is root itself or below it (both must already be resolved)
export function isInside(root, p, platform = process.platform) {
  const pp = P(platform), r = pp.relative(root, p);
  return r === '' || (!r.startsWith('..') && !pp.isAbsolute(r));
}
// A root we may clean: it exists, is a real directory (not a link or junction), and is not a drive root, the home folder
// or the Windows folder itself (protects against a broken TEMP=C:\ setting). Returns the resolved path or a reason.
export function checkRoot(root, { home = os.homedir(), env = process.env, platform = process.platform } = {}) {
  if (!root || typeof root !== 'string') return { ok: false, why: 'missing' };
  const pp = P(platform); if (!pp.isAbsolute(root)) return { ok: false, why: 'not-absolute' };
  let st; try { st = fs.lstatSync(root); } catch { return { ok: false, why: 'missing' }; }
  if (st.isSymbolicLink()) return { ok: false, why: 'link' };
  if (!st.isDirectory()) return { ok: false, why: 'not-dir' };
  let real; try { real = fs.realpathSync(root); } catch { return { ok: false, why: 'missing' }; }
  const norm = (x) => (platform === 'win32' ? pp.resolve(x).toLowerCase() : pp.resolve(x)).replace(/[\\/]+$/, '');
  const bad = [home, env.SystemRoot || env.windir, env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramData, env.USERPROFILE].filter(Boolean).map(norm);
  if (pp.parse(real).root === real || pp.parse(root).root === root) return { ok: false, why: 'drive-root' };
  if (bad.includes(norm(real)) || bad.includes(norm(root))) return { ok: false, why: 'protected' };
  return { ok: true, real };
}

// Walk a resolved root without following links. onFile(fullPath, stat, relDepth) for regular files.
// Directories whose real path leaves the root are skipped (defence in depth on top of the link check).
async function walk(realRoot, { onFile, onDir, platform = process.platform, deadline = Infinity, maxDepth = Infinity, stop = () => false } = {}) {
  const stack = [{ dir: realRoot, depth: 0 }]; let partial = false;
  while (stack.length) {
    if (Date.now() > deadline || stop()) { partial = true; break; }
    const { dir, depth } = stack.pop();
    let ents; try { ents = await fsp.readdir(dir, { withFileTypes: true }); } catch { continue; }
    if (onDir) onDir(dir, depth);
    const files = [];
    for (const e of ents) {
      const full = path.join(dir, e.name);
      if (e.isSymbolicLink()) continue;                  // links and junctions: never followed
      if (e.isDirectory()) {
        if (depth + 1 > maxDepth) continue;
        let st; try { st = await fsp.lstat(full); } catch { continue; }
        if (st.isSymbolicLink() || !st.isDirectory()) continue;
        let real; try { real = await fsp.realpath(full); } catch { continue; }
        if (!isInside(realRoot, real, platform)) continue;
        stack.push({ dir: full, depth: depth + 1 });
      } else if (e.isFile()) files.push(full);
    }
    // stat files in small parallel batches (one readdir can hold 100k entries)
    for (let i = 0; i < files.length; i += 64) {
      const sts = await Promise.all(files.slice(i, i + 64).map((f) => fsp.lstat(f).then((s) => [f, s], () => null)));
      for (const x of sts) if (x && x[1].isFile()) onFile(x[0], x[1], depth);
    }
  }
  return { partial };
}

// ---------- 1. Cleanup ----------
const BROWSERS = [['edge', ['Microsoft', 'Edge', 'User Data']], ['chrome', ['Google', 'Chrome', 'User Data']], ['brave', ['BraveSoftware', 'Brave-Browser', 'User Data']]];
const CHROMIUM_CACHE_DIRS = ['Cache', 'Code Cache', 'GPUCache'];   // only these; never Cookies, Login Data, History, ...
const PROFILE_RE = /^(Default|Profile \d+|Guest Profile)$/;
export function browserCacheRoots(local) {
  const out = []; if (!local) return out;
  for (const [, parts] of BROWSERS) {
    const ud = path.join(local, ...parts); let ents = []; try { ents = fs.readdirSync(ud, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) if (e.isDirectory() && PROFILE_RE.test(e.name)) for (const c of CHROMIUM_CACHE_DIRS) out.push(path.join(ud, e.name, c));
  }
  const ff = path.join(local, 'Mozilla', 'Firefox', 'Profiles'); let fe = []; try { fe = fs.readdirSync(ff, { withFileTypes: true }); } catch {}
  for (const e of fe) if (e.isDirectory()) out.push(path.join(ff, e.name, 'cache2'));
  return out;
}
export function cleanupCategories(env = process.env) {
  const L = env.LOCALAPPDATA, W = env.SystemRoot || env.windir, PD = env.ProgramData, U = env.USERPROFILE, T = env.TEMP || env.TMP;
  const j = (...a) => (a.every(Boolean) ? path.join(...a) : null);
  return [
    { id: 'temp', roots: [T], minAgeH: 24 },
    { id: 'wintemp', roots: [j(W, 'Temp')], minAgeH: 24, admin: true },
    { id: 'dx', roots: [j(L, 'D3DSCache')] },
    { id: 'nvidia', roots: [j(L, 'NVIDIA', 'DXCache'), j(L, 'NVIDIA', 'GLCache'), j(PD, 'NVIDIA Corporation', 'NV_Cache')] },
    { id: 'amd', roots: [j(L, 'AMD', 'DxCache'), j(L, 'AMD', 'DxcCache'), j(L, 'AMD', 'VkCache'), j(L, 'AMD', 'GLCache')] },
    { id: 'intel', roots: [j(L, 'Intel', 'ShaderCache'), j(U, 'AppData', 'LocalLow', 'Intel', 'ShaderCache')] },
    { id: 'browser', roots: browserCacheRoots(L) },
    { id: 'thumbs', roots: [j(L, 'Microsoft', 'Windows', 'Explorer')], fileRe: /^(thumbcache|iconcache)_[\w-]+\.db$/i, maxDepth: 0 },
    { id: 'dumps', roots: [j(L, 'CrashDumps'), j(W, 'Minidump'), j(PD, 'Microsoft', 'Windows', 'WER', 'ReportArchive'), j(PD, 'Microsoft', 'Windows', 'WER', 'ReportQueue')] },
    { id: 'wu', roots: [j(W, 'SoftwareDistribution', 'Download')], admin: true },
    { id: 'recycle', special: 'recycle' },
  ].map((c) => ({ ...c, roots: (c.roots || []).filter(Boolean) }));
}
const RB_SIZE_PS = "$ErrorActionPreference='SilentlyContinue';$s=0;$n=0;(New-Object -ComObject Shell.Application).NameSpace(10).Items()|ForEach-Object{$s+=[int64]$_.Size;$n++};\"$s $n\"";
const RB_EMPTY_PS = "$ErrorActionPreference='SilentlyContinue';Clear-RecycleBin -Force -ErrorAction SilentlyContinue;'OK'";
export function createCleanup({ env = process.env, home = os.homedir(), platform = process.platform, ps = IS_WIN ? runPs : null, now = () => Date.now() } = {}) {
  const cats = () => cleanupCategories(env);
  const fileOk = (c, f, st) => (!c.fileRe || c.fileRe.test(path.basename(f))) && (!c.minAgeH || now() - st.mtimeMs >= c.minAgeH * 3600e3);
  async function scanOne(c) {
    if (c.special === 'recycle') {
      if (!ps) return { id: c.id, bytes: 0, files: 0, found: 0, unsupported: true };
      const m = /^(\d+) (\d+)/.exec(String((await ps(RB_SIZE_PS)) || '').trim());
      return { id: c.id, bytes: m ? +m[1] : 0, files: m ? +m[2] : 0, found: m ? 1 : 0 };
    }
    let bytes = 0, files = 0, found = 0; const skipped = [];
    for (const r of c.roots) {
      const ck = checkRoot(r, { home, env, platform }); if (!ck.ok) { if (ck.why !== 'missing') skipped.push({ root: r, why: ck.why }); continue; }
      found++;
      await walk(ck.real, { platform, maxDepth: c.maxDepth ?? Infinity, onFile: (f, st) => { if (fileOk(c, f, st)) { bytes += st.size; files++; } } });
    }
    return { id: c.id, bytes, files, found, skipped, admin: !!c.admin };
  }
  async function deleteOne(c) {
    if (c.special === 'recycle') { if (ps) await ps(RB_EMPTY_PS); return; }
    for (const r of c.roots) {
      const ck = checkRoot(r, { home, env, platform }); if (!ck.ok) continue;
      const real = ck.real, list = [], dirs = [];
      await walk(real, { platform, maxDepth: c.maxDepth ?? Infinity, onFile: (f, st) => { if (fileOk(c, f, st)) list.push(f); }, onDir: (d) => { if (d !== real) dirs.push(d); } });
      for (const f of list) {
        try {
          const st = fs.lstatSync(f); if (!st.isFile()) continue;                       // swapped for a link since the walk: leave it
          if (!isInside(real, fs.realpathSync(path.dirname(f)), platform)) continue;    // parent was swapped for a junction: leave it
          fs.unlinkSync(f);
        } catch {}                                                                      // in use / no rights: skip silently
      }
      for (const d of dirs.sort((a, b) => b.length - a.length)) {                       // empty folders only (rmdir refuses others); never the root
        try { const st = fs.lstatSync(d); if (st.isDirectory() && !st.isSymbolicLink() && (!c.minAgeH || now() - st.mtimeMs >= c.minAgeH * 3600e3) && isInside(real, fs.realpathSync(d), platform)) fs.rmdirSync(d); } catch {}
      }
    }
  }
  const pick = (ids) => { const all = cats(); return Array.isArray(ids) && ids.length ? all.filter((c) => ids.includes(c.id)) : all; };
  return {
    categories: () => cats().map((c) => ({ id: c.id, admin: !!c.admin, special: c.special || null, roots: c.roots })),
    async scan(ids) { const out = []; for (const c of pick(ids)) out.push(await scanOne(c)); return out; },
    // dryRun (the default) only reports; the real run measures before and after and reports the difference
    async clean(ids, { dryRun = true } = {}) {
      const out = [];
      for (const c of pick(ids)) {
        const before = await scanOne(c);
        if (dryRun) { out.push({ id: c.id, dryRun: true, wouldFree: before.bytes, files: before.files }); continue; }
        await deleteOne(c);
        const after = await scanOne(c);
        out.push({ id: c.id, dryRun: false, before: before.bytes, after: after.bytes, freed: Math.max(0, before.bytes - after.bytes), left: after.files });
      }
      return out;
    },
  };
}

// ---------- 2. Storage ----------
export function listDrives({ platform = process.platform, statfs = fs.statfsSync, exists = fs.existsSync, mounts = null } = {}) {
  const out = [], seen = new Set();
  const add = (name, p) => { try { const s = statfs(p); const total = s.blocks * s.bsize, free = s.bavail * s.bsize; if (!total) return; const k = total + ':' + free; if (platform !== 'win32' && seen.has(k)) return; seen.add(k); out.push({ name, path: p, totalBytes: total, freeBytes: free, usedBytes: total - free }); } catch {} };
  if (platform === 'win32') { for (const L of 'CDEFGHIJKLMNOPQRSTUVWXYZ') { const p = L + ':\\'; if (exists(p)) add(L + ':', p); } return out; }
  let list = mounts; if (!list) { list = []; try { for (const line of fs.readFileSync('/proc/mounts', 'utf8').split('\n')) { const f = line.split(' '); if (/^(ext[234]|xfs|btrfs|ntfs3?|vfat|exfat|fuseblk|zfs|apfs|hfs)$/.test(f[2] || '')) list.push(f[1].replace(/\\040/g, ' ')); } } catch {} if (!list.includes('/')) list.unshift('/'); }
  for (const m of list) add(m, m);
  return out;
}
export async function scanTree(root, { deadlineMs = 120000, onProgress = () => {}, platform = process.platform, stop = () => false, keepTop = 200 } = {}) {
  let st; try { st = fs.lstatSync(root); } catch { throw new Error('missing'); }
  if (st.isSymbolicLink() || !st.isDirectory()) throw new Error('not-dir');
  const real = fs.realpathSync(root);
  const nodes = new Map(); const mk = (p) => { let n = nodes.get(p); if (!n) { n = { path: p, name: path.basename(p) || p, own: 0, files: 0, size: 0, kids: [], top: [] }; nodes.set(p, n); const par = path.dirname(p); if (p !== real && nodes.has(par)) nodes.get(par).kids.push(n); } return n; };
  mk(real); let top = [], nFiles = 0, nBytes = 0, lastTick = 0;
  const r = await walk(real, { platform, deadline: Date.now() + deadlineMs, stop,
    onDir: (d) => { mk(d); const t = Date.now(); if (t - lastTick > 400) { lastTick = t; onProgress({ files: nFiles, bytes: nBytes, dir: d }); } },
    onFile: (f, s) => {
      const n = mk(path.dirname(f)); n.own += s.size; n.files++; nFiles++; nBytes += s.size;
      n.top.push({ name: path.basename(f), size: s.size }); if (n.top.length > 40) { n.top.sort((a, b) => b.size - a.size); n.top.length = 20; }
      top.push({ path: f, size: s.size, mtime: s.mtimeMs }); if (top.length > keepTop * 2) { top.sort((a, b) => b.size - a.size); top.length = keepTop; }
    } });
  const sum = (n) => { n.size = n.own; let f = n.files; for (const k of n.kids) { sum(k); n.size += k.size; f += k.totalFiles; } n.totalFiles = f; n.top.sort((a, b) => b.size - a.size); n.top.length = Math.min(n.top.length, 20); };
  sum(nodes.get(real)); top.sort((a, b) => b.size - a.size); top = top.slice(0, keepTop);
  return { root: real, partial: r.partial, files: nFiles, bytes: nBytes, nodes, top };
}
export function treeView(tree, p, platform = process.platform) {
  if (!tree) return null; const pp = P(platform);
  const want = p ? pp.resolve(p) : tree.root; const n = tree.nodes.get(want) || [...tree.nodes.values()].find((x) => platform === 'win32' && x.path.toLowerCase() === want.toLowerCase());
  if (!n) return null;
  const largest = tree.top.filter((f) => isInside(n.path, f.path, platform)).slice(0, 40);
  return { root: tree.root, path: n.path, parent: n.path === tree.root ? null : pp.dirname(n.path), size: n.size, files: n.totalFiles, partial: tree.partial,
    children: [...n.kids].sort((a, b) => b.size - a.size).slice(0, 60).map((k) => ({ name: k.name, path: k.path, size: k.size, files: k.totalFiles })),
    ownFiles: n.own, here: n.top.slice(0, 20).map((f) => ({ ...f, path: pp.join(n.path, f.name) })), largest };
}

// ---------- Recycle Bin and Explorer ----------
// Paths a user may send to the Recycle Bin: only ones a scan in this session showed, never a drive root,
// the home folder, its parent (C:\Users), or anything in the Windows folder.
export function canRecycle(p, { allowed, home = os.homedir(), env = process.env, platform = process.platform } = {}) {
  const pp = P(platform); if (typeof p !== 'string' || !pp.isAbsolute(p)) return 'not-absolute';
  const k = platform === 'win32' ? pp.resolve(p).toLowerCase() : pp.resolve(p);
  if (!allowed || !allowed.has(k)) return 'not-scanned';
  if (pp.parse(pp.resolve(p)).root === pp.resolve(p)) return 'drive-root';
  const norm = (x) => (platform === 'win32' ? pp.resolve(x).toLowerCase() : pp.resolve(x));
  if ([home, pp.dirname(home), env.USERPROFILE, env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramData].filter(Boolean).map(norm).includes(k)) return 'protected';
  const W = env.SystemRoot || env.windir; if (W && isInside(norm(W), k, platform)) return 'protected';
  try { fs.lstatSync(p); } catch { return 'missing'; }
  return null;
}
// Windows: the Shell's own Recycle Bin. AllDialogs, so if a file is too big for the bin Windows asks before it would
// delete it for good. Drives without a Recycle Bin (USB sticks) are refused.
export function recycleScript(p) {
  return `$ErrorActionPreference='Stop';$p=${psStr(p)};try{$d=[IO.DriveInfo]::new([IO.Path]::GetPathRoot($p));if($d.DriveType -ne 'Fixed'){'NOBIN';exit};Add-Type -AssemblyName Microsoft.VisualBasic;if(Test-Path -LiteralPath $p -PathType Container){[Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($p,'AllDialogs','SendToRecycleBin')}else{[Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($p,'AllDialogs','SendToRecycleBin')};'OK'}catch{'ERR'}`;
}
export const winRecycler = async (p) => { const o = String((await runPs(recycleScript(p), 120000)) || '').trim(); return o.endsWith('OK') ? { ok: true } : { ok: false, error: /NOBIN/.test(o) ? 'no-recycle-bin' : 'failed' }; };
export function openInExplorer(p) {
  if (!IS_WIN) return { ok: false, error: 'windows-only' };
  if (typeof p !== 'string' || !path.win32.isAbsolute(p) || /["\r\n]/.test(p) || !fs.existsSync(p)) return { ok: false, error: 'bad-path' };
  try { spawn('explorer.exe', [`/select,"${p}"`], { detached: true, stdio: 'ignore', windowsVerbatimArguments: true }).unref(); return { ok: true }; } catch { return { ok: false, error: 'failed' }; }
}

// ---------- 3. Organize ----------
export const ORG_EXT = {
  images: 'jpg jpeg png gif webp bmp tif tiff heic heif svg ico raw cr2 nef arw dng psd avif jfif',
  videos: 'mp4 mkv avi mov wmv webm flv m4v mpg mpeg 3gp ts m2ts',
  documents: 'pdf doc docx xls xlsx ppt pptx odt ods odp rtf txt csv md epub udf xml json',
  archives: 'zip rar 7z tar gz tgz bz2 xz zst iso cab',
  installers: 'exe msi msix msixbundle appx appxbundle',
};
export const ORG_NAMES = { tr: { images: 'Resimler', videos: 'Videolar', documents: 'Belgeler', archives: 'Arşivler', installers: 'Kurulum dosyaları', other: 'Diğer' }, en: { images: 'Images', videos: 'Videos', documents: 'Documents', archives: 'Archives', installers: 'Installers', other: 'Other' } };
const EXT_CAT = (() => { const m = {}; for (const [k, v] of Object.entries(ORG_EXT)) for (const e of v.split(' ')) m[e] = k; return m; })();
const ORG_SKIP = /^(\.|~\$|desktop\.ini$|thumbs\.db$)|\.(crdownload|part|partial|download|opdownload|tmp|!ut|lnk|url)$/i;   // hidden, half-downloaded, shortcuts
export const orgCategory = (name) => EXT_CAT[(path.extname(name).slice(1) || '').toLowerCase()] || 'other';
export function uniqueName(dir, name, taken) {   // "a.jpg" -> "a (2).jpg" -> "a (3).jpg"; taken = lower-case names already used
  const ext = path.extname(name), base = name.slice(0, name.length - ext.length);
  let n = name, i = 2; while (taken.has(n.toLowerCase()) || fs.existsSync(path.join(dir, n))) n = `${base} (${i++})${ext}`;
  taken.add(n.toLowerCase()); return n;
}
export function checkOrgDir(dir, { home = os.homedir(), env = process.env, platform = process.platform } = {}) {
  const ck = checkRoot(dir, { home, env, platform }); if (!ck.ok) return ck;
  const W = env.SystemRoot || env.windir, low = (x) => (platform === 'win32' ? String(x).toLowerCase() : String(x));
  for (const b of [W, env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramData, env.APPDATA, env.LOCALAPPDATA].filter(Boolean)) if (isInside(low(P(platform).resolve(b)), low(ck.real), platform)) return { ok: false, why: 'protected' };
  return ck;
}
export function planOrganize(dir, lang = 'tr', opts = {}) {
  const ck = checkOrgDir(dir, opts); if (!ck.ok) return { ok: false, error: ck.why };
  const names = ORG_NAMES[lang === 'en' ? 'en' : 'tr'], real = ck.real, moves = [], skipped = [], taken = {};
  let ents = []; try { ents = fs.readdirSync(real, { withFileTypes: true }); } catch { return { ok: false, error: 'unreadable' }; }
  const badTarget = {};
  for (const cat of Object.keys(names)) { const td = path.join(real, names[cat]); try { const st = fs.lstatSync(td); if (st.isSymbolicLink() || !st.isDirectory()) badTarget[cat] = true; } catch {} }
  for (const e of ents.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!e.isFile()) continue;                                          // folders and links stay where they are
    if (ORG_SKIP.test(e.name)) { skipped.push({ name: e.name, why: 'skip' }); continue; }
    const cat = orgCategory(e.name); if (badTarget[cat]) { skipped.push({ name: e.name, why: 'target-blocked' }); continue; }
    const td = path.join(real, names[cat]); const tk = (taken[cat] = taken[cat] || new Set());
    moves.push({ name: e.name, cat, folder: names[cat], from: path.join(real, e.name), to: path.join(td, uniqueName(td, e.name, tk)) });
  }
  return { ok: true, dir: real, moves, skipped, folders: names };
}
const writeAtomic = (f, data) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.' + process.pid + '.tmp'; fs.writeFileSync(tmp, data); fs.renameSync(tmp, f); };
export const journalFile = (dataDir, dir, platform = process.platform) => path.join(dataDir, 'organize', crypto.createHash('sha1').update(platform === 'win32' ? dir.toLowerCase() : dir).digest('hex').slice(0, 16) + '.json');
export function readJournal(dataDir, dir, platform = process.platform) { try { const j = JSON.parse(fs.readFileSync(journalFile(dataDir, dir, platform), 'utf8')); return j && Array.isArray(j.entries) ? j : null; } catch { return null; } }
export function applyOrganize(dir, lang, { dataDir, ...opts } = {}) {
  const plan = planOrganize(dir, lang, opts); if (!plan.ok) return plan;
  const platform = opts.platform || process.platform, jf = journalFile(dataDir, plan.dir, platform);
  const J = readJournal(dataDir, plan.dir, platform) || { dir: plan.dir, entries: [], createdDirs: [] };
  if (!plan.moves.length) return { ok: true, moved: 0, failed: 0, journal: J.entries.length };
  for (const m of plan.moves) J.entries.push({ from: m.from, to: m.to, t: Date.now() });
  writeAtomic(jf, JSON.stringify(J));                                   // journal first: a crash half-way can still be undone
  let moved = 0, failed = 0, changed = false;
  for (const m of plan.moves) {
    const e = J.entries.find((x) => x.from === m.from && x.to === m.to);
    try {
      const st = fs.lstatSync(m.from); if (!st.isFile()) { failed++; continue; }
      const td = path.dirname(m.to);
      if (!fs.existsSync(td)) { fs.mkdirSync(td); if (!J.createdDirs.includes(td)) { J.createdDirs.push(td); changed = true; } }
      const tst = fs.lstatSync(td); if (tst.isSymbolicLink() || !tst.isDirectory()) { failed++; continue; }
      if (fs.existsSync(m.to)) { e.to = path.join(td, uniqueName(td, path.basename(m.from), new Set())); writeAtomic(jf, JSON.stringify(J)); }   // never overwrite
      fs.renameSync(m.from, e.to); moved++;
    } catch { failed++; }
  }
  if (changed) writeAtomic(jf, JSON.stringify(J));
  return { ok: true, moved, failed, journal: J.entries.length };
}
export function undoOrganize(dir, { dataDir, platform = process.platform } = {}) {
  let real; try { real = fs.realpathSync(dir); } catch { return { ok: false, error: 'missing' }; }
  const jf = journalFile(dataDir, real, platform), J = readJournal(dataDir, real, platform);
  if (!J) return { ok: true, restored: 0, conflicts: 0, none: true };
  let restored = 0; const keep = [];
  for (const e of [...J.entries].reverse()) {
    const hasTo = fs.existsSync(e.to), hasFrom = fs.existsSync(e.from);
    if (!isInside(real, path.dirname(e.from), platform) || !isInside(real, path.dirname(path.dirname(e.to)), platform)) continue;   // a tampered journal cannot move files elsewhere
    if (hasTo && !hasFrom) { try { fs.renameSync(e.to, e.from); restored++; } catch { keep.push(e); } }
    else if (hasTo && hasFrom) keep.push(e);                           // a new file took the old name: leave both, report it
  }
  for (const d of J.createdDirs || []) { try { if (isInside(real, path.dirname(d), platform) && fs.readdirSync(d).length === 0) fs.rmdirSync(d); } catch {} }
  if (keep.length) writeAtomic(jf, JSON.stringify({ ...J, entries: keep.reverse() })); else { try { fs.unlinkSync(jf); } catch {} }
  return { ok: true, restored, conflicts: keep.length };
}

// ---------- 4. Duplicates: size -> first/last 64 KB hash -> full hash ----------
const CHUNK = 65536;
async function partialHash(f, size) {
  const h = crypto.createHash('sha1'), fd = await fsp.open(f, 'r');
  try { const a = Buffer.alloc(Math.min(CHUNK, size)); await fd.read(a, 0, a.length, 0); h.update(a); if (size > CHUNK) { const n = Math.min(CHUNK, size - CHUNK), b = Buffer.alloc(n); await fd.read(b, 0, n, size - n); h.update(b); } } finally { await fd.close(); }
  return h.digest('hex');
}
const fullHash = (f) => new Promise((ok, no) => { const h = crypto.createHash('sha256'); fs.createReadStream(f).on('data', (d) => h.update(d)).on('error', no).on('end', () => ok(h.digest('hex'))); });
export async function findDuplicates(root, { minSize = 1048576, deadlineMs = 180000, onProgress = () => {}, platform = process.platform, stop = () => false } = {}) {
  let st; try { st = fs.lstatSync(root); } catch { throw new Error('missing'); }
  if (st.isSymbolicLink() || !st.isDirectory()) throw new Error('not-dir');
  const real = fs.realpathSync(root), deadline = Date.now() + deadlineMs, bySize = new Map(), inodes = new Set(); let n = 0;
  const w = await walk(real, { platform, deadline, stop, onFile: (f, s) => {
    if (s.size < minSize) return; const ino = s.dev + ':' + s.ino; if (s.ino && inodes.has(ino)) return; if (s.ino) inodes.add(ino);   // hard links are one file, not two
    n++; let a = bySize.get(s.size); if (!a) bySize.set(s.size, (a = [])); a.push({ path: f, mtime: s.mtimeMs }); if (n % 500 === 0) onProgress({ phase: 'list', files: n });
  } });
  let partial = w.partial; const groups = []; let hashed = 0;
  const cands = [...bySize.entries()].filter(([, a]) => a.length > 1);
  for (const [size, list] of cands) {
    if (Date.now() > deadline || stop()) { partial = true; break; }
    const p1 = new Map(); for (const f of list) { try { const k = await partialHash(f.path, size); (p1.get(k) || p1.set(k, []).get(k)).push(f); } catch {} }
    for (const [, l1] of p1) {
      if (l1.length < 2) continue;
      if (size <= 2 * CHUNK) { groups.push({ size, files: l1 }); continue; }   // the partial hash already covered the whole file
      const p2 = new Map(); for (const f of l1) { try { const k = await fullHash(f.path); (p2.get(k) || p2.set(k, []).get(k)).push(f); } catch {} }
      for (const [, l2] of p2) if (l2.length > 1) groups.push({ size, files: l2 });
    }
    hashed++; onProgress({ phase: 'hash', done: hashed, total: cands.length });
  }
  groups.forEach((g) => { g.files.sort((a, b) => a.mtime - b.mtime); g.wasted = g.size * (g.files.length - 1); });
  groups.sort((a, b) => b.wasted - a.wasted);
  return { root: real, partial, scanned: n, groups: groups.slice(0, 500), wasted: groups.reduce((a, g) => a + g.wasted, 0) };
}

// ---------- 5. Startup apps (the same switch Task Manager uses: ...\Explorer\StartupApproved) ----------
const RUN = 'Software\\Microsoft\\Windows\\CurrentVersion\\Run', APPROVED = 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved';
export const STARTUP_SRC = {
  hkcu: { label: 'user', approved: 'HKEY_CURRENT_USER\\' + APPROVED + '\\Run' },
  hklm: { label: 'all', approved: 'HKEY_LOCAL_MACHINE\\' + APPROVED + '\\Run', admin: true },
  hklm32: { label: 'all32', approved: 'HKEY_LOCAL_MACHINE\\' + APPROVED + '\\Run32', admin: true },
  fuser: { label: 'folder', approved: 'HKEY_CURRENT_USER\\' + APPROVED + '\\StartupFolder' },
  fall: { label: 'folderall', approved: 'HKEY_LOCAL_MACHINE\\' + APPROVED + '\\StartupFolder', admin: true },
};
export const STARTUP_PS = "$ErrorActionPreference='SilentlyContinue';function rv($k){$o=@{};if(Test-Path -LiteralPath $k){$i=Get-Item -LiteralPath $k;foreach($n in $i.GetValueNames()){if($n){$o[$n]=$i.GetValue($n)}}};$o}" +
  `;$r=@{hkcu=rv 'Registry::HKEY_CURRENT_USER\\${RUN}';hklm=rv 'Registry::HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run';hklm32=rv 'Registry::HKEY_LOCAL_MACHINE\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run'}` +
  `;$a=@{};foreach($s in @('hkcu','hklm','hklm32','fuser','fall')){$k=@{hkcu='${STARTUP_SRC.hkcu.approved}';hklm='${STARTUP_SRC.hklm.approved}';hklm32='${STARTUP_SRC.hklm32.approved}';fuser='${STARTUP_SRC.fuser.approved}';fall='${STARTUP_SRC.fall.approved}'}[$s];$v=@{};$x=rv ('Registry::'+$k);foreach($n in $x.Keys){$v[$n]=[Convert]::ToBase64String([byte[]]$x[$n])};$a[$s]=$v}` +
  ';[pscustomobject]@{run=$r;approved=$a}|ConvertTo-Json -Depth 4 -Compress';
// first byte of the StartupApproved value: even (02, 06) = on, odd (03, 07) = off; no value = on
export const approvedOn = (b64v) => { if (!b64v) return true; const b = Buffer.from(String(b64v), 'base64'); return !b.length || (b[0] & 1) === 0; };
export function approvedBytes(enabled, now = Date.now()) {   // what Task Manager writes: 02 + 11 zero bytes, or 03 + 3 zero bytes + FILETIME of the change
  const b = Buffer.alloc(12); b[0] = enabled ? 2 : 3;
  if (!enabled) b.writeBigUInt64LE((BigInt(Math.round(now)) + 11644473600000n) * 10000n, 4);
  return b;
}
export function parseStartup(raw, folders = { fuser: [], fall: [] }) {
  let j = raw; if (typeof raw === 'string') { try { j = JSON.parse(raw); } catch { j = null; } }
  const out = [], ap = (j && j.approved) || {};
  for (const src of ['hkcu', 'hklm', 'hklm32']) for (const [name, cmd] of Object.entries((j && j.run && j.run[src]) || {})) out.push({ id: src + '|' + name, src, name, cmd: String(cmd ?? ''), enabled: approvedOn((ap[src] || {})[name]), admin: !!STARTUP_SRC[src].admin });
  for (const src of ['fuser', 'fall']) for (const f of folders[src] || []) out.push({ id: src + '|' + f.name, src, name: f.name.replace(/\.lnk$/i, ''), file: f.name, cmd: f.path, enabled: approvedOn((ap[src] || {})[f.name]), admin: !!STARTUP_SRC[src].admin });
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
export function startupFolders(env = process.env) {
  const sub = ['Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup'], read = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isFile() && !/^desktop\.ini$/i.test(e.name)).map((e) => ({ name: e.name, path: path.join(d, e.name) })); } catch { return []; } };
  return { fuser: env.APPDATA ? read(path.join(env.APPDATA, ...sub)) : [], fall: env.ProgramData ? read(path.join(env.ProgramData, ...sub)) : [] };
}
export function startupSetScript(src, valueName, enabled, now = Date.now()) {
  const S = STARTUP_SRC[src]; if (!S) return null;
  const bytes = [...approvedBytes(enabled, now)].join(',');
  return `$ErrorActionPreference='Stop';try{$k='Registry::${S.approved}';if(-not(Test-Path -LiteralPath $k)){New-Item -Path $k -Force|Out-Null};Set-ItemProperty -LiteralPath $k -Name ${psStr(valueName)} -Value ([byte[]](${bytes})) -Type Binary;'OK'}catch [System.UnauthorizedAccessException],[System.Security.SecurityException]{'DENIED'}catch{if($_.Exception.Message -match 'denied|erişim'){'DENIED'}else{'ERR'}}`;
}

// ---------- 6. Game sizes (Steam + Epic manifests) ----------
export function parseVdf(text) {   // Valve KeyValues text: "key" "value" and "key" { ... }
  const s = String(text || ''); let i = 0; const root = {}, stack = [root];
  const str = () => { let o = ''; i++; while (i < s.length && s[i] !== '"') { if (s[i] === '\\' && i + 1 < s.length) { const c = s[++i]; o += c === 'n' ? '\n' : c === 't' ? '\t' : c; } else o += s[i]; i++; } i++; return o; };
  let key = null;
  while (i < s.length) {
    const c = s[i];
    if (c === '"') { const v = str(); if (key == null) key = v; else { stack[stack.length - 1][key] = v; key = null; } }
    else if (c === '{') { const o = {}; if (key != null) { stack[stack.length - 1][key] = o; key = null; } stack.push(o); i++; }
    else if (c === '}') { if (stack.length > 1) stack.pop(); i++; }
    else if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; }
    else i++;
  }
  return root;
}
export function steamLibraries(steamRoot) {
  const libs = new Set([steamRoot]);
  try {
    const v = parseVdf(fs.readFileSync(path.join(steamRoot, 'steamapps', 'libraryfolders.vdf'), 'utf8'));
    const lf = v.libraryfolders || v.LibraryFolders || {};
    for (const [k, x] of Object.entries(lf)) { if (!/^\d+$/.test(k)) continue; const p = typeof x === 'string' ? x : x && x.path; if (p) libs.add(p); }
  } catch {}
  return [...libs];
}
export function steamGames(steamRoots) {
  const out = [], seen = new Set();
  for (const r of steamRoots) for (const lib of steamLibraries(r)) {
    const sa = path.join(lib, 'steamapps'); let fl = []; try { fl = fs.readdirSync(sa).filter((f) => /^appmanifest_\d+\.acf$/i.test(f)); } catch { continue; }
    for (const f of fl) { try { const a = parseVdf(fs.readFileSync(path.join(sa, f), 'utf8')).AppState || {}; if (!a.appid || seen.has(a.appid)) continue; seen.add(a.appid);
      out.push({ launcher: 'steam', id: String(a.appid), name: a.name || a.installdir || a.appid, path: path.join(sa, 'common', a.installdir || ''), library: lib, bytes: +a.SizeOnDisk || 0 }); } catch {} }
  }
  return out;
}
export function epicGames(manifestDir) {
  const out = []; let fl = []; try { fl = fs.readdirSync(manifestDir).filter((f) => /\.item$/i.test(f)); } catch { return out; }
  for (const f of fl) { try { const j = JSON.parse(fs.readFileSync(path.join(manifestDir, f), 'utf8')); if (!j.DisplayName || j.bIsIncompleteInstall) continue; out.push({ launcher: 'epic', id: String(j.AppName || f), name: j.DisplayName, path: j.InstallLocation || '', library: j.InstallLocation ? path.dirname(j.InstallLocation) : '', bytes: +j.InstallSize || 0 }); } catch {} }
  return out;
}
export async function findGames({ env = process.env, home = os.homedir(), platform = process.platform, ps = IS_WIN ? runPs : null } = {}) {
  const roots = new Set();
  if (platform === 'win32') {
    const reg = ps ? String((await ps("(Get-ItemProperty -LiteralPath 'Registry::HKEY_CURRENT_USER\\Software\\Valve\\Steam' -ErrorAction SilentlyContinue).SteamPath", 8000)) || '').trim() : '';
    if (reg) roots.add(path.win32.normalize(reg));
    if (env['ProgramFiles(x86)']) roots.add(path.join(env['ProgramFiles(x86)'], 'Steam'));
  } else for (const r of [path.join(home, '.steam', 'steam'), path.join(home, '.local', 'share', 'Steam')]) { try { roots.add(fs.realpathSync(r)); } catch {} }
  const games = [...steamGames([...roots].filter((r) => fs.existsSync(r))), ...(env.ProgramData ? epicGames(path.join(env.ProgramData, 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests')) : [])];
  return games.sort((a, b) => b.bytes - a.bytes);
}

// ---------- background jobs (one per kind) ----------
function createJobs() {
  const J = {};
  return {
    start(kind, fn) {
      if (J[kind] && J[kind].state === 'running') return J[kind];
      const j = (J[kind] = { kind, state: 'running', t0: Date.now(), progress: {}, result: null, error: null, cancel: false });
      Promise.resolve().then(() => fn((p) => { j.progress = p; }, () => j.cancel)).then((r) => { j.state = 'done'; j.result = r; }, (e) => { j.state = 'error'; j.error = String(e && e.message || e); });
      return j;
    },
    get: (kind) => J[kind] || { kind, state: 'idle' },
    cancel: (kind) => { if (J[kind]) J[kind].cancel = true; },
  };
}

// ---------- HTTP: /api/tools/* (main window only; server.js checks the token first) ----------
export function createToolsApi({ dataDir = path.join(os.homedir(), '.atg-panel'), env = process.env, home = os.homedir(), platform = process.platform, ps = platform === 'win32' ? runPs : null, recycler = platform === 'win32' ? winRecycler : null, opener = openInExplorer, deadlines = {} } = {}) {
  const cleanup = createCleanup({ env, home, platform, ps }), jobs = createJobs();
  const allowed = new Set(); const key = (p) => (platform === 'win32' ? P(platform).resolve(p).toLowerCase() : P(platform).resolve(p));
  const allow = (p) => { if (allowed.size > 2000000) allowed.clear(); allowed.add(key(p)); };
  let tree = null, lastScan = null;
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const body = (req, limit = 200000) => new Promise((ok) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > limit) { req.destroy(); ok({}); } }); req.on('end', () => { try { ok(JSON.parse(b || '{}') || {}); } catch { ok({}); } }); req.on('error', () => ok({})); });
  const defaultDownloads = () => path.join(env.USERPROFILE || home, 'Downloads');
  const absDir = (p) => typeof p === 'string' && p.length < 1000 && P(platform).isAbsolute(p);
  return async function toolsApi(req, res, url) {
    const R = url.pathname.replace(/^\/api\/tools\//, ''), M = req.method;
    try {
      if (R === 'defaults' && M === 'GET') return send(res, 200, { platform, downloads: defaultDownloads(), home, windows: platform === 'win32' });
      // cleanup
      if (R === 'cleanup' && M === 'GET') return send(res, 200, { categories: cleanup.categories().map((c) => ({ id: c.id, admin: c.admin, special: c.special })), last: lastScan });
      if (R === 'cleanup/scan' && M === 'POST') { const b = await body(req); lastScan = { t: Date.now(), results: await cleanup.scan(Array.isArray(b.ids) ? b.ids : null) }; return send(res, 200, lastScan); }
      if (R === 'cleanup/run' && M === 'POST') {
        const b = await body(req); const ids = Array.isArray(b.ids) ? b.ids.filter((x) => typeof x === 'string') : [];
        if (!ids.length) return send(res, 400, { ok: false, error: 'nothing-selected' });
        const real = b.confirm === true && b.dryRun === false;        // anything less is a dry run
        const results = await cleanup.clean(ids, { dryRun: !real }); lastScan = null;
        return send(res, 200, { ok: true, dryRun: !real, results, freed: results.reduce((a, r) => a + (r.freed || 0), 0) });
      }
      // storage
      if (R === 'drives' && M === 'GET') return send(res, 200, { drives: listDrives({ platform }) });
      if (R === 'storage/scan' && M === 'POST') {
        const b = await body(req); if (!absDir(b.path)) return send(res, 400, { error: 'bad-path' });
        const j = jobs.start('storage', async (prog, stopped) => { const t = await scanTree(b.path, { platform, onProgress: prog, stop: stopped, deadlineMs: deadlines.storage || 120000 }); tree = t; for (const f of t.top) allow(f.path); for (const n of t.nodes.values()) if (n.path !== t.root) allow(n.path); return { root: t.root, files: t.files, bytes: t.bytes, partial: t.partial }; });
        return send(res, 202, { state: j.state });
      }
      if (R === 'storage/job' && M === 'GET') { const j = jobs.get('storage'); return send(res, 200, { state: j.state, progress: j.progress, result: j.result, error: j.error }); }
      if (R === 'storage/view' && M === 'GET') { const v = treeView(tree, url.searchParams.get('path') || '', platform); if (v) { v.here.forEach((f) => allow(f.path)); } return send(res, v ? 200 : 404, v || { error: 'no-scan' }); }
      if (R === 'recycle' && M === 'POST') {
        const b = await body(req); if (b.confirm !== true) return send(res, 400, { ok: false, error: 'not-confirmed' });
        const list = (Array.isArray(b.paths) ? b.paths : []).slice(0, 500); if (!list.length) return send(res, 400, { ok: false, error: 'nothing-selected' });
        if (!recycler) return send(res, 200, { ok: false, error: 'windows-only', results: [] });
        const results = [];
        for (const p of list) { const why = canRecycle(p, { allowed, home, env, platform }); if (why) { results.push({ path: p, ok: false, error: why }); continue; } const r = await recycler(p); if (r.ok) allowed.delete(key(p)); results.push({ path: p, ...r }); }
        if (tree) tree = null;   // sizes changed: the next view needs a new scan
        return send(res, 200, { ok: results.every((r) => r.ok), results });
      }
      if (R === 'open' && M === 'POST') { const b = await body(req); return send(res, 200, opener(b.path)); }
      // organize
      if (R === 'organize/plan' && M === 'GET') { const d = url.searchParams.get('dir') || defaultDownloads(); const p = planOrganize(d, url.searchParams.get('lang'), { home, env, platform }); const j = p.ok ? readJournal(dataDir, p.dir, platform) : null; return send(res, 200, { ...p, journal: j ? j.entries.length : 0 }); }
      if (R === 'organize/apply' && M === 'POST') { const b = await body(req); if (b.confirm !== true) return send(res, 400, { ok: false, error: 'not-confirmed' }); if (!absDir(b.dir)) return send(res, 400, { ok: false, error: 'bad-path' }); return send(res, 200, applyOrganize(b.dir, b.lang, { dataDir, home, env, platform })); }
      if (R === 'organize/undo' && M === 'POST') { const b = await body(req); if (!absDir(b.dir)) return send(res, 400, { ok: false, error: 'bad-path' }); return send(res, 200, undoOrganize(b.dir, { dataDir, platform })); }
      // duplicates
      if (R === 'dupes/scan' && M === 'POST') {
        const b = await body(req); if (!absDir(b.path)) return send(res, 400, { error: 'bad-path' });
        const minSize = Math.max(1024, Math.min(10 * 1024 ** 3, Math.round((+b.minMB || 1) * 1048576)));
        const j = jobs.start('dupes', async (prog, stopped) => { const r = await findDuplicates(b.path, { minSize, platform, onProgress: prog, stop: stopped, deadlineMs: deadlines.dupes || 180000 }); for (const g of r.groups) for (const f of g.files) allow(f.path); return r; });
        return send(res, 202, { state: j.state });
      }
      if (R === 'dupes/job' && M === 'GET') { const j = jobs.get('dupes'); return send(res, 200, { state: j.state, progress: j.progress, result: j.result, error: j.error }); }
      if ((R === 'dupes/cancel' || R === 'storage/cancel') && M === 'POST') { jobs.cancel(R.split('/')[0]); return send(res, 200, { ok: true }); }
      // startup apps
      if (R === 'startup' && M === 'GET') { if (!ps) return send(res, 200, { available: false, items: [] }); return send(res, 200, { available: true, items: parseStartup(await ps(STARTUP_PS), startupFolders(env)) }); }
      if (R === 'startup/set' && M === 'POST') {
        const b = await body(req); if (!ps) return send(res, 200, { ok: false, error: 'windows-only' });
        const items = parseStartup(await ps(STARTUP_PS), startupFolders(env)), it = items.find((x) => x.id === b.id);   // only an entry that really exists right now
        if (!it) return send(res, 404, { ok: false, error: 'not-found' });
        const out = String((await ps(startupSetScript(it.src, it.file || it.name, b.enabled !== false))) || '').trim();
        return send(res, 200, out.endsWith('OK') ? { ok: true, enabled: b.enabled !== false } : { ok: false, error: /DENIED/.test(out) ? 'needs-admin' : 'failed' });
      }
      // game sizes
      if (R === 'games' && M === 'GET') { const g = await findGames({ env, home, platform, ps }); return send(res, 200, { games: g, total: g.reduce((a, x) => a + x.bytes, 0) }); }
      return send(res, 404, { error: 'not found' });
    } catch (e) { return send(res, 500, { error: 'failed' }); }
  };
}
