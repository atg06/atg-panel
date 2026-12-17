#!/usr/bin/env node
// Downloads PresentMon and LibreHardwareMonitor from their OFFICIAL GitHub Releases, after asking you.
// Safety: asks first (file, URL, size); HTTPS only, TLS verification stays on; the release's SHA-256 (GitHub API "digest") is compared;
// on Windows the Authenticode signature must be Valid or it stops; nothing is run, nothing needs admin to unpack.
// Usage: node tools/fetch-tools.mjs [--only presentmon|lhm] [--yes] [--allow-unsigned] [--dir <folder>]
// Files go to  ~/.atg-panel/tools/presentmon/  and  ~/.atg-panel/tools/lhm/   (+ tools.json with the paths).
// Selection / hash / safety logic is tested against a fake local server (test/fetchtools.test.mjs).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto'; import readline from 'node:readline'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';

const E = (code, msg) => Object.assign(new Error(msg), { code });   // machine-readable code so a UI can translate the message
// fetch() throws a bare TypeError ("fetch failed") when offline / DNS fails: give it a code the UI can show ("offline?").
async function lookup(spec, base) {
  let r; try { r = await fetch(releaseApi(spec, base), { headers: { 'user-agent': 'atg-panel-installer', accept: 'application/json' } }); }
  catch (e) { throw E('lookup_failed', `${spec.repo}: release lookup failed (${(e.cause && e.cause.code) || e.message}). Offline? / Çevrimdışı mı?`); }
  if (!r.ok) throw E('lookup_failed', `${spec.repo}: release lookup failed (HTTP ${r.status})`);
  try { return await r.json(); } catch { throw E('lookup_failed', `${spec.repo}: release lookup returned no valid JSON`); }
}
// tools.json: a damaged or non-object file counts as empty; writes are temp file + rename, so a crash never leaves half a file.
export function readToolsJson(root) { try { const j = JSON.parse(fs.readFileSync(path.join(root, 'tools.json'), 'utf8')); return j && typeof j === 'object' && !Array.isArray(j) ? j : {}; } catch { return {}; } }
function saveToolPath(root, name, exe) {   // re-read right before writing: another install (Helpers page) may have saved its tool meanwhile
  fs.mkdirSync(root, { recursive: true });
  const j = readToolsJson(root); if (name) j[name] = exe;
  const f = path.join(root, 'tools.json'), tmp = f + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(j, null, 2)); fs.renameSync(tmp, f); return j;
}
export const TOOLS = {
  presentmon: { repo: 'GameTechDev/PresentMon', pick: /^PresentMon-[\d.]+-x64\.exe$/, kind: 'exe', exe: 'PresentMon.exe', label: 'Intel PresentMon (MIT)' },
  lhm: { repo: 'LibreHardwareMonitor/LibreHardwareMonitor', pick: /^LibreHardwareMonitor\.zip$/, kind: 'zip', exe: 'LibreHardwareMonitor.exe', label: 'LibreHardwareMonitor (MPL-2.0)', sigOptional: true },   // LHM releases are not code-signed; the GitHub SHA-256 digest is required instead
  // In-game overlay window. Electron's own zip; checked against the release digest or its SHASUMS256.txt. electron.exe ships unsigned, so the hash is the check.
  electron: { repo: 'electron/electron', pick: /^electron-v[\d.]+-win32-x64\.zip$/, kind: 'zip', exe: 'electron.exe', label: 'Electron (MIT) - in-game overlay', shasums: 'SHASUMS256.txt', sigOptional: true },
  // RGB for every brand. OpenRGB publishes on Codeberg with no checksum and unsigned builds: only the official https origin is checked, the card says so.
  openrgb: { forge: 'codeberg', repo: 'OpenRGB/OpenRGB', pick: /^OpenRGB_[\d.]+_Windows_64_[0-9a-f]+\.zip$/, kind: 'zip', exe: 'OpenRGB.exe', label: 'OpenRGB (GPL-2.0) - RGB lights', sigOptional: true, noHashOk: true },
};
export const releaseApi = (spec, base) => (spec.forge === 'codeberg' && base === 'https://api.github.com' ? `https://codeberg.org/api/v1/repos/${spec.repo}/releases/latest` : `${base}/repos/${spec.repo}/releases/latest`);
const dlBase = (spec, base) => (base !== 'https://api.github.com' ? base : spec.forge === 'codeberg' ? 'https://codeberg.org' : 'https://github.com');
async function shasumFor(rel, spec, name) {   // Electron: the hash list shipped in the same release
  const f = (rel.assets || []).find((x) => x.name === spec.shasums); if (!f) return null;
  try { const t = await (await fetch(f.browser_download_url, { headers: { 'user-agent': 'atg-panel-installer' } })).text(); const m = t.split(/\r?\n/).map((l) => /^([0-9a-f]{64}) [ *]?(.+)$/i.exec(l.trim())).find((x) => x && x[2] === name); return m ? m[1].toLowerCase() : null; } catch { return null; }
}
function findExe(dir, exe, depth = 0) { try { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isFile() && e.name.toLowerCase() === exe.toLowerCase()) return p; if (e.isDirectory() && depth < 3) { const r = findExe(p, exe, depth + 1); if (r) return r; } } } catch {} return null; }
// The API base can only be overridden for tests, and only with a loopback http URL; real runs always use https://api.github.com.
export function apiBase(env = process.env) {
  const o = env.ATG_GH_API_TEST; if (!o) return 'https://api.github.com';
  const u = new URL(o); if (u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname)) return o.replace(/\/$/, '');
  throw new Error('ATG_GH_API_TEST must be an http://127.0.0.1 URL');
}
export async function plan(which, env = process.env) {   // what WOULD be downloaded (for the confirmation card); downloads nothing
  const spec = TOOLS[which]; if (!spec) throw E('bad_tool', 'unknown tool');
  const base = apiBase(env), rel = await lookup(spec, base), a = pickAsset(rel, spec, dlBase(spec, base)); if (!a.sha256 && spec.shasums) a.sha256 = await shasumFor(rel, spec, a.name);
  return { ...a, label: spec.label, repo: spec.repo, hashless: !a.sha256 };
}
export function pickAsset(rel, spec, base = 'https://github.com') {
  const a = (rel.assets || []).find((x) => spec.pick.test(x.name)); if (!a) throw E('no_asset', 'No matching file in release ' + rel.tag_name);
  const url = String(a.browser_download_url || '');
  const okOrigin = url.startsWith(`https://${spec.forge === 'codeberg' ? 'codeberg.org' : 'github.com'}/${spec.repo}/releases/download/`) || (!['https://github.com', 'https://codeberg.org'].includes(base) && url.startsWith(base));
  if (!okOrigin) throw E('bad_url', 'Unexpected download URL: ' + url);
  const m = /^sha256:([0-9a-f]{64})$/i.exec(a.digest || '');
  return { tag: rel.tag_name, name: a.name, url, size: a.size, sha256: m ? m[1].toLowerCase() : null };
}
export async function download(url, dest, maxBytes, onProgress = null) {
  let r; try { r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'atg-panel-installer' } }); }
  catch (e) { throw E('download_failed', 'Download failed: ' + ((e.cause && e.cause.code) || e.message)); }
  if (!r.ok) throw E('download_failed', 'Download failed: HTTP ' + r.status);
  const h = crypto.createHash('sha256'); const out = fs.createWriteStream(dest); let n = 0, werr = null; out.on('error', (e) => { werr = e; });
  const drop = () => { out.destroy(); fs.rmSync(dest, { force: true }); };
  try {
    for await (const chunk of r.body) { if (werr) throw werr; n += chunk.length; if (n > maxBytes) { drop(); throw E('too_large', 'File is larger than announced; stopped.'); } h.update(chunk); out.write(chunk); if (onProgress) onProgress(n); }
    await new Promise((res, rej) => { if (werr) return rej(werr); out.once('error', rej); out.end(res); });
  } catch (e) { drop(); throw e.code === 'too_large' ? e : E('download_failed', 'Download failed: ' + ((e.cause && e.cause.code) || e.code || e.message)); }   // connection lost mid-way, disk full...
  return { sha256: h.digest('hex'), bytes: n };
}
function ask(q) { return new Promise((res) => { if (!process.stdin.isTTY) return res(false); const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); res(/^(y|yes|e|evet)$/i.test(a.trim())); }); }); }
function authenticode(file, env = process.env) {
  if (process.platform !== 'win32') return { status: 'Skipped', subject: 'not Windows' };
  if (env.ATG_GH_API_TEST && /^http:\/\/127\.0\.0\.1:/.test(env.ATG_GH_API_TEST)) return { status: 'Skipped', subject: 'test server' };   // unit tests only (fake local GitHub)
  const r = spawnSync('powershell', ['-NoProfile', '-Command', `$s=Get-AuthenticodeSignature -LiteralPath $env:ATG_F; "$($s.Status)|$($s.SignerCertificate.Subject)"`], { env: { ...process.env, ATG_F: file }, encoding: 'utf8' });
  const [status, subject] = (r.stdout || '').trim().split('|'); return { status: status || 'Unknown', subject: subject || '' };
}
function unzipSafe(zip, dest) { // Windows: .NET ZipFile with a path-escape check on every entry
  const ps = `Add-Type -AssemblyName System.IO.Compression.FileSystem; $d=[IO.Path]::GetFullPath($env:ATG_D).TrimEnd('\\')+'\\'; $z=[IO.Compression.ZipFile]::OpenRead($env:ATG_Z); try { foreach($e in $z.Entries){ $t=[IO.Path]::GetFullPath([IO.Path]::Combine($d,$e.FullName)); if(-not $t.StartsWith($d,[StringComparison]::OrdinalIgnoreCase)){ throw "Unsafe path in zip: $($e.FullName)" } }; foreach($e in $z.Entries){ $t=[IO.Path]::GetFullPath([IO.Path]::Combine($d,$e.FullName)); if($e.FullName.EndsWith('/')){ New-Item -ItemType Directory -Force -Path $t | Out-Null } else { New-Item -ItemType Directory -Force -Path (Split-Path $t) | Out-Null; [IO.Compression.ZipFileExtensions]::ExtractToFile($e,$t,$true) } } } finally { $z.Dispose() }`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], { env: { ...process.env, ATG_Z: zip, ATG_D: dest }, encoding: 'utf8' });
  if (r.status !== 0) throw E('unzip_failed', 'Unzip failed: ' + (r.stderr || r.stdout || '').trim().slice(0, 300));
}
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

