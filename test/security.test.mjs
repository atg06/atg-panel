import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
const { startServer } = await import('../src/server.js');

const req = (port, p, { method = 'GET', headers = {}, body } = {}) => new Promise((res) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let b = ''; x.on('data', (c) => (b += c)); x.on('end', () => res([x.statusCode, b])); });
  r.on('error', (e) => res(['ERR', e.message]));
  if (body) r.write(body);
  r.end();
});
const tokenOf = async (port) => (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1];
const stop = (s) => { s.closeAllConnections?.(); s.close(); };

test('OZ-000 local mode: Host check, token check, layout and sessions storage', async () => {
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, tok = await tokenOf(port), H = { 'x-token': tok };
  try {
    assert.equal((await req(port, '/'))[0], 200);
    assert.equal((await req(port, '/', { headers: { host: 'evil.com' } }))[0], 403);
    assert.equal((await req(port, '/', { headers: { host: 'evil.com:80' } }))[0], 403);
    assert.equal((await req(port, '/', { headers: { host: '192.168.1.5:' + port } }))[0], 403);
    assert.equal((await req(port, '/api/sensors'))[0], 401);
    assert.equal((await req(port, '/api/sensors', { headers: H }))[0], 200);
    assert.ok([403, 404].includes((await req(port, '/p/abc'))[0]));
    assert.equal((await req(port, '/api/layout', { method: 'POST', headers: H, body: '{"a":1}' }))[0], 200);
    assert.equal((await req(port, '/api/layout', { headers: H }))[1], '{"a":1}');
    assert.equal((await req(port, '/api/layout', { method: 'POST', headers: H, body: '{bad' }))[0], 400);
    assert.equal((await req(port, '/api/layout', { method: 'POST', body: '{}' }))[0], 401);
    assert.equal((await req(port, '/api/sessions', { method: 'POST', headers: H, body: '[{"x":1}]' }))[0], 200);
    assert.equal((await req(port, '/api/sessions', { headers: H }))[1], '[{"x":1}]');
    assert.equal((await req(port, '/api/sessions', { method: 'POST', body: '[]' }))[0], 401);
    assert.equal((await req(port, '/api/procs/kill', { headers: H }))[0], 404, 'there must be no kill endpoint');
    assert.equal((await req(port, '/api/procs/now'))[0], 401);
  } finally { stop(a.server); }
});

test('OZ-000 LAN mode: secret read-only link, phones cannot write, editor stays local', async () => {
  const b = await startServer({ port: 0, lan: true });
  const port = b.server.address().port, tok = await tokenOf(port), lt = b.lanToken;
  const lanHost = '192.168.1.20:' + port; // simulated phone Host header
  try {
    assert.ok(lt && /^[0-9a-f]{32}$/.test(lt));
    assert.equal((await req(port, '/', { headers: { host: 'evil.com' } }))[0], 403);
    assert.ok([403, 404].includes((await req(port, '/', { headers: { host: lanHost } }))[0]), 'editor must not be served on the LAN');
    assert.equal((await req(port, '/p/' + lt, { headers: { host: lanHost } }))[0], 200);
    assert.ok((await req(port, '/p/' + lt, { headers: { host: lanHost } }))[1].includes(lt));
    assert.equal((await req(port, '/p/' + 'a'.repeat(32), { headers: { host: lanHost } }))[0], 404);
    for (const p of ['/api/sensors', '/api/layout', '/api/sessions']) assert.equal((await req(port, p, { headers: { host: lanHost, 'x-token': lt } }))[0], 200, p);
    assert.equal((await req(port, '/api/layout', { method: 'POST', headers: { host: lanHost, 'x-token': lt }, body: '{}' }))[0], 403);
    assert.equal((await req(port, '/api/sessions', { method: 'POST', headers: { host: lanHost, 'x-token': lt }, body: '[]' }))[0], 403);
    assert.equal((await req(port, '/api/layout', { method: 'POST', headers: { 'x-token': tok }, body: '{}' }))[0], 200);
    assert.equal((await req(port, '/p/' + lt, { headers: { host: 'x.evil.com' } }))[0], 403);
    assert.equal((await req(port, '/api/sensors'))[0], 401);
  } finally { stop(b.server); }
});
