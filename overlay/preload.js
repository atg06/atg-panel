// ATG Panel overlay preload: the page gets only a few small things and nothing else (no Node, no ipcRenderer, no fs).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('atgOverlay', {
  // cb(true|false) is called when the player turns move mode on or off (Ctrl+Alt+E).
  onMoveMode(cb) {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('atg:move', (_e, on) => { try { cb(on === true); } catch {} });
  },
  // The page can ask to go back to the panel window, and to get the mouse for a moment (hot corner) so that button can be clicked.
  back() { ipcRenderer.send('atg:back'); },
  hot(on) { ipcRenderer.send('atg:hot', on === true); },
  onBench(cb) { if (typeof cb === 'function') ipcRenderer.on('atg:bench', () => { try { cb(); } catch {} }); },
  onHot(cb) { if (typeof cb === 'function') ipcRenderer.on('atg:hot', (_e, on) => { try { cb(on === true); } catch {} }); },
  // tells the main process that a new position was saved (it only flashes a confirmation); the data itself is saved by the page.
  saveOvl(ovl) {
    const ok = ovl && typeof ovl === 'object' && typeof ovl.anchor === 'string' && ovl.anchor.length <= 2;
    ipcRenderer.send('atg:saved', ok ? { anchor: ovl.anchor, mx: +ovl.mx || 0, my: +ovl.my || 0 } : null);
  },
});
