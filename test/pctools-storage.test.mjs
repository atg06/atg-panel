import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { scanTree, treeView, listDrives, canRecycle, recycleScript, createToolsApi, findDuplicates } from '../src/pctools.js';

function tree() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-sto-'));
  const put = (rel, size) => { const f = path.join(base, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.alloc(size, rel.length)); return f; };
  return { base, put };
}

test('OZ-007 storage: folder sizes add up, largest files come first, links are not followed', async () => {
  const { base, put } = tree();
  put('Games/a.pak', 5000); put('Games/Mods/b.pak', 3000); put('Videos/c.mp4', 9000); put('small.txt', 10);
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-out-')); fs.writeFileSync(path.join(outside, 'huge.bin'), Buffer.alloc(50000));
  if (process.platform !== 'win32') fs.symlinkSync(outside, path.join(base, 'link'), 'dir');
  const t = await scanTree(base);
  assert.equal(t.bytes, 17010); assert.equal(t.files, 4);
  const v = treeView(t, base);
  assert.deepEqual(v.children.map((c) => [c.name, c.size]), [['Videos', 9000], ['Games', 8000]]);
  assert.equal(v.largest[0].size, 9000); assert.ok(!v.largest.some((f) => /huge/.test(f.path)));
  const g = treeView(t, path.join(base, 'Games')); assert.equal(g.size, 8000); assert.equal(g.parent, t.root); assert.equal(g.children[0].name, 'Mods');
  assert.equal(treeView(t, path.join(base, 'nope')), null);
});

test('OZ-007 storage scan refuses a root that is a link', { skip: process.platform === 'win32' }, async () => {
  const { base } = tree(); const l = base + '-lnk'; fs.symlinkSync(base, l, 'dir');
  await assert.rejects(scanTree(l), /not-dir/);
});

test('OZ-007 drives: total, free and used from statfs (injected)', () => {
  const d = listDrives({ platform: 'win32', exists: (p) => p === 'C:\\' || p === 'D:\\', statfs: (p) => ({ bsize: 4096, blocks: p === 'C:\\' ? 1000 : 2000, bavail: 250 }) });
  assert.deepEqual(d.map((x) => [x.name, x.totalBytes, x.freeBytes, x.usedBytes]), [['C:', 4096000, 1024000, 3072000], ['D:', 8192000, 1024000, 7168000]]);
  assert.ok(listDrives().length >= 1, 'this machine has at least one drive');
});

test('OZ-007 recycle: only paths a scan showed, never drive roots, home, Users or the Windows folder', () => {
  const home = 'C:\\Users\\atg', env = { SystemRoot: 'C:\\Windows', ProgramFiles: 'C:\\Program Files' };
  const allowed = new Set(['c:\\', 'c:\\users\\atg', 'c:\\users', 'c:\\windows\\system32\\x.dll', 'c:\\program files']);
  const o = { allowed, home, env, platform: 'win32' };
  assert.equal(canRecycle('D:\\Games\\big.iso', o), 'not-scanned');
  assert.equal(canRecycle('C:\\', o), 'drive-root');
  assert.equal(canRecycle('C:\\Users\\ATG', o), 'protected');
  assert.equal(canRecycle('C:\\Users', o), 'protected');
  assert.equal(canRecycle('C:\\Program Files', o), 'protected');
  assert.equal(canRecycle('C:\\Windows\\System32\\x.dll', o), 'protected');
  assert.equal(canRecycle('relative\\x', o), 'not-absolute');
  assert.equal(canRecycle('C:\\Users\\atg\\..\\..\\Windows\\System32\\x.dll', o), 'protected', 'dot-dot is resolved before the check');
});

test('OZ-007 recycle script: the path reaches PowerShell only as base64 and uses the Recycle Bin', () => {
  const evil = "C:\\x'; Remove-Item C:\\ -Recurse; '.txt";
  const s = recycleScript(evil);
  assert.ok(!s.includes('Remove-Item'), 'the path text is not spliced into the script');
  assert.ok(s.includes(Buffer.from(evil, 'utf8').toString('base64')));
  assert.match(s, /SendToRecycleBin/); assert.match(s, /AllDialogs/); assert.match(s, /NOBIN/);
  assert.doesNotMatch(s, /DeletePermanently/);
});

