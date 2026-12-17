#!/usr/bin/env node
import { spawn, execFileSync } from 'node:child_process';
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
// Every flag this program understands. A typo (e.g. --prot 5000) must not be silently ignored.
const VALUE_FLAGS = ['--port', '--browser-path', '--presentmon', '--presentmon-args', '--lhm'];
const BOOL_FLAGS = ['--help', '-h', '--version', '-v', '--window', '--edit', '--browser', '--fullscreen', '--kiosk', '--exit-on-close', '--no-open', '--lan', '--overlay', '--no-auto', '--auto-test'];
const fail = (msg) => { console.error('atg-panel: ' + msg + '\nRun "atg-panel --help" for the list of options. / Seçenekler için: atg-panel --help'); process.exit(2); };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (VALUE_FLAGS.includes(a)) { const v = args[i + 1]; if (v === undefined || BOOL_FLAGS.includes(v) || VALUE_FLAGS.includes(v)) fail(a + ' needs a value / bir değer ister'); i++; }
  else if (!BOOL_FLAGS.includes(a)) fail('unknown option / bilinmeyen seçenek: ' + a);
}

if (has('--version') || has('-v')) {
  let v = '?'; try { v = JSON.parse(fs.readFileSync(path.join(here, '..', 'package.json'), 'utf8')).version; } catch {}
  console.log('atg-panel ' + v);
  process.exit(0);
}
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
  --port <n>              Port (default: ${DEFAULT_PORT}, or a free one if that is busy; 0 = any free port)
  --no-open               Do not open any window
  --presentmon <exe>      Path to PresentMon (enables live FPS and 1% lows)
  --presentmon-args "..." Override PresentMon arguments
  --lhm <url>             LibreHardwareMonitor data.json URL (default http://127.0.0.1:8085/data.json)
  --lan                   Share a read-only panel link with phones/tablets on your network
  --overlay               Open the transparent always-on-top overlay (needs Electron, see overlay/README.md)
  --no-auto               Do not open/close the overlay by itself when a game starts/stops
  --version, -v           Print the version and exit
  --help, -h              Show this help and exit
`);
  process.exit(0);
}

const HOST = has('--lan') ? '0.0.0.0' : '127.0.0.1';   // the address the server will listen on
const free = (p) => new Promise((ok) => { const s = net.createServer(); s.once('error', () => ok(false)); s.listen(p, HOST, () => s.close(() => ok(true))); });
let port = 0;
if (val('--port') !== null) {
  const raw = val('--port');
  if (!/^\d{1,5}$/.test(raw) || +raw > 65535) fail('--port must be a whole number from 0 to 65535 (0 = any free port), not "' + raw + '" / --port 0-65535 arası tam sayı olmalı');
  port = +raw;
  if (port && !(await free(port))) { console.error('atg-panel: port ' + port + ' is already in use (is ATG Panel already running?). Pick another with --port, or leave --port out. / Port ' + port + ' kullanımda (ATG Panel zaten açık mı?).'); process.exit(1); }
}
if (!port && val('--port') === null && await free(DEFAULT_PORT)) port = DEFAULT_PORT;

// Already running on the stable port (e.g. you closed the window but the program kept running, then clicked the icon again)?
// Then just open a window on it instead of starting another copy on a random port (which would also lose your saved settings).
if (!port && val('--port') === null && !has('--no-open') && !has('--lan') && !has('--overlay')) {
  let mine = false;
  try { const r = await fetch('http://127.0.0.1:' + DEFAULT_PORT + '/', { signal: AbortSignal.timeout(2000) }); mine = r.ok && /<title>ATG Panel<\/title>/.test(await r.text()); } catch {}
  if (mine) {
    const reuse = 'http://127.0.0.1:' + DEFAULT_PORT + '/' + (EDIT ? '' : '?panel=1');
    console.log('ATG Panel is already running: ' + reuse);
    let haveWin = false;   // a panel window is already open: never open a second one
    if (process.platform === 'win32') { try { haveWin = /\.exe/i.test(execFileSync('tasklist', ['/fi', 'WINDOWTITLE eq ATG Panel', '/fo', 'csv', '/nh'], { encoding: 'utf8', timeout: 6000, stdio: ['ignore', 'pipe', 'ignore'] })); } catch {} }
    const forced = val('--browser-path') || process.env.ATG_BROWSER;
    const found = forced ? { exe: forced } : findBrowser();
    if (haveWin) console.log('Window: already open, not opening another.');
    else if (found && !has('--browser') && safeAppUrl(reuse) && fs.existsSync(found.exe)) {
      try { spawn(found.exe, appArgs({ url: safeAppUrl(reuse), profile: profileDir(), fullscreen: has('--fullscreen'), kiosk: has('--kiosk') }), { stdio: 'ignore', detached: true }).unref(); console.log('Window: app window on the running panel.'); }
      catch (e) { console.log('Could not start ' + found.exe + ' (' + e.message + '). Open this address yourself: ' + reuse); }
    } else {
      const opener = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', reuse]] : process.platform === 'darwin' ? ['open', [reuse]] : ['xdg-open', [reuse]];
      try { spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }).unref(); } catch { console.log('Open this address yourself: ' + reuse); }
    }
    setTimeout(() => process.exit(0), 500);
    await new Promise(() => {});
  }
}

let ovlCtl = null;
let autoSw = null;
const ovlProxy = { status: () => ({ ...ovlCtl.status(), ...(autoSw ? autoSw.get() : {}) }), start: () => ovlCtl.start(), stop: () => ovlCtl.stop(), setAuto: (v) => { if (autoSw) { autoSw.set(v); saveAuto(v); } return autoSw ? autoSw.get() : { auto: false }; } };
const autoFile = path.join(os.homedir(), '.atg-panel', 'auto.json');
function loadAuto() { try { return JSON.parse(fs.readFileSync(autoFile, 'utf8')).auto !== false; } catch { return true; } }
function saveAuto(v) { try { fs.mkdirSync(path.dirname(autoFile), { recursive: true }); const tmp = autoFile + '.' + process.pid + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({ auto: !!v })); fs.renameSync(tmp, autoFile); } catch {} }   // temp + rename: never a half-written file
const { server, url, lanUrl } = await startServer({
  port, overlay: ovlProxy,
  presentmon: val('--presentmon'),
  presentmonArgs: val('--presentmon-args') ? val('--presentmon-args').split(' ').filter(Boolean) : null,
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

let lastOpenAt = Date.now();   // the overlay may ask for the panel window; never open more than one a minute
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

ovlCtl = createOverlayCtl({ mainPath: path.join(here, '..', 'overlay', 'main.js'), electronPath: () => readTools().electron, url, openPanel: () => { if (Date.now() - lastOpenAt < 60000) return; lastOpenAt = Date.now(); has('--browser') ? openTab() : openAppWindow(); }, onQuit: () => { server.close(); process.exit(0); } });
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
