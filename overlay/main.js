// ATG Panel overlay: transparent, click-through, always-on-top window (experimental).
// Ways back to the normal panel window: Ctrl+Alt+P, the tray icon menu, the small button that appears when the mouse rests in the top-right corner for a moment,
// and the panel's own "Panel | In game" switch. Exit codes tell the server what to do: 0 = closed, 10 = back to the panel, 11 = quit everything.
const { app, BrowserWindow, globalShortcut, screen, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const http = require('http');
const { SHORTCUTS, findConflicts } = require('./keys.js');

const target = process.argv.find((a) => /^http:\/\/127\.0\.0\.1:\d+\//.test(a));
if (!target) { console.error('Usage: electron main.js http://127.0.0.1:PORT/?panel=1&overlay=1'); process.exit(1); }
const ORIGIN = new URL(target).origin;
const TR = /^tr/i.test(app.getLocale ? app.getLocale() : '');
const T = (en, tr) => (TR ? tr : en);
let win, tray, moving = false, moveTimer = null, hotTimer = null;

function setIgnore() { if (win) win.setIgnoreMouseEvents(!(moving || hotTimer), { forward: true }); }
// Move mode (Ctrl+Alt+E): the window takes the mouse so the player can drag/resize the overlay; locking gives the mouse back to the game.
// It locks itself after 2 minutes, or when the window is hidden, so the game can never be left without its mouse.
function setMove(on) {
  if (!win || on === moving) return; moving = on; clearTimeout(moveTimer);
  if (on) { if (!win.isVisible()) win.showInactive(); moveTimer = setTimeout(() => setMove(false), 120000); }
  setIgnore(); win.webContents.send('atg:move', on);
}
// "Hot corner": the page asks for the mouse for a few seconds so its small Back button can be clicked, then the game gets the mouse back.
function setHot(on) { clearTimeout(hotTimer); hotTimer = null; if (on) hotTimer = setTimeout(() => { hotTimer = null; setIgnore(); if (win) win.webContents.send('atg:hot', false); }, 6000); setIgnore(); }
function leave(code) { try { globalShortcut.unregisterAll(); } catch {} if (tray) { try { tray.destroy(); } catch {} } app.exit(code); }
function toggleShow() { if (!win) return; if (win.isVisible()) { setMove(false); win.hide(); } else win.showInactive(); }

function buildTray() {
  try {
    tray = new Tray(nativeImage.createFromDataURL('data:image/png;base64,' + require('./icon.js')));
    tray.setToolTip('ATG Panel – ' + T('in-game overlay', 'oyun üstü'));
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: T('Back to the panel', 'Panele dön'), click: () => leave(10) },
      { label: T('Close the overlay', 'Oyun üstünü kapat'), click: () => leave(0) },
      { label: T('Move the position', 'Konumu taşı'), click: () => setMove(!moving) },
      { type: 'separator' },
      { label: T('Quit', 'Çıkış'), click: () => leave(11) },
    ]));
    tray.on('double-click', () => leave(10));
  } catch (e) { console.error('Tray icon failed: ' + e.message); }
}
// The panel server is our parent. If it is gone (crashed, killed, tools\stop-panel.ps1), the overlay would stay on top of the game
// showing frozen numbers and keep the global keys. Any HTTP answer means "alive"; 3 failed checks in a row (about 15 s) close the overlay.
let missed = 0;
function watchServer() {
  const req = http.get(ORIGIN + '/api/sensors', { timeout: 4000 }, (res) => { res.resume(); missed = 0; });
  req.on('timeout', () => req.destroy(new Error('timeout')));
  req.on('error', () => { if (++missed >= 3) leave(0); });
}
// Resolution or monitor changes (a game switching resolution, a screen plugged in or out) move the primary display: follow it.
function fitPrimary() { if (win && !win.isDestroyed()) win.setBounds(screen.getPrimaryDisplay().bounds); }
function create() {
  const { x, y, width, height } = screen.getPrimaryDisplay().bounds;
  win = new BrowserWindow({
    x, y, width, height, transparent: true, frame: false, resizable: false, movable: false,
    focusable: false, skipTaskbar: true, hasShadow: false, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true, { forward: true });
  const foreign = (u) => { try { return new URL(u).origin !== ORIGIN; } catch { return true; } };
  win.webContents.on('will-navigate', (e, u) => { if (foreign(u)) e.preventDefault(); });
  win.webContents.on('will-redirect', (e, u) => { if (foreign(u)) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.session.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));   // the HUD needs no camera, microphone, notifications, ...
  for (const ev of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(ev, fitPrimary);
  setInterval(watchServer, 5000).unref();
  win.loadURL(target);
  win.once('ready-to-show', () => win.showInactive());
  const act = { toggle: toggleShow, move: () => setMove(!moving), panel: () => leave(10), bench: () => { if (win) win.webContents.send('atg:bench'); } };
  const bad = findConflicts(); if (bad.length) console.error('Shortcut conflict: ' + JSON.stringify(bad));
  SHORTCUTS.forEach((s) => { if (!globalShortcut.register(s.acc, act[s.id])) console.error('Shortcut ' + s.acc + ' is used by another program.'); });
  const mine = (e) => win && e.sender === win.webContents;
  ipcMain.on('atg:saved', (e) => { if (mine(e)) win.flashFrame(false); });
  ipcMain.on('atg:back', (e) => { if (mine(e)) leave(10); });
  ipcMain.on('atg:hot', (e, on) => { if (mine(e)) setHot(on === true); });
  buildTray();
}
app.whenReady().then(create);
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.exit(0));
