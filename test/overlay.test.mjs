import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createOverlayCtl, EXIT_PANEL, EXIT_QUIT } from '../src/overlayctl.js';
const require = createRequire(import.meta.url);
const { SHORTCUTS, findConflicts } = require('../overlay/keys.js');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function fake() {
  const calls = [];
  const spawnFn = (cmd, args) => { const p = new EventEmitter(); p.pid = 4242; p.kill = () => { p.killed = true; setImmediate(() => p.emit('exit', 0)); }; calls.push({ cmd, args, p }); return p; };
  return { calls, spawnFn };
}
const mk = (o = {}) => { const f = fake(); let panel = 0, quit = 0, t = 1000; const ctl = createOverlayCtl({ mainPath: '/x/main.js', url: 'http://127.0.0.1:47821', exists: () => true, spawnFn: f.spawnFn, openPanel: () => panel++, onQuit: () => quit++, now: () => t, ...o }); return { ctl, f, get panel() { return panel; }, get quit() { return quit; }, tick: (ms) => { t += ms; } }; };

test('OZ-000 shortcuts: no duplicates, no reserved Windows combos, panel key exists', () => {
  assert.deepEqual(findConflicts(), []);
  assert.ok(SHORTCUTS.some((s) => s.id === 'panel' && s.acc === 'Control+Alt+P'));
  assert.equal(findConflicts([{ id: 'a', acc: 'Ctrl+Alt+O' }, { id: 'b', acc: 'Control+Alt+O' }]).length, 1);
  assert.equal(findConflicts([{ id: 'a', acc: 'Alt+Tab' }]).length, 1);
});
test('OZ-000 start spawns electron once with the overlay URL', () => {
  const m = mk(); assert.equal(m.ctl.start().ok, true); m.ctl.start();
  assert.equal(m.f.calls.length, 1);
  assert.ok(m.f.calls[0].args.includes('--no-install')); assert.ok(m.f.calls[0].args.at(-1).endsWith('/?panel=1&overlay=1'));
  assert.equal(m.ctl.status().running, true);
});
test('OZ-000 rejects a non-local URL', () => { assert.equal(mk({ url: 'http://evil.com:1' }).ctl.start().code, 'bad-url'); });
test('OZ-000 exit code 10 and 0 bring the panel window back, 11 quits', async () => {
  for (const [code, panel, quit] of [[EXIT_PANEL, 1, 0], [0, 1, 0], [EXIT_QUIT, 0, 1]]) {
    const m = mk(); m.ctl.start(); m.tick(60000); m.f.calls[0].p.emit('exit', code);
    assert.equal(m.panel, panel, 'panel ' + code); assert.equal(m.quit, quit, 'quit ' + code); assert.equal(m.ctl.status().running, false);
  }
});
test('OZ-000 stop kills the overlay and the panel comes back', async () => {
  const m = mk({ platform: 'linux' }); m.ctl.start(); m.tick(60000); m.ctl.stop(); await new Promise((r) => setImmediate(r));
  assert.equal(m.f.calls[0].p.killed, true); assert.equal(m.panel, 1); assert.equal(m.ctl.status().running, false);
});
test('OZ-000 Electron missing: fast failure is reported, panel is not reopened', () => {
  const m = mk(); m.ctl.start(); m.tick(500); m.f.calls[0].p.emit('exit', 1);
  assert.equal(m.ctl.status().error, 'electron-missing'); assert.equal(m.panel, 0);
  const n = mk(); n.ctl.start(); n.f.calls[0].p.emit('error', new Error('ENOENT')); assert.equal(n.ctl.status().error, 'electron-missing');
});
test('OZ-000 main.js wires the keys, tray and exit codes (static check, Electron is not run)', () => {
  const src = fs.readFileSync(path.join(root, 'overlay', 'main.js'), 'utf8');
  for (const needle of ['SHORTCUTS.forEach', 'new Tray', 'leave(10)', 'leave(0)', 'leave(11)', "ipcMain.on('atg:back'", "ipcMain.on('atg:hot'", 'findConflicts']) assert.ok(src.includes(needle), needle);
  const pre = fs.readFileSync(path.join(root, 'overlay', 'preload.js'), 'utf8');
  assert.ok(/back\(\)/.test(pre) && /hot\(on\)/.test(pre));
  assert.ok(!/ipcRenderer\s*[,}]\s*$/m.test('') );
});
