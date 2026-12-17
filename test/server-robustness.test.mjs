// Robustness of the HTTP server against bad input, crashes mid-write, signals and busy ports.
// Crash-type tests run the server in a child process so a crash shows up as a dead child, not a dead test runner.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverUrl = new URL('../src/server.js', import.meta.url).href;

const req = (port, p, { method = 'GET', headers = {}, body } = {}) => new Promise((res) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let b = ''; x.setEncoding('utf8'); x.on('data', (c) => (b += c)); x.on('end', () => res([x.statusCode, b])); });
  r.on('error', (e) => res(['ERR', e.message]));
  if (body) r.write(body);
  r.end();
});
const raw = (port, text) => new Promise((res) => {
  const s = net.connect(port, '127.0.0.1', () => s.write(text)); let b = '';
  s.setEncoding('utf8'); s.on('data', (c) => (b += c)); s.on('close', () => res(b)); s.on('error', () => res(b));
  setTimeout(() => s.destroy(), 1500);
});
const tokenOf = async (port) => (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Start the real server in a separate node process; resolves with { child, port, token, alive() }.
async function childServer(opts = {}, env = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-child-'));
  const code = `const { startServer } = await import(${JSON.stringify(serverUrl)}); const a = await startServer(${JSON.stringify(opts)}); console.log('PORT ' + a.server.address().port);`;
  const child = spawn(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, HOME: home, USERPROFILE: home, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; child.stderr.on('data', (d) => (err += d));
  const port = await new Promise((ok, no) => { let out = ''; child.stdout.on('data', (d) => { out += d; const m = /PORT (\d+)/.exec(out); if (m) ok(+m[1]); }); child.on('exit', () => no(new Error('child exited: ' + err))); });
  let exited = false; child.on('exit', () => (exited = true));
  return { child, port, home, token: await tokenOf(port), alive: () => !exited, stderr: () => err };
}

test('OZ-001 server: JSON body "null" or an over-limit body on any POST never crashes the server', async () => {
  const s = await childServer();
  const H = { 'x-token': s.token };
  try {
    const posts = ['/api/notify', '/api/tray', '/api/launch', '/api/procs/kill', '/api/rgb', '/api/fan', '/api/update/install', '/api/overlay/auto', '/api/bench', '/api/helpers/install', '/api/helpers/fps-permission', '/api/media'];
    for (const p of posts) {
      for (const body of ['null', '1', '"x"', '[]', '{"on":null,"confirm":null}', '']) {
        const [code] = await req(s.port, p, { method: 'POST', headers: H, body });
        assert.notEqual(code, 'ERR', `${p} body=${body} got no answer`);
        assert.ok(s.alive(), `server died on POST ${p} with body ${body}: ${s.stderr()}`);
      }
    }
    // over the endpoint's size limit: readBody gives up; the handler must not treat that as an object
    await req(s.port, '/api/notify', { method: 'POST', headers: H, body: 'x'.repeat(5000) });
    await req(s.port, '/api/helpers/install', { method: 'POST', headers: H, body: 'x'.repeat(5000) });
    await wait(100);
    assert.ok(s.alive(), 'server died on an over-limit body: ' + s.stderr());
    assert.equal((await req(s.port, '/api/sensors', { headers: H }))[0], 200);
  } finally { s.child.kill('SIGKILL'); }
});

test('OZ-001 server: malformed request target or bad percent-encoding answers 400 instead of crashing', async () => {
  const s = await childServer();
  try {
    const a = await raw(s.port, 'GET http://[ HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n');
    await wait(100);
    assert.ok(s.alive(), 'unauthenticated malformed URL killed the server: ' + s.stderr());
    assert.match(a, /^HTTP\/1\.1 400/);
    const [code] = await req(s.port, '/api/media/%E0%A4%A?k=' + s.token);
    await wait(100);
    assert.ok(s.alive(), 'bad percent-encoding killed the server: ' + s.stderr());
    assert.equal(code, 400);
    assert.equal((await req(s.port, '/api/sensors', { headers: { 'x-token': s.token } }))[0], 200);
  } finally { s.child.kill('SIGKILL'); }
});

test('OZ-001 server: a write that fails half-way leaves the previous settings file intact and reports an error', async () => {
  const { startServer } = await import('../src/server.js');
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, H = { 'x-token': await tokenOf(port) };
  const dir = path.join(os.homedir(), '.atg-panel');
  const orig = fs.writeFileSync;
  try {
    for (const [p, good] of [['/api/layout', '{"v":1,"name":"eski"}'], ['/api/sessions', '[{"a":1}]'], ['/api/store/games', '{"g":1}']]) {
      assert.equal((await req(port, p, { method: 'POST', headers: H, body: good }))[0], 200);
      const file = path.join(dir, p === '/api/layout' ? 'layout.json' : p === '/api/sessions' ? 'sessions.json' : 'games.json');
      assert.equal(fs.readFileSync(file, 'utf8'), good);
      // simulate a crash / full disk in the middle of the write: half the bytes land, then the write throws
      fs.writeFileSync = function (f, data, ...rest) { const s = String(data); orig.call(fs, f, s.slice(0, s.length >> 1), ...rest); throw Object.assign(new Error('ENOSPC'), { code: 'ENOSPC' }); };
      const [code] = await req(port, p, { method: 'POST', headers: H, body: JSON.stringify({ big: 'y'.repeat(1000) }) });
      fs.writeFileSync = orig;
      assert.equal(fs.readFileSync(file, 'utf8'), good, p + ': the old file must survive a failed write');
      assert.equal(code, 500, p + ': a failed save must not answer ok');
      assert.deepEqual(fs.readdirSync(dir).filter((f) => f.includes('.tmp')), [], 'no temp files left behind');
    }
  } finally { fs.writeFileSync = orig; a.server.closeAllConnections?.(); a.server.close(); }
});

test('OZ-001 server: a corrupt settings file on disk (old crash) is served as null, not as broken JSON', async () => {
  const { startServer } = await import('../src/server.js');
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, H = { 'x-token': await tokenOf(port) };
  try {
    const dir = path.join(os.homedir(), '.atg-panel'); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'alerts.json'), '{"rules":[{"a":');   // truncated
    const [code, body] = await req(port, '/api/store/alerts', { headers: H });
    assert.equal(code, 200);
    assert.equal(body, 'null');
  } finally { a.server.closeAllConnections?.(); a.server.close(); }
});