// drive the HTTP handler the way server.js does
async function api(handler) {
  const srv = http.createServer((req, res) => handler(req, res, new URL(req.url, 'http://x')));
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const call = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${port}/api/tools/${p}`, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); return { code: r.status, j: await r.json() }; };
  return { call, close: () => srv.close() };
}
const waitJob = async (call, kind) => { for (let i = 0; i < 100; i++) { const r = await call('GET', kind + '/job'); if (r.j.state !== 'running') return r.j; await new Promise((ok) => setTimeout(ok, 30)); } throw new Error('job never ended'); };

test('OZ-007 HTTP: scan -> view -> recycle needs confirmation and only takes scanned paths', async () => {
  const { base, put } = tree(); const big = put('big.iso', 4000), realBig = fs.realpathSync(big); put('keep/x.txt', 5);
  const binned = []; const recycler = async (p) => { binned.push(p); fs.rmSync(p, { recursive: true }); return { ok: true }; };
  const { call, close } = await api(createToolsApi({ platform: process.platform, recycler, ps: null, dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'atg-d-')) }));
  try {
    assert.equal((await call('POST', 'storage/scan', { path: 'relative' })).code, 400);
    assert.equal((await call('POST', 'storage/scan', { path: base })).code, 202);
    const j = await waitJob(call, 'storage'); assert.equal(j.state, 'done'); assert.equal(j.result.bytes, 4005);
    const v = (await call('GET', 'storage/view?path=' + encodeURIComponent(base))).j; assert.equal(v.largest[0].path, realBig);
    assert.equal((await call('POST', 'recycle', { paths: [big] })).code, 400, 'no confirm, no delete');
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-x-')) + '/secret.txt'; fs.writeFileSync(outside, 's');
    const r = (await call('POST', 'recycle', { paths: [outside, realBig], confirm: true })).j;
    assert.equal(r.results[0].error, 'not-scanned'); assert.ok(fs.existsSync(outside));
    assert.equal(r.results[1].ok, true); assert.deepEqual(binned, [realBig]);
    const again = (await call('POST', 'recycle', { paths: [realBig], confirm: true })).j; assert.equal(again.results[0].ok, false, 'a path is binned once');
    assert.equal((await call('GET', 'nope')).code, 404);
  } finally { close(); }
});

test('OZ-007 HTTP: cleanup run without confirm is a dry run', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-c-')); const f = path.join(base, 'Local', 'D3DSCache', 'a.bin'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.alloc(64));
  const { call, close } = await api(createToolsApi({ env: { LOCALAPPDATA: path.join(base, 'Local') }, ps: null, recycler: null }));
  try {
    const s = (await call('POST', 'cleanup/scan', { ids: ['dx'] })).j; assert.equal(s.results[0].bytes, 64);
    assert.equal((await call('POST', 'cleanup/run', { ids: [] })).code, 400);
    const d = (await call('POST', 'cleanup/run', { ids: ['dx'], dryRun: false })).j; assert.equal(d.dryRun, true); assert.ok(fs.existsSync(f));
    const r = (await call('POST', 'cleanup/run', { ids: ['dx'], dryRun: false, confirm: true })).j; assert.equal(r.dryRun, false); assert.equal(r.freed, 64); assert.ok(!fs.existsSync(f));
    assert.equal((await call('POST', 'recycle', { paths: [base], confirm: true })).j.error, 'windows-only');
  } finally { close(); }
});

test('OZ-009 duplicates: size, then partial hash, then full hash; hard links and different tails are not duplicates', async () => {
  const { base, put } = tree();
  const A = Buffer.alloc(300000, 7); const B = Buffer.from(A); B[150000] = 9;   // same size, same head and tail, different middle
  fs.writeFileSync(path.join(base, 'a1.bin'), A); fs.mkdirSync(path.join(base, 'sub')); fs.writeFileSync(path.join(base, 'sub', 'a2.bin'), A); fs.writeFileSync(path.join(base, 'b.bin'), B);
  const C = Buffer.alloc(300000, 7); C[299999] = 1; fs.writeFileSync(path.join(base, 'c.bin'), C);   // differs in the tail only
  put('s1.txt', 2000); put('s2.txt', 2000);                                                         // small identical files
  fs.linkSync(path.join(base, 'a1.bin'), path.join(base, 'hard.bin'));
  if (process.platform !== 'win32') fs.symlinkSync(path.join(base, 'a1.bin'), path.join(base, 'sym.bin'));
  const r = await findDuplicates(base, { minSize: 1000 });
  const groups = r.groups.map((g) => g.files.map((f) => path.basename(f.path)).sort().join(','));
  assert.equal(r.groups.length, 2, groups.join(' | '));
  assert.ok(groups.some((g) => /^a1\.bin,a2\.bin$|^a2\.bin,hard\.bin$/.test(g)), groups.join(' | '));
  assert.ok(groups.includes('s1.txt,s2.txt'));
  assert.equal(r.wasted, 300000 + 2000);
  const r2 = await findDuplicates(base, { minSize: 5000 }); assert.equal(r2.groups.length, 1);
});