export async function main(argv, env = process.env, hooks = {}) {
  const log = hooks.log || console.log, stage = hooks.stage || (() => {});
  const args = new Set(argv); const val = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  const only = val('--only'); const yes = args.has('--yes'); const allowUnsigned = args.has('--allow-unsigned');
  const root = val('--dir') || path.join(os.homedir(), '.atg-panel', 'tools');
  const names = only ? [only] : Object.keys(TOOLS); if (only && !TOOLS[only]) throw new Error('--only must be one of: ' + Object.keys(TOOLS).join(', '));
  const base = apiBase(env); const result = {}; let paths = readToolsJson(root);
  for (const n of names) {
    const spec = TOOLS[n];
    stage('lookup', n);
    const rel = await lookup(spec, base), a = pickAsset(rel, spec, dlBase(spec, base)); if (!a.sha256 && spec.shasums) a.sha256 = await shasumFor(rel, spec, a.name);
    log(`\n${spec.label}\n  version / sürüm : ${a.tag}\n  file / dosya    : ${a.name} (${mb(a.size)})\n  from / kaynak   : ${a.url}\n  to / hedef      : ${path.join(root, n)}`);
    if (!yes && !(await ask('Download? / İndirilsin mi? [y/N] '))) { log('Skipped / Atlandı.'); continue; }
    const dir = path.join(root, n); fs.mkdirSync(dir, { recursive: true });
    const part = path.join(dir, a.name + '.part');
    stage('download', n, a); const got = await download(a.url, part, a.size * 1.01 + 1024, (b) => stage('progress', n, { bytes: b, size: a.size }));
    stage('verify', n);
    log('  SHA-256:', got.sha256);
    if (a.sha256) {
      if (a.sha256 !== got.sha256) { fs.rmSync(part, { force: true }); throw E('hash_mismatch', `${a.name}: SHA-256 does NOT match the publisher's value (${a.sha256}). Deleted. / Yayıncı hash'i ile UYUŞMUYOR, silindi.`); }
      log('  matches the publisher value (GitHub release digest) / yayıncı değeriyle eşleşiyor');
    } else {
      log('  The publisher gave no hash; compare the value above with the release page yourself. / Yayıncı hash vermedi; yukarıdaki değeri sürüm sayfasıyla kendiniz karşılaştırın.');
      if (spec.shasums) { fs.rmSync(part, { force: true }); throw E('no_hash', `${a.name}: no publisher checksum found. Stopped. / Yayıncı hash'i bulunamadı, durduruldu.`); }
      if (!yes && !(await ask('Continue? / Devam? [y/N] '))) { fs.rmSync(part, { force: true }); continue; }
    }
    const final = path.join(dir, a.name);
    fs.renameSync(part, final);
    let exe = final;
    stage('unpack', n);
    if (spec.kind === 'zip') { if (process.platform === 'win32') { unzipSafe(final, dir); exe = findExe(dir, spec.exe) || path.join(dir, spec.exe); fs.rmSync(final, { force: true }); } else { log('  (zip is kept as is: unpacking is Windows-only) / (zip olduğu gibi duruyor)'); exe = null; } }
    if (exe && process.platform === 'win32') {
      stage('signature', n); const sig = authenticode(exe, env); log(`  Authenticode: ${sig.status} ${sig.subject}`);
      const unsignedOk = sig.status === 'NotSigned' && ((spec.sigOptional && (a.sha256 || spec.noHashOk)) || (allowUnsigned && a.sha256));
      if (sig.status !== 'Valid' && sig.status !== 'Skipped' && !unsignedOk) { fs.rmSync(dir, { recursive: true, force: true }); throw E('bad_signature', `${spec.exe}: signature is ${sig.status}. Stopped and deleted. / İmza geçersiz, durduruldu ve silindi.`); }
    }
    result[n] = exe; paths = saveToolPath(root, n, exe);   // saved now: a later tool failing must not lose this one
  }
  if (!fs.existsSync(path.join(root, 'tools.json'))) paths = saveToolPath(root, null);
  if (result.presentmon) log(`\nPresentMon:\n  node bin/atg-panel.js --presentmon "${result.presentmon}"\n  Needs permission to read ETW events: run as administrator, OR add your user to the "Performance Log Users" group (then sign out and in).\n  ETW olay okumak için izin ister: yönetici olarak çalıştırın VEYA kullanıcınızı "Performance Log Users" grubuna ekleyin (sonra oturumu kapatıp açın).`);
  if (paths.lhm) log(`\nLibreHardwareMonitor (${paths.lhm}):\n  It needs administrator rights to load its sensor driver. / Sensör sürücüsü için yönetici hakkı ister.\n  1) Right-click LibreHardwareMonitor.exe > Run as administrator.  / Sağ tık > Yönetici olarak çalıştır.\n  2) Menu Options > Remote Web Server > Run (port 8085).  / Menü Options > Remote Web Server > Run (port 8085).\n  Then: node bin/atg-panel.js --lhm http://127.0.0.1:8085/data.json\n  (We do not change its settings for you: that setting is not reliably scriptable. / Ayarı sizin yerinize değiştirmiyoruz.)`);
  if (Object.keys(result).length) log(`\nPaths are saved in ${path.join(root, 'tools.json')} / Yollar kaydedildi.`);
  return result;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main(process.argv.slice(2)).catch((e) => { console.error('\nERROR / HATA: ' + e.message); process.exit(1); });
