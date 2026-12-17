import './_env.mjs';
import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
const { startServer } = await import('../src/server.js');

const body = Buffer.from('MZ fake presentmon');
const good = crypto.createHash('sha256').update(body).digest('hex');
function fakeGithub(digest) {
  const srv = http.createServer((q, s) => {
    if (q.url.endsWith('/releases/latest')) {
      const port = srv.address().port; s.setHeader('content-type', 'application/json');
      return s.end(JSON.stringify({ tag_name: 'v9.9.9', assets: [{ name: 'PresentMon-9.9.9-x64.exe', size: body.length, digest, browser_download_url: `http://127.0.0.1:${port}/dl/PresentMon-9.9.9-x64.exe` }] }));
    }
    s.end(body);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}
const req = (port, p, { method = 'GET', headers = {}, body: b } = {}) => new Promise((res, rej) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let d = ''; x.on('data', (c) => (d += c)); x.on('end', () => res([x.statusCode, d])); }); r.on('error', rej); if (b) r.write(b); r.end();
});
const tokenOf = async (port) => (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1];
const waitFor = async (f, ms = 5000) => { const t0 = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t0 > ms) throw new Error('timeout'); await new Promise((r) => setTimeout(r, 40)); } };

test('OZ-000 helper install: LAN token and foreign Host are refused, confirmation is required, nothing downloads before it', async () => {
  process.env.ATG_HELPERS_TEST = '1'; process.env.ATG_TOOLS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'atgh-'));
  const gh = await fakeGithub('sha256:' + good); process.env.ATG_GH_API_TEST = `http://127.0.0.1:${gh.address().port}`;
  const b = await startServer({ port: 0, lan: true }); const port = b.server.address().port, tok = await tokenOf(port), lt = b.lanToken, lanHost = '192.168.1.20:' + port;
  try {
    for (const p of ['/api/helpers/status', '/api/helpers/plan?which=presentmon', '/api/diag']) {
      assert.equal((await req(port, p, { headers: { host: lanHost, 'x-token': lt } }))[0], 403, 'LAN token must not reach ' + p);
      assert.equal((await req(port, p))[0], 401, 'no token: ' + p);
      assert.equal((await req(port, p, { headers: { host: 'evil.example', 'x-token': tok } }))[0], 403, 'foreign Host: ' + p);
    }
    for (const p of ['/api/helpers/install', '/api/helpers/start-lhm']) assert.equal((await req(port, p, { method: 'POST', headers: { host: lanHost, 'x-token': lt }, body: '{"which":"presentmon","confirm":true}' }))[0], 403, p);
    const H = { 'x-token': tok };
    assert.equal((await req(port, '/api/helpers/install', { method: 'POST', headers: H, body: '{"which":"presentmon"}' }))[0], 400, 'no confirm -> 400');
    assert.ok(!fs.existsSync(path.join(process.env.ATG_TOOLS_DIR, 'presentmon')), 'nothing downloaded before confirmation');
    assert.equal((await req(port, '/api/helpers/install', { method: 'POST', headers: H, body: '{"which":"../evil","confirm":true}' }))[0], 400);
    const plan = JSON.parse((await req(port, '/api/helpers/plan?which=presentmon', { headers: H }))[1]);
    assert.equal(plan.ok, true); assert.equal(plan.plan.sha256, good); assert.equal(plan.plan.size, body.length); assert.match(plan.plan.url, /PresentMon-9\.9\.9-x64\.exe$/);
    // confirmed install with a matching hash
    assert.equal((await req(port, '/api/helpers/install', { method: 'POST', headers: H, body: '{"which":"presentmon","confirm":true}' }))[0], 202);
    const st = await waitFor(async () => { const s = JSON.parse((await req(port, '/api/helpers/status', { headers: H }))[1]); return ['done', 'error'].includes(s.tools.presentmon.state) ? s : null; });
    assert.equal(st.tools.presentmon.state, 'done'); assert.equal(st.tools.presentmon.installed, true);
    const tj = JSON.parse(fs.readFileSync(path.join(process.env.ATG_TOOLS_DIR, 'tools.json'), 'utf8')); assert.equal(fs.readFileSync(tj.presentmon).toString(), body.toString());
    // diagnostics come back with a code per check
    const d = JSON.parse((await req(port, '/api/diag', { headers: H }))[1]); assert.ok(d.checks.find((c) => c.id === 'presentmon') && d.checks.find((c) => c.id === 'lhm'));
  } finally { b.server.close(); gh.close(); }
});

test('OZ-000 helper install: wrong hash is refused with a code and the file is deleted', async () => {
  process.env.ATG_HELPERS_TEST = '1'; process.env.ATG_TOOLS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'atgh-'));
  const gh = await fakeGithub('sha256:' + 'b'.repeat(64)); process.env.ATG_GH_API_TEST = `http://127.0.0.1:${gh.address().port}`;
  const b = await startServer({ port: 0 }); const port = b.server.address().port, H = { 'x-token': await tokenOf(port) };
  try {
    await req(port, '/api/helpers/install', { method: 'POST', headers: H, body: '{"which":"presentmon","confirm":true}' });
    const s = await waitFor(async () => { const s = JSON.parse((await req(port, '/api/helpers/status', { headers: H }))[1]); return s.tools.presentmon.state === 'error' ? s : null; });
    assert.equal(s.tools.presentmon.code, 'hash_mismatch'); assert.equal(s.tools.presentmon.installed, false);
    assert.deepEqual(fs.readdirSync(path.join(process.env.ATG_TOOLS_DIR, 'presentmon')), []);
  } finally { b.server.close(); gh.close(); }
});

test('OZ-000 helper install: refused (declined release lookup) gives a code; outside Windows without the test flag it is "windows_only"', async () => {
  process.env.ATG_HELPERS_TEST = '1'; process.env.ATG_TOOLS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'atgh-'));
  const dead = http.createServer((q, s) => { s.statusCode = 404; s.end('no'); }); await new Promise((r) => dead.listen(0, '127.0.0.1', r)); process.env.ATG_GH_API_TEST = `http://127.0.0.1:${dead.address().port}`;
  const b = await startServer({ port: 0 }); const port = b.server.address().port, H = { 'x-token': await tokenOf(port) };
  try {
    await req(port, '/api/helpers/install', { method: 'POST', headers: H, body: '{"which":"lhm","confirm":true}' });
    const s = await waitFor(async () => { const s = JSON.parse((await req(port, '/api/helpers/status', { headers: H }))[1]); return s.tools.lhm.state === 'error' ? s : null; });
    assert.equal(s.tools.lhm.code, 'lookup_failed');
    delete process.env.ATG_HELPERS_TEST;
    if (process.platform !== 'win32') { const r = JSON.parse((await req(port, '/api/helpers/plan?which=lhm', { headers: H }))[1]); assert.equal(r.code, 'windows_only'); assert.equal((await req(port, '/api/helpers/install', { method: 'POST', headers: H, body: '{"which":"lhm","confirm":true}' }))[0], 400); }
  } finally { b.server.close(); dead.close(); }
});
