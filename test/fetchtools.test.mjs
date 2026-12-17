import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
import { pickAsset, TOOLS, apiBase, main } from '../tools/fetch-tools.mjs';

const body = Buffer.from('MZ fake presentmon');
const good = crypto.createHash('sha256').update(body).digest('hex');
function serve(digest, extra = {}) {
  const srv = http.createServer((q, s) => {
    if (q.url.endsWith('/releases/latest')) { const port = srv.address().port; s.setHeader('content-type', 'application/json');
      return s.end(JSON.stringify({ tag_name: 'v9.9.9', assets: [{ name: 'PresentMon-9.9.9-x64.exe', size: body.length, digest, browser_download_url: `http://127.0.0.1:${port}/dl/PresentMon-9.9.9-x64.exe`, ...extra }, { name: 'PresentMon-v9.9.9.msi', size: 1, browser_download_url: 'x' }] })); }
    s.end(body);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}
test('OZ-000 asset picked by pattern, real-origin check', () => {
  const rel = { tag_name: 'v1', assets: [{ name: 'a.msi', browser_download_url: 'x' }, { name: 'PresentMon-2.5.1-x64.exe', size: 5, digest: 'sha256:' + good, browser_download_url: 'https://github.com/GameTechDev/PresentMon/releases/download/v1/PresentMon-2.5.1-x64.exe' }] };
  const a = pickAsset(rel, TOOLS.presentmon); assert.equal(a.name, 'PresentMon-2.5.1-x64.exe'); assert.equal(a.sha256, good);
  rel.assets[1].browser_download_url = 'https://evil.example/PresentMon-2.5.1-x64.exe'; assert.throws(() => pickAsset(rel, TOOLS.presentmon), /Unexpected download URL/);
});
test('OZ-000 api override only for loopback http', () => {
  assert.equal(apiBase({}), 'https://api.github.com'); assert.throws(() => apiBase({ ATG_GH_API_TEST: 'http://evil.example' })); assert.throws(() => apiBase({ ATG_GH_API_TEST: 'https://127.0.0.1' }));
});
test('OZ-000 download + matching hash is kept', async () => {
  const srv = await serve('sha256:' + good); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'atgt-'));
  const r = await main(['--only', 'presentmon', '--yes', '--dir', dir], { ATG_GH_API_TEST: `http://127.0.0.1:${srv.address().port}` });
  srv.close(); srv.closeAllConnections(); assert.ok(fs.existsSync(r.presentmon)); assert.equal(fs.readFileSync(r.presentmon).toString(), body.toString());
  assert.ok(JSON.parse(fs.readFileSync(path.join(dir, 'tools.json'), 'utf8')).presentmon);
});
test('OZ-000 hash mismatch deletes the file and fails', async () => {
  const srv = await serve('sha256:' + 'a'.repeat(64)); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'atgt-'));
  await assert.rejects(main(['--only', 'presentmon', '--yes', '--dir', dir], { ATG_GH_API_TEST: `http://127.0.0.1:${srv.address().port}` }), /does NOT match/);
  srv.close(); srv.closeAllConnections(); assert.deepEqual(fs.readdirSync(path.join(dir, 'presentmon')), []);
});
test('OZ-000 without --yes and no terminal nothing is downloaded', async () => {
  const srv = await serve('sha256:' + good); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'atgt-'));
  const r = await main(['--only', 'presentmon', '--dir', dir], { ATG_GH_API_TEST: `http://127.0.0.1:${srv.address().port}` });
  srv.close(); srv.closeAllConnections(); assert.deepEqual(r, {}); assert.ok(!fs.existsSync(path.join(dir, 'presentmon')));
});
