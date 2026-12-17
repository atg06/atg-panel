// tools/make-portable.mjs: the folder it builds must actually run, and must contain every file the server loads at runtime.
import './_env.mjs';
import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync, spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('OZ-003 portable folder: runs with its own node.exe and has the runtime helper scripts (tools/)', async () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'atgp-')), 'atg-panel-portable');
  // A finished earlier build may already sit in dist/ (that is fine); what must not happen is this run touching it.
  const repoOut = path.join(root, 'dist', 'atg-panel-portable'), mt = () => (fs.existsSync(repoOut) ? fs.statSync(repoOut).mtimeMs : null), before = mt(), repoFiles = () => (fs.existsSync(repoOut) ? fs.readdirSync(repoOut).sort().join('|') : null), listBefore = repoFiles();
  // This test's own node binary stands in for the Windows node.exe.
  const r = spawnSync(process.execPath, [path.join(root, 'tools', 'make-portable.mjs'), process.execPath, out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['node.exe', 'ATG Panel.bat', 'bin/atg-panel.js', 'src/server.js', 'ui/index.html', 'ui/tokens.css', 'ui/app.css', 'ui/app.js', 'package.json', 'LICENSE', 'THIRD-PARTY.md',
    'tools/fetch-tools.mjs', 'tools/toast.ps1', 'tools/tray.ps1', 'tools/grant.ps1', 'tools/fan.ps1', 'tools/sensor-service.ps1', 'tools/stop-panel.ps1']) assert.ok(fs.existsSync(path.join(out, f)), 'missing ' + f);
  assert.ok(!fs.existsSync(path.join(out, 'assets', 'screens')), 'README screenshots are not needed at runtime');
  assert.ok(mt() === before && repoFiles() === listBefore, 'must not write into the repo when an output folder is given');
  // GNU tar has no zip writer but exits 0 with "-a -f x.zip": a tar file named .zip must not be left (or announced) as a zip.
  if (fs.existsSync(out + '.zip')) assert.equal(fs.readFileSync(out + '.zip').subarray(0, 2).toString(), 'PK', 'a .zip that is not a zip');
  if (!/^PK/.test(fs.existsSync(out + '.zip') ? fs.readFileSync(out + '.zip').subarray(0, 2).toString() : '')) assert.match(r.stdout, /Zip not created/);
  const v = spawnSync(path.join(out, 'node.exe'), [path.join(out, 'bin', 'atg-panel.js'), '--version'], { encoding: 'utf8' });
  assert.equal(v.stdout.trim(), 'atg-panel ' + pkg.version);
  // Start the portable copy for real and ask its server for the page.
  const c = spawn(path.join(out, 'node.exe'), [path.join(out, 'bin', 'atg-panel.js'), '--port', '0', '--no-open', '--no-auto'], { cwd: out, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    const url = await new Promise((res, rej) => { let s = ''; const t = setTimeout(() => rej(new Error('no start: ' + s)), 8000); c.stdout.on('data', (d) => { s += d; const m = /ATG Panel: (http:\S+)/.exec(s); if (m) { clearTimeout(t); res(m[1]); } }); });
    const page = await fetch(url); assert.equal(page.status, 200); assert.match(await page.text(), /<html/i);
  } finally { c.kill(); }
});
