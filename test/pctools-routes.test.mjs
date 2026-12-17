import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
const { startServer } = await import('../src/server.js');

const req = (port, p, { method = 'GET', headers = {}, body } = {}) => new Promise((res) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let b = ''; x.on('data', (c) => (b += c)); x.on('end', () => res([x.statusCode, b])); });
  r.on('error', (e) => res(['ERR', e.message])); if (body) r.write(body); r.end();
});
const tokenOf = async (port) => (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1];

test('OZ-000 PC tools API: needs the main-window token; the phone (LAN) link gets 403 even for reads', async () => {
  const b = await startServer({ port: 0, lan: true });
  const port = b.server.address().port, tok = await tokenOf(port), lanHost = '192.168.1.20:' + port;
  try {
    assert.equal((await req(port, '/api/tools/defaults'))[0], 401);
    assert.equal((await req(port, '/api/tools/defaults', { headers: { host: lanHost, 'x-token': b.lanToken } }))[0], 403);
    assert.equal((await req(port, '/api/tools/drives', { headers: { host: lanHost, 'x-token': b.lanToken } }))[0], 403);
    const [c, body] = await req(port, '/api/tools/defaults', { headers: { 'x-token': tok } }); assert.equal(c, 200); assert.equal(JSON.parse(body).platform, process.platform);
    assert.equal((await req(port, '/api/tools/cleanup', { headers: { 'x-token': tok } }))[0], 200);
  } finally { b.server.closeAllConnections?.(); b.server.close(); }
});
