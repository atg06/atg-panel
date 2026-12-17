// QA pass: the phone (LAN) token must never reach the PC tools, the PC care routes, the process list or the kill route;
// destructive routes must refuse without an explicit confirm and must never remove a file themselves.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { uiCombined } from './_ui.mjs';
const { startServer } = await import('../src/server.js');

const req = (port, p, { method = 'GET', headers = {}, body } = {}) => new Promise((res) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let b = ''; x.on('data', (c) => (b += c)); x.on('end', () => res([x.statusCode, b])); });
  r.on('error', (e) => res(['ERR', e.message]));
  if (body) r.write(body);
  r.end();
});
const tokenOf = async (port) => (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1];
const stop = (s) => { s.closeAllConnections?.(); s.close(); };

test('OZ-016 LAN token is refused on every PC tools, PC care, monitor, kill and launch route (GET and POST)', async () => {
  const b = await startServer({ port: 0, lan: true });
  const port = b.server.address().port, lanHost = '192.168.1.20:' + port, H = { host: lanHost, 'x-token': b.lanToken, 'content-type': 'application/json' };
  try {
    const routes = ['/api/tools/defaults', '/api/tools/cleanup', '/api/tools/cleanup/run', '/api/tools/recycle', '/api/tools/organize/apply', '/api/tools/organize/undo', '/api/tools/dupes/scan', '/api/tools/storage/scan', '/api/tools/open', '/api/tools/startup/set',
      '/api/pccare/apps', '/api/pccare/apps/uninstall', '/api/pccare/recycle', '/api/pccare/junk', '/api/pccare/junk/admin', '/api/pccare/boost', '/api/pccare/boost/set', '/api/pccare/boost/apply', '/api/pccare/boost/undo', '/api/pccare/health',
      '/api/monitor', '/api/procs/kill', '/api/launch', '/api/gamewatch'];
    for (const p of routes) for (const method of ['GET', 'POST']) {
      const [code] = await req(port, p, { method, headers: H, body: method === 'POST' ? '{"confirm":true,"dryRun":false,"ids":["x"],"paths":["/tmp/x"],"dir":"/tmp","name":"a.exe"}' : undefined });
      assert.ok(code === 403 || code === 404, `${method} ${p} gave ${code} for the phone token`);
    }
  } finally { stop(b.server); }
});

test('OZ-016 destructive PC tools routes need an explicit confirm and never delete on their own', async () => {
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, H = { 'x-token': await tokenOf(port), 'content-type': 'application/json' };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-sec-'));
  const f = path.join(dir, 'keep.jpg'); fs.writeFileSync(f, 'x');
  try {
    const post = (p, o) => req(port, p, { method: 'POST', headers: H, body: JSON.stringify(o) });
    assert.equal((await post('/api/tools/recycle', { paths: [f] }))[0], 400, 'recycle without confirm');
    const r = await post('/api/tools/recycle', { confirm: true, paths: [f, '/', os.homedir(), '/etc/passwd'] });
    for (const x of JSON.parse(r[1]).results || []) assert.equal(x.ok, false, 'a path no scan showed must be refused: ' + x.path);
    assert.ok(fs.existsSync(f));
    assert.equal((await post('/api/tools/organize/apply', { dir }))[0], 400, 'organize without confirm');
    assert.ok(fs.existsSync(f), 'still in place');
    const d = JSON.parse((await post('/api/tools/cleanup/run', { ids: ['temp'], confirm: true }))[1]);
    assert.equal(d.dryRun, true, 'confirm alone (no dryRun:false) is only a dry run');
  } finally { stop(a.server); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('OZ-016 the End program dialog behaves like the other dialogs: Escape closes it, it is announced as a dialog', () => {
  const html = uiCombined();
  const m = html.match(/function dlg\(title, text, okLabel, onOk\) \{[\s\S]*?\n\}/);
  assert.ok(m, 'dlg()');
  assert.match(m[0], /role['"]?,? ?['"]dialog|role="dialog"/, 'role=dialog');
  assert.match(m[0], /Escape/, 'Escape closes it');
});

test('OZ-016 storage map: the leftover tile is not mislabelled as "other folders"', () => {
  const html = uiCombined();
  assert.doesNotMatch(html, /Files in other folders/);
});

test('OZ-016 the old blue :root block is gone and the page has exactly one :root palette (OZ-017: v2 and v3 merged into ui/tokens.css)', () => {
  const html = uiCombined();
  assert.doesNotMatch(html, /--ui-acc:#7aa2ff/, 'old blue palette');
  assert.equal([...html.matchAll(/(^|\n)\s*:root\s*\{/g)].length, 1, 'one :root palette');
  assert.equal([...html.matchAll(/--ui-bg:/g)].length, 1, 'each --ui colour is defined once');
});
