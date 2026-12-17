import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createCleanup, cleanupCategories, checkRoot, isInside, browserCacheRoots } from '../src/pctools.js';

// A fake Windows-like tree under a temp folder; env points every %VAR% into it.
function fakePc() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-clean-'));
  const env = { LOCALAPPDATA: path.join(base, 'Local'), TEMP: path.join(base, 'Local', 'Temp'), SystemRoot: path.join(base, 'Windows'), ProgramData: path.join(base, 'ProgramData'), USERPROFILE: path.join(base, 'user') };
  const put = (rel, size = 100, ageH = 48) => { const f = path.join(base, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.alloc(size, 1)); const t = (Date.now() - ageH * 3600e3) / 1000; fs.utimesSync(f, t, t); return f; };
  fs.mkdirSync(env.USERPROFILE, { recursive: true });
  return { base, env, put };
}
const OLD = 48;

test('OZ-006 categories: only exact whitelisted roots, browser cache folders only (never cookies or history)', () => {
  const { env, put } = fakePc();
  put('Local/Google/Chrome/User Data/Default/Cache/Cache_Data/f_000001', 10);
  put('Local/Google/Chrome/User Data/Default/Cookies', 10);
  put('Local/Google/Chrome/User Data/Profile 2/GPUCache/data_0', 10);
  put('Local/Google/Chrome/User Data/System Profile/Cache/x', 10);   // not a user profile
  put('Local/Mozilla/Firefox/Profiles/abc.default/cache2/entries/1', 10);
  const roots = browserCacheRoots(env.LOCALAPPDATA).map((r) => path.relative(env.LOCALAPPDATA, r).split(path.sep).join('/'));
  assert.ok(roots.includes('Google/Chrome/User Data/Default/Cache'));
  assert.ok(roots.includes('Google/Chrome/User Data/Profile 2/GPUCache'));
  assert.ok(roots.includes('Mozilla/Firefox/Profiles/abc.default/cache2'));
  assert.ok(!roots.some((r) => /Cookies|History|Login Data|System Profile/.test(r)), roots.join(','));
  const ids = cleanupCategories(env).map((c) => c.id);
  assert.deepEqual(ids, ['temp', 'wintemp', 'dx', 'nvidia', 'amd', 'intel', 'browser', 'thumbs', 'dumps', 'wu', 'recycle']);
});

test('OZ-006 scan is read-only and reports size per category; clean is a dry run by default', async () => {
  const { env, put } = fakePc();
  const a = put('Local/D3DSCache/a/1.bin', 1000, OLD), b = put('Local/NVIDIA/DXCache/x.bin', 2000, OLD), c = put('Local/Temp/old.tmp', 300, OLD), fresh = put('Local/Temp/new.tmp', 50, 1);
  const cl = createCleanup({ env, platform: process.platform, ps: null });
  const r = Object.fromEntries((await cl.scan()).map((x) => [x.id, x]));
  assert.equal(r.dx.bytes, 1000); assert.equal(r.nvidia.bytes, 2000);
  assert.equal(r.temp.bytes, 300, 'temp files younger than 24 h are left alone (an installer may be using them)');
  assert.equal(r.recycle.unsupported, true);
  const dry = await cl.clean(['dx', 'nvidia']);
  assert.equal(dry.every((x) => x.dryRun), true); assert.equal(dry[0].wouldFree, 1000);
  for (const f of [a, b, c, fresh]) assert.ok(fs.existsSync(f), 'dry run deleted ' + f);
});

test('OZ-006 clean frees exactly before-minus-after, skips young temp files, keeps the root folder', async () => {
  const { env, put } = fakePc();
  put('Local/D3DSCache/a/1.bin', 1000, OLD); put('Local/D3DSCache/2.bin', 500, OLD); put('Local/Temp/old.tmp', 300, OLD); const fresh = put('Local/Temp/new.tmp', 50, 1);
  const cl = createCleanup({ env, ps: null });
  const r = Object.fromEntries((await cl.clean(['dx', 'temp'], { dryRun: false })).map((x) => [x.id, x]));
  assert.equal(r.dx.before, 1500); assert.equal(r.dx.after, 0); assert.equal(r.dx.freed, 1500);
  assert.equal(r.temp.freed, 300); assert.ok(fs.existsSync(fresh));
  assert.ok(fs.existsSync(path.join(env.LOCALAPPDATA, 'D3DSCache')), 'the cache root itself stays');
  assert.ok(!fs.existsSync(path.join(env.LOCALAPPDATA, 'D3DSCache', 'a')), 'empty sub-folders go');
  // running it again changes nothing
  const again = await cl.clean(['dx'], { dryRun: false }); assert.equal(again[0].freed, 0);
});