test('OZ-001 server: concurrent layout writes always leave one complete, valid file', async () => {
  const { startServer } = await import('../src/server.js');
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, H = { 'x-token': await tokenOf(port) };
  try {
    const bodies = Array.from({ length: 25 }, (_, i) => JSON.stringify({ i, pad: 'ş'.repeat(20000 + i) }));
    const rs = await Promise.all(bodies.map((body) => req(port, '/api/layout', { method: 'POST', headers: H, body })));
    assert.ok(rs.every(([c]) => c === 200));
    const disk = fs.readFileSync(path.join(os.homedir(), '.atg-panel', 'layout.json'), 'utf8');
    assert.ok(bodies.includes(disk), 'file on disk is one of the posted bodies, whole');
    assert.equal((await req(port, '/api/layout', { headers: H }))[1], disk, 'memory and disk agree');
  } finally { a.server.closeAllConnections?.(); a.server.close(); }
});

test('OZ-001 server: a UTF-8 character split across two TCP chunks is stored correctly (Turkish text)', async () => {
  const { startServer } = await import('../src/server.js');
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, tok = await tokenOf(port);
  try {
    const body = Buffer.from(JSON.stringify({ name: 'Görünüm ışık ğüşiöç' }), 'utf8');
    const cut = body.indexOf(Buffer.from('ö')) + 1;   // in the middle of the two-byte "ö"
    await new Promise((ok, no) => {
      const r = http.request({ host: '127.0.0.1', port, path: '/api/layout', method: 'POST', headers: { 'x-token': tok, 'content-length': body.length } }, (x) => { x.resume(); x.on('end', ok); });
      r.on('error', no); r.write(body.subarray(0, cut)); setTimeout(() => r.end(body.subarray(cut)), 50);
    });
    const [, got] = await req(port, '/api/layout', { headers: { 'x-token': tok } });
    assert.equal(JSON.parse(got).name, 'Görünüm ışık ğüşiöç');
  } finally { a.server.closeAllConnections?.(); a.server.close(); }
});

test('OZ-001 server: port already in use rejects with EADDRINUSE instead of an uncaught error event', async () => {
  const { startServer } = await import('../src/server.js');
  const blocker = net.createServer(); await new Promise((r) => blocker.listen(0, '127.0.0.1', r));
  try {
    await assert.rejects(startServer({ port: blocker.address().port }), (e) => e.code === 'EADDRINUSE');
  } finally { blocker.close(); }
});

test('OZ-001 server: binds to 127.0.0.1 only unless --lan', async () => {
  const { startServer } = await import('../src/server.js');
  const a = await startServer({ port: 0 });
  try { assert.equal(a.server.address().address, '127.0.0.1'); } finally { a.server.close(); }
});

