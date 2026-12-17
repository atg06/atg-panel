// Command-line flags of bin/atg-panel.js: run the real program as a child process (temp HOME, --no-open, never a window).
import './_env.mjs';
import test from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import net from 'node:net'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin', 'atg-panel.js');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

// Runs the CLI; resolves when it exits, or (if `until` matches stdout) kills it once the line appears.
function run(args, { until = null, ms = 8000 } = {}) {
  return new Promise((resolve) => {
    const c = spawn(process.execPath, [bin, ...args], { env: { ...process.env, ATG_BROWSER: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '', done = false;
    const finish = (code) => { if (done) return; done = true; clearTimeout(t); resolve({ code, out, err }); };
    const t = setTimeout(() => { c.kill(); finish('timeout'); }, ms);
    c.stdout.on('data', (d) => { out += d; if (until && until.test(out)) { c.kill(); finish('matched'); } });
    c.stderr.on('data', (d) => { err += d; });
    c.on('exit', (code) => finish(code));
  });
}

test('OZ-003 --version and -v print package.json version and exit 0 without starting the server', async () => {
  for (const f of ['--version', '-v']) {
    const r = await run([f]);
    assert.equal(r.code, 0, f + ' exit code'); assert.equal(r.out.trim(), 'atg-panel ' + pkg.version); assert.doesNotMatch(r.out, /http:\/\//);
  }
});
test('OZ-003 --help lists every documented flag and exits 0', async () => {
  const r = await run(['--help']);
  assert.equal(r.code, 0);
  for (const f of ['--window', '--edit', '--browser', '--browser-path', '--fullscreen', '--kiosk', '--exit-on-close', '--port', '--no-open', '--presentmon', '--presentmon-args', '--lhm', '--lan', '--overlay', '--no-auto', '--version', '--help']) assert.match(r.out, new RegExp('^  ' + f + '\\b', 'm'), f);
});
test('OZ-003 unknown flag is an error (exit 2), not silently ignored', async () => {
  const r = await run(['--prot', '5000', '--no-open']);
  assert.equal(r.code, 2); assert.match(r.err, /unknown option.*--prot/);
});
test('OZ-003 bad --port values are rejected with a clear message, no stack trace', async () => {
  for (const v of ['abc', '99999', '-5', '1.5', '']) {
    const r = await run(['--port', v, '--no-open']);
    assert.equal(r.code, 2, 'value ' + JSON.stringify(v)); assert.match(r.err, /--port must be a whole number/); assert.doesNotMatch(r.err, /at .*\(|RangeError/);
  }
});
test('OZ-003 value flag without a value is an error', async () => {
  for (const a of [['--port'], ['--port', '--no-open'], ['--no-open', '--lhm']]) {
    const r = await run(a);
    assert.equal(r.code, 2, a.join(' ')); assert.match(r.err, /needs a value/);
  }
});
test('OZ-003 --port that is already in use: friendly error, exit 1, no unhandled EADDRINUSE', async () => {
  const blocker = net.createServer(); await new Promise((r) => blocker.listen(0, '127.0.0.1', r));
  const p = blocker.address().port;
  const r = await run(['--port', String(p), '--no-open']);
  blocker.close();
  assert.equal(r.code, 1); assert.match(r.err, new RegExp('port ' + p + ' is already in use')); assert.doesNotMatch(r.err, /Unhandled 'error' event/);
});
test('OZ-003 --port <free n> --no-open starts the server on exactly that port', async () => {
  const s = net.createServer(); await new Promise((r) => s.listen(0, '127.0.0.1', r)); const p = s.address().port; await new Promise((r) => s.close(r));
  const r = await run(['--port', String(p), '--no-open', '--no-auto'], { until: /ATG Panel: http/ });
  assert.equal(r.code, 'matched', r.err); assert.match(r.out, new RegExp('ATG Panel: http://127\\.0\\.0\\.1:' + p + '/'));
});
test('OZ-003 --port 0 picks any free port; --presentmon-args values that start with -- are accepted', async () => {
  const r = await run(['--port', '0', '--no-open', '--no-auto', '--presentmon-args', '--output_stdout  --no_csv', '--window'], { until: /ATG Panel: http/ });
  assert.equal(r.code, 'matched', r.err); assert.match(r.out, /ATG Panel: http:\/\/127\.0\.0\.1:\d+\//);
});
