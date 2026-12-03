#!/usr/bin/env node
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { startServer, setWindowInfo, computeFps, readTools } from '../src/server.js';
import { createOverlayCtl, createAutoSwitch } from '../src/overlayctl.js';
import { findBrowser, appArgs, profileDir, safeAppUrl } from '../src/window.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const val = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const has = (k) => args.includes(k);
const EDIT = has('--edit');   // default = clean panel (no editing tools); --edit = the editor
const DEFAULT_PORT = 47821;   // stable port, so the browser keeps your settings (it falls back to a free port if busy)

if (has('--help') || has('-h')) {
  console.log(`ATG Panel: design your PC's sensor screen and HUD / PC'nizin sensör ekranını ve oyun HUD'unu tasarlayın

Usage: atg-panel [options]

  --window                Open in its own app window (Edge, Chrome or Brave; this is the default)
  --edit                  Open the editor (design tools) instead of the clean panel. The default is the clean panel.
  --browser               Open as a normal tab in your default browser instead
  --browser-path <exe>    Use this Edge/Chrome/Brave program for the app window
  --fullscreen            App window starts full screen (good for a second monitor; press F11 to leave)
  --kiosk                 Like --fullscreen, but no way out except Alt+F4
  --exit-on-close         Stop the program when the app window is closed (the desktop shortcut uses this)
  --port <n>              Port (default: ${DEFAULT_PORT}, or a free one if that is busy)
  --no-open               Do not open any window
  --presentmon <exe>      Path to PresentMon (enables live FPS and 1% lows)
  --presentmon-args "..." Override PresentMon arguments
  --lhm <url>             LibreHardwareMonitor data.json URL (default http://127.0.0.1:8085/data.json)
  --lan                   Share a read-only panel link with phones/tablets on your network
  --overlay               Open the transparent always-on-top overlay (needs Electron, see overlay/README.md)
`);
  process.exit(0);
}

const free = (p) => new Promise((ok) => { const s = net.createServer(); s.once('error', () => ok(false)); s.listen(p, '127.0.0.1', () => s.close(() => ok(true))); });
let port = +(val('--port') || 0);
if (!port && await free(DEFAULT_PORT)) port = DEFAULT_PORT;

let ovlCtl = null;
let autoSw = null;
const ovlProxy = { status: () => ({ ...ovlCtl.status(), ...(autoSw ? autoSw.get() : {}) }), start: () => ovlCtl.start(), stop: () => ovlCtl.stop(), setAuto: (v) => { if (autoSw) { autoSw.set(v); saveAuto(v); } return autoSw ? autoSw.get() : { auto: false }; } };
const autoFile = path.join(os.homedir(), '.atg-panel', 'auto.json');
function loadAuto() { try { return JSON.parse(fs.readFileSync(autoFile, 'utf8')).auto !== false; } catch { return true; } }
function saveAuto(v) { try { fs.mkdirSync(path.dirname(autoFile), { recursive: true }); fs.writeFileSync(autoFile, JSON.stringify({ auto: !!v })); } catch {} }
const { server, url, lanUrl } = await startServer({
  port, overlay: ovlProxy,
  presentmon: val('--presentmon'),
  presentmonArgs: val('--presentmon-args') ? val('--presentmon-args').split(' ') : null,
  lan: has('--lan'),
  lhm: val('--lhm'),
});

console.log('ATG Panel: ' + url);
if (has('--lan') && !lanUrl) console.log('--lan: no private network address found (is Wi-Fi/Ethernet connected?).');
if (lanUrl) {
  console.log('Phone/tablet (same Wi-Fi, read-only): ' + lanUrl);
  console.log('Anyone on your network with this link can see your panel. Close the program to stop sharing.');
}

const pageUrl = EDIT ? url : url.replace(/\/?$/, '/') + '?panel=1';
function openTab() {
  setWindowInfo({ mode: 'browser' });
  const opener = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', pageUrl]] : process.platform === 'darwin' ? ['open', [pageUrl]] : ['xdg-open', [pageUrl]];
  try { const c = spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }); c.on('error', () => console.log('Could not open a browser. Open this address yourself: ' + pageUrl)); c.unref(); } catch { console.log('Open this address yourself: ' + pageUrl); }
}

function openAppWindow() {
  const forced = val('--browser-path') || process.env.ATG_BROWSER;
  const found = forced ? { name: 'custom', exe: forced } : findBrowser();
  const safe = safeAppUrl(pageUrl);
  if (!found || !safe || (forced && !fs.existsSync(forced))) {
    console.log('No Edge/Chrome/Brave found, opening your default browser instead.');
    return openTab();
  }
  const extra = process.env.ATG_BROWSER_ARGS ? process.env.ATG_BROWSER_ARGS.split(' ').filter(Boolean) : [];   // for tests / special setups
  const a = [...appArgs({ url: safe, profile: profileDir(), fullscreen: has('--fullscreen'), kiosk: has('--kiosk') }), ...extra];
  let child;
  try { child = spawn(found.exe, a, { stdio: 'ignore', detached: !has('--exit-on-close') }); }
  catch (e) { console.log('Could not start ' + found.exe + ' (' + e.message + '), opening your default browser instead.'); return openTab(); }
  const t0 = Date.now();
  child.on('error', (e) => { console.log('Could not start ' + found.exe + ' (' + e.message + '), opening your default browser instead.'); openTab(); });
  setWindowInfo({ mode: 'app', app: found.name });
  console.log('Window: ' + found.name + ' app window.');
  if (has('--exit-on-close')) {
    child.on('exit', () => {
      // A browser that was already running with this profile hands the window over and exits at once: then we cannot tell when it closes.
      if (Date.now() - t0 < 5000) { console.log('The browser handed the window to a running instance; --exit-on-close cannot watch it. Stop with Ctrl+C or tools\\stop-panel.ps1.'); return; }
      console.log('Window closed, stopping.');
      server.close(); process.exit(0);
    });
  } else child.unref();
}

ovlCtl = createOverlayCtl({ mainPath: path.join(here, '..', 'overlay', 'main.js'), electronPath: () => readTools().electron, url, openPanel: () => (has('--browser') ? openTab() : openAppWindow()), onQuit: () => { server.close(); process.exit(0); } });
autoSw = createAutoSwitch({ ctl: ovlCtl, getGame: () => { try { return computeFps().app || null; } catch { return null; } }, initial: has('--no-auto') ? false : loadAuto() });
if (process.platform === 'win32' || has('--auto-test')) setInterval(() => { try { autoSw.tick(); } catch {} }, 2000).unref();
if (has('--overlay')) {
  const r = ovlCtl.start();
  if (!r.ok) console.error('Could not start the overlay (' + r.code + '). It needs Electron: npm i -g electron  (see overlay/README.md)');
  else setTimeout(() => { const st = ovlCtl.status(); if (st.error === 'electron-missing') console.error('Electron was not found. Install it with: npm i -g electron  (see overlay/README.md)'); }, 4000);
} else if (has('--no-open')) {
  setWindowInfo({ mode: 'none' });
} else if (has('--browser')) {
  openTab();
} else {
  openAppWindow();
}