test('OZ-001 server: PresentMon child is stopped when the server process gets SIGTERM / SIGINT', { skip: process.platform === 'win32' && 'POSIX signals (Windows: not verified)' }, async () => {
  for (const sig of ['SIGTERM', 'SIGINT']) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-pm-'));
    const pidFile = path.join(dir, 'pid'), exe = path.join(dir, 'fakepm.sh');
    fs.writeFileSync(exe, `#!/bin/sh\necho $$ > '${pidFile}'\necho "Application,ProcessID,MsBetweenPresents"\nexec sleep 30\n`, { mode: 0o755 });
    const s = await childServer({ presentmon: exe });
    let pid = null; for (let i = 0; i < 40 && !pid; i++) { await wait(50); try { pid = +fs.readFileSync(pidFile, 'utf8'); } catch {} }
    assert.ok(pid, 'fake PresentMon started');
    s.child.kill(sig);
    await new Promise((r) => (s.alive() ? s.child.on('exit', r) : r()));
    let gone = false; for (let i = 0; i < 40 && !gone; i++) { await wait(50); try { process.kill(pid, 0); } catch { gone = true; } }
    if (!gone) try { process.kill(pid, 'SIGKILL'); } catch {}
    assert.ok(gone, `PresentMon (pid ${pid}) was left running after ${sig}`);
  }
});

test('OZ-001 server: a PresentMon that never prints a newline cannot grow memory without bound', async () => {
  const { lineSplitter } = await import('../src/server.js');
  const lines = []; const feed = lineSplitter((l) => lines.push(l), 1000);
  for (let i = 0; i < 100; i++) feed('x'.repeat(500));          // 50 KB, no newline
  assert.ok(feed.pending() <= 1000, 'buffer is capped');
  feed('\r\nApplication,MsBetweenPresents\nabc\n');
  assert.deepEqual(lines.slice(-2), ['Application,MsBetweenPresents', 'abc']);
});

test('OZ-001 server: an over-limit body gets a 413 answer (not a reset connection) and the server keeps serving', async () => {
  const { startServer } = await import('../src/server.js');
  const a = await startServer({ port: 0 });
  const port = a.server.address().port, H = { 'x-token': await tokenOf(port) };
  try {
    const [code, body] = await req(port, '/api/layout', { method: 'POST', headers: H, body: 'a'.repeat(3.2e6) });
    assert.equal(code, 413, body);
    assert.equal((await req(port, '/api/sensors', { headers: H }))[0], 200);
  } finally { a.server.closeAllConnections?.(); a.server.close(); }
});

test('OZ-001 server: the official atg06 build knows its own repo, so update checks run; ATG_NO_UPDATE_CHECK=1 turns them off', async () => {
  const { APP, appInfo } = await import('../src/server.js');
  assert.equal(APP.owner, 'atg06', 'package.json points at github.com/atg06/atg-panel');
  assert.equal(APP.repo, 'atg-panel');
  assert.deepEqual(appInfo({ version: '1.2.3', repository: { url: 'git+https://github.com/someone/fork-panel.git' } }, {}), { version: '1.2.3', owner: 'someone', repo: 'fork-panel' });
  assert.equal(appInfo({ version: '1.2.3', repository: { url: 'git+https://github.com/atg06/atg-panel.git' } }, { ATG_NO_UPDATE_CHECK: '1' }).owner, null, 'opt-out');
  assert.equal(appInfo({}, {}).owner, null);
});

test('OZ-001 server: FPS permission accepts Turkish / Unicode user names but nothing that can break the PowerShell quoting', async () => {
  const { fpsPermCommand, psQuote } = await import('../src/server.js');
  for (const u of ['Ömer', 'Çağrı Şahin', 'İlknur.Öz', 'gülşen-ışık', 'José', 'user@domain', 'Player_1'])
    assert.equal(fpsPermCommand(u), `Add-LocalGroupMember -SID 'S-1-5-32-559' -Member '${u}' -ErrorAction SilentlyContinue`, u);
  // ASCII and typographic single quotes (PowerShell treats ‘ ’ ‚ ‛ as quotes too), $, `, ;, newlines: refused
  for (const u of ["x'y", 'x\u2019y', 'x\u2018y', 'x\u201Ay', 'x\u201By', 'a$b', 'a`b', 'a;b', 'a\nb', 'a"b', '', 'x'.repeat(65)])
    assert.equal(fpsPermCommand(u), null, JSON.stringify(u));
  assert.equal(psQuote("C:\\Users\\O'Neil\u2019s\\x"), "C:\\Users\\O''Neil\u2019\u2019s\\x");
});