test('OZ-006 thumbnail cache: only thumbcache_*.db / iconcache_*.db, nothing else in Explorer folder', async () => {
  const { env, put } = fakePc();
  const t1 = put('Local/Microsoft/Windows/Explorer/thumbcache_256.db', 400), other = put('Local/Microsoft/Windows/Explorer/ExplorerStartupLog.etl', 70), deep = put('Local/Microsoft/Windows/Explorer/sub/thumbcache_1.db', 5);
  const cl = createCleanup({ env, ps: null });
  const [r] = await cl.clean(['thumbs'], { dryRun: false });
  assert.equal(r.freed, 400); assert.ok(!fs.existsSync(t1)); assert.ok(fs.existsSync(other)); assert.ok(fs.existsSync(deep));
});

test('OZ-006 symlink inside a cache root pointing outside is never followed or emptied', { skip: process.platform === 'win32' && 'needs symlink rights' }, async () => {
  const { base, env, put } = fakePc();
  const victim = put('Documents/important.docx', 777, OLD);
  put('Local/D3DSCache/ok.bin', 10, OLD);
  fs.symlinkSync(path.join(base, 'Documents'), path.join(env.LOCALAPPDATA, 'D3DSCache', 'escape'), 'dir');
  fs.symlinkSync(victim, path.join(env.LOCALAPPDATA, 'D3DSCache', 'file-link.docx'));
  const cl = createCleanup({ env, ps: null });
  const [s] = await cl.scan(['dx']); assert.equal(s.bytes, 10, 'links are not counted');
  const [r] = await cl.clean(['dx'], { dryRun: false });
  assert.equal(r.freed, 10); assert.ok(fs.existsSync(victim), 'file behind the link survived');
  assert.ok(fs.lstatSync(path.join(env.LOCALAPPDATA, 'D3DSCache', 'escape')).isSymbolicLink(), 'the link itself is left too');
});

test('OZ-006 a whitelisted root that is itself a link (junction) is refused', { skip: process.platform === 'win32' && 'needs symlink rights' }, async () => {
  const { base, env, put } = fakePc();
  const victim = put('Documents/keep.txt', 55, OLD);
  fs.mkdirSync(env.LOCALAPPDATA, { recursive: true });
  fs.symlinkSync(path.join(base, 'Documents'), path.join(env.LOCALAPPDATA, 'D3DSCache'), 'dir');
  assert.equal(checkRoot(path.join(env.LOCALAPPDATA, 'D3DSCache')).why, 'link');
  const cl = createCleanup({ env, ps: null });
  const [s] = await cl.scan(['dx']); assert.equal(s.bytes, 0); assert.equal(s.skipped[0].why, 'link');
  await cl.clean(['dx'], { dryRun: false }); assert.ok(fs.existsSync(victim));
});

test('OZ-006 a broken TEMP that points at a drive root or the home folder is refused', async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-home-'));
  assert.equal(checkRoot(path.parse(home).root, { home }).why, 'drive-root');
  assert.equal(checkRoot(home, { home }).why, 'protected');
  assert.equal(checkRoot('relative/dir', { home }).why, 'not-absolute');
  const cl = createCleanup({ env: { TEMP: home }, home, ps: null });
  fs.writeFileSync(path.join(home, 'x.txt'), 'x'); const t = (Date.now() - 72 * 3600e3) / 1000; fs.utimesSync(path.join(home, 'x.txt'), t, t);
  const [r] = await cl.clean(['temp'], { dryRun: false });
  assert.equal(r.before, 0); assert.ok(fs.existsSync(path.join(home, 'x.txt')));
});

test('OZ-006 path containment: .. and sibling prefixes do not count as inside', () => {
  assert.equal(isInside('/a/b', '/a/b/c', 'linux'), true);
  assert.equal(isInside('/a/b', '/a/b', 'linux'), true);
  assert.equal(isInside('/a/b', '/a/bc', 'linux'), false);
  assert.equal(isInside('/a/b', '/a/b/../c', 'linux'), false);
  assert.equal(isInside('C:\\Users\\x\\Temp', 'c:\\users\\X\\temp\\f', 'win32'), true);
  assert.equal(isInside('C:\\Users\\x\\Temp', 'C:\\Users\\x\\Temp2\\f', 'win32'), false);
});

test('OZ-006 recycle bin category uses PowerShell for size and empty (Windows; not verified on real Windows)', async () => {
  const calls = []; let emptied = false; const ps = async (s) => { calls.push(s); if (/Clear-RecycleBin/.test(s)) { emptied = true; return 'OK'; } return emptied ? '0 0' : '5000 3'; };
  const cl = createCleanup({ env: {}, ps });
  const [s] = await cl.scan(['recycle']); assert.equal(s.bytes, 5000); assert.equal(s.files, 3);
  const [r] = await cl.clean(['recycle'], { dryRun: false }); assert.equal(r.freed, 5000);
  assert.ok(calls.some((c) => /Clear-RecycleBin/.test(c)));
});
