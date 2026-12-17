// tools/fetch-tools.mjs: offline behaviour, re-runs, and tools.json safety (fake local GitHub, never the internet).
import './_env.mjs';
import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import net from 'node:net'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
import { main, plan } from '../tools/fetch-tools.mjs';

const body = Buffer.from('MZ fake presentmon');
const sha = crypto.createHash('sha256').update(body).digest('hex');
const zip = Buffer.concat([Buffer.from('PK\x05\x06', 'latin1'), Buffer.alloc(18)]);   // a real, empty zip so the Windows unpacker accepts it
const zsha = crypto.createHash('sha256').update(zip).digest('hex');
// Fake GitHub: PresentMon (exe) and LibreHardwareMonitor (zip). `delay` slows one repo's lookup; `fail` makes one repo's lookup 404.
function serve({ delay = {}, fail = [] } = {}) {
  const srv = http.createServer((q, s) => {
    const port = srv.address().port;
    const send = (rel) => { s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(rel)); };
    if (q.url.includes('/PresentMon/releases/latest')) {
      if (fail.includes('presentmon')) { s.statusCode = 404; return s.end('{}'); }
      return setTimeout(() => send({ tag_name: 'v9', assets: [{ name: 'PresentMon-9.9.9-x64.exe', size: body.length, digest: 'sha256:' + sha, browser_download_url: `http://127.0.0.1:${port}/dl/pm` }] }), delay.presentmon || 0);
    }
    if (q.url.includes('/LibreHardwareMonitor/releases/latest')) {
      if (fail.includes('lhm')) { s.statusCode = 404; return s.end('{}'); }
      return setTimeout(() => send({ tag_name: 'v1', assets: [{ name: 'LibreHardwareMonitor.zip', size: zip.length, digest: 'sha256:' + zsha, browser_download_url: `http://127.0.0.1:${port}/dl/lhm` }] }), delay.lhm || 0);
    }
    if (q.url === '/dl/pm') return s.end(body);
    if (q.url === '/dl/lhm') return s.end(zip);
    s.statusCode = 404; s.end('{}');
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}
const stop = (srv) => { srv.close(); srv.closeAllConnections(); };
const envFor = (srv) => ({ ATG_GH_API_TEST: `http://127.0.0.1:${srv.address().port}` });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'atgf-'));
const readJson = (d) => JSON.parse(fs.readFileSync(path.join(d, 'tools.json'), 'utf8'));
async function closedPort() { const s = net.createServer(); await new Promise((r) => s.listen(0, '127.0.0.1', r)); const p = s.address().port; await new Promise((r) => s.close(r)); return p; }

test('OZ-003 offline: lookup failure has code lookup_failed (the UI shows "offline?"), not a bare TypeError', async () => {
  const env = { ATG_GH_API_TEST: `http://127.0.0.1:${await closedPort()}` };
  await assert.rejects(main(['--only', 'presentmon', '--yes', '--dir', tmp()], env), (e) => e.code === 'lookup_failed');
  await assert.rejects(plan('presentmon', env), (e) => e.code === 'lookup_failed');
});
test('OZ-003 connection lost during the download: code download_failed and no .part file left behind', async () => {
  const srv = http.createServer((q, s) => {
    if (q.url.endsWith('/releases/latest')) { s.setHeader('content-type', 'application/json'); return s.end(JSON.stringify({ tag_name: 'v9', assets: [{ name: 'PresentMon-9.9.9-x64.exe', size: 100000, digest: 'sha256:' + sha, browser_download_url: `http://127.0.0.1:${srv.address().port}/dl/pm` }] })); }
    s.writeHead(200, { 'content-length': '100000' }); s.write(Buffer.alloc(1000)); setTimeout(() => s.socket.destroy(), 50);   // half the file, then the line drops
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const d = tmp();
  try { await assert.rejects(main(['--only', 'presentmon', '--yes', '--dir', d], envFor(srv)), (e) => e.code === 'download_failed'); } finally { stop(srv); }
  assert.deepEqual(fs.readdirSync(path.join(d, 'presentmon')), []);
});
test('OZ-003 a corrupt or non-object tools.json does not break a new download (it is replaced)', async () => {
  for (const junk of ['{"presentmon": "C:\\\\x', 'null', '[1,2]']) {
    const srv = await serve(); const d = tmp(); fs.writeFileSync(path.join(d, 'tools.json'), junk);
    let r; try { r = await main(['--only', 'presentmon', '--yes', '--dir', d], envFor(srv)); } finally { stop(srv); }
    assert.ok(fs.existsSync(r.presentmon), junk); assert.equal(readJson(d).presentmon, r.presentmon);
  }
});
test('OZ-003 re-running is idempotent: same file, one tools.json entry, no leftovers', async () => {
  const srv = await serve(); const d = tmp();
  const a = await main(['--only', 'presentmon', '--yes', '--dir', d], envFor(srv));
  const b = await main(['--only', 'presentmon', '--yes', '--dir', d], envFor(srv)); stop(srv);
  assert.equal(a.presentmon, b.presentmon); assert.deepEqual(fs.readdirSync(path.join(d, 'presentmon')), ['PresentMon-9.9.9-x64.exe']);
  assert.deepEqual(Object.keys(readJson(d)), ['presentmon']); assert.deepEqual(fs.readdirSync(d).filter((f) => f !== 'presentmon'), ['tools.json']);
});
test('OZ-003 two installs at the same time (Helpers page) both end up in tools.json', async () => {
  const srv = await serve({ delay: { lhm: 300 } }); const d = tmp();
  fs.writeFileSync(path.join(d, 'tools.json'), JSON.stringify({ electron: 'C:\\keep\\electron.exe' }));
  await Promise.all([main(['--only', 'lhm', '--yes', '--dir', d], envFor(srv)), main(['--only', 'presentmon', '--yes', '--dir', d], envFor(srv))]); stop(srv);
  const j = readJson(d);
  assert.ok(j.presentmon && fs.existsSync(j.presentmon), 'presentmon path lost: ' + JSON.stringify(j)); assert.ok('lhm' in j); assert.equal(j.electron, 'C:\\keep\\electron.exe');
});
test('OZ-003 when a later tool fails, the tools already downloaded are still saved in tools.json', async () => {
  const srv = await serve({ fail: ['lhm'] }); const d = tmp();
  // "all tools" order is presentmon, lhm, ...: presentmon succeeds, then the lhm lookup fails.
  await assert.rejects(main(['--yes', '--dir', d], envFor(srv)), (e) => e.code === 'lookup_failed'); stop(srv);
  assert.ok(fs.existsSync(path.join(d, 'tools.json')), 'tools.json not written'); assert.ok(fs.existsSync(readJson(d).presentmon));
});
