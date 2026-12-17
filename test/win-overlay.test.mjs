// Runs overlay/main.js with a fake 'electron' module (Electron itself is not installed for tests):
// security settings of the window, navigation/permission blocking, following display changes, and closing when the panel server is gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { EventEmitter } from 'node:events';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const Module = require('node:module');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function fakeElectron() {
  const st = { wins: [], exits: [], primary: { x: 0, y: 0, width: 1920, height: 1080 }, perm: null, shortcuts: [] };
  const screen = new EventEmitter(); st.screen = screen; screen.getPrimaryDisplay = () => ({ bounds: { ...st.primary } });
  class BrowserWindow {
    constructor(o) {
      this.opts = o; this.bounds = { x: o.x, y: o.y, width: o.width, height: o.height }; this.visible = false; st.wins.push(this);
      const wc = new EventEmitter(); wc.send = () => {}; wc.setWindowOpenHandler = (f) => { this.openHandler = f; };
      wc.session = { setPermissionRequestHandler: (f) => { st.perm = f; } }; this.webContents = wc; this.events = new EventEmitter();
    }
    setAlwaysOnTop(on, level) { this.top = [on, level]; } setIgnoreMouseEvents(v, o) { this.ignore = [v, o]; }
    loadURL(u) { this.url = u; } once(ev, f) { this.events.once(ev, f); } isVisible() { return this.visible; } showInactive() { this.visible = true; }
    hide() { this.visible = false; } isDestroyed() { return false; } setBounds(b) { this.bounds = { ...b }; } flashFrame() {}
  }
  let ready; const whenReady = new Promise((r) => { ready = r; });
  const app = { getLocale: () => 'tr-TR', whenReady: () => whenReady, on() {}, exit: (c) => st.exits.push(c) };
  const electron = { app, BrowserWindow, screen, ipcMain: new EventEmitter(), globalShortcut: { register: (a) => { st.shortcuts.push(a); return true; }, unregisterAll() {} },
    Tray: class { setToolTip() {} setContextMenu() {} on() {} destroy() {} }, Menu: { buildFromTemplate: (t) => t }, nativeImage: { createFromDataURL: () => ({}) } };
  return { electron, st, ready };
}

const intervals = [];
async function load(url) {
  const { electron, st, ready } = fakeElectron();
  const origLoad = Module._load, origArgv = process.argv, origSI = global.setInterval;
  Module._load = function (req, ...a) { return req === 'electron' ? electron : origLoad.call(this, req, ...a); };
  global.setInterval = (fn, ms) => { intervals.push({ fn, ms }); return { unref() {} }; };
  process.argv = [process.execPath, path.join(root, 'overlay', 'main.js'), url];
  const p = require.resolve('../overlay/main.js'); delete require.cache[p];
  try { require(p); ready(); await new Promise((r) => setImmediate(r)); } finally { Module._load = origLoad; process.argv = origArgv; global.setInterval = origSI; }
  return st;
}

test('OZ-002 overlay window: isolated, sandboxed, no Node in the page, click-through, always on top, local URL only', async () => {
  const st = await load('http://127.0.0.1:47821/?panel=1&overlay=1'); const w = st.wins[0];
  assert.deepEqual({ ci: w.opts.webPreferences.contextIsolation, ni: w.opts.webPreferences.nodeIntegration, sb: w.opts.webPreferences.sandbox }, { ci: true, ni: false, sb: true });
  assert.equal(path.basename(w.opts.webPreferences.preload), 'preload.js');
  assert.equal(w.opts.focusable, false); assert.equal(w.opts.transparent, true);
  assert.deepEqual(w.top, [true, 'screen-saver']); assert.deepEqual(w.ignore, [true, { forward: true }]);
  assert.equal(w.url, 'http://127.0.0.1:47821/?panel=1&overlay=1');
  const nav = (ev, u) => { let blocked = false; w.webContents.emit(ev, { preventDefault: () => { blocked = true; } }, u); return blocked; };
  assert.equal(nav('will-navigate', 'http://127.0.0.1:47821/x'), false);
  assert.equal(nav('will-navigate', 'https://evil.example/'), true);
  assert.equal(nav('will-navigate', 'not a url'), true, 'an unparsable URL must be blocked, not throw');
  assert.equal(nav('will-redirect', 'https://evil.example/'), true, 'a redirect to another site must be blocked too');
  assert.deepEqual(w.openHandler(), { action: 'deny' });
  let granted = null; st.perm(null, 'media', (v) => { granted = v; }); assert.equal(granted, false);
});

test('OZ-002 overlay follows the primary display when the resolution or the monitors change', async () => {
  const st = await load('http://127.0.0.1:47822/?panel=1&overlay=1'); const w = st.wins[0];
  assert.deepEqual(w.bounds, { x: 0, y: 0, width: 1920, height: 1080 });
  for (const [ev, b] of [['display-metrics-changed', { x: 0, y: 0, width: 2560, height: 1440 }], ['display-removed', { x: 0, y: 0, width: 1280, height: 720 }], ['display-added', { x: -1920, y: 0, width: 1920, height: 1080 }]]) {
    st.primary = b; st.screen.emit(ev); assert.deepEqual(w.bounds, b, ev);
  }
});

test('OZ-002 overlay closes itself when the panel server is gone (no frozen HUD left above the game)', async (t) => {
  const srv = http.createServer((q, r) => { r.writeHead(403); r.end(); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port; intervals.length = 0;
  t.after(() => { srv.closeAllConnections?.(); srv.close(); });
  const st = await load(`http://127.0.0.1:${port}/?panel=1&overlay=1`);
  const watch = intervals.find((x) => x.ms === 5000); assert.ok(watch, 'a 5 s server check is scheduled');
  const tick = async () => { watch.fn(); await new Promise((r) => setTimeout(r, 150)); };
  for (let i = 0; i < 5; i++) await tick();
  assert.deepEqual(st.exits, [], 'any HTTP answer (even 403) means the server is alive');
  srv.closeAllConnections?.(); await new Promise((r) => srv.close(r));
  await tick(); await tick(); assert.deepEqual(st.exits, [], 'two misses are tolerated');
  await tick(); assert.deepEqual(st.exits, [0]);
});
