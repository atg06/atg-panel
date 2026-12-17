// Starts and stops the in-game overlay (the Electron program in overlay/) for the panel's "Panel | In game" switch.
// Pure enough to unit-test with a fake spawn. The overlay's exit code says what to do next: 10 = open the panel window, 11 = quit, other = closed.
import { spawn as nodeSpawn } from 'node:child_process';
import fs from 'node:fs';

export const EXIT_PANEL = 10, EXIT_QUIT = 11;
const URL_RE = /^http:\/\/127\.0\.0\.1:\d{1,5}\/?$/;

export function createOverlayCtl({ mainPath, url, electronPath = () => null, openPanel = () => {}, onQuit = () => {}, spawnFn = nodeSpawn, platform = process.platform, exists = fs.existsSync, now = Date.now } = {}) {
  let proc = null, lastError = null, t0 = 0;
  const status = () => ({ running: !!proc, error: lastError, available: !!(mainPath && exists(mainPath)) });
  function start() {
    if (proc) return { ok: true, running: true };
    if (!URL_RE.test(String(url || ''))) return { ok: false, code: 'bad-url' };
    if (!mainPath || !exists(mainPath)) { lastError = 'no-main'; return { ok: false, code: 'no-main' }; }
    lastError = null;
    const ep = typeof electronPath === 'function' ? electronPath() : electronPath, own = !!(ep && exists(ep)), arg = url.replace(/\/?$/, '/') + '?panel=1&overlay=1';
    const cmd = own ? ep : platform === 'win32' ? 'npx.cmd' : 'npx';
    let p;
    try { p = spawnFn(cmd, own ? [mainPath, arg] : ['--no-install', 'electron', mainPath, arg], { stdio: 'ignore', shell: !own && platform === 'win32', windowsHide: true }); }   // our installer's Electron first; a global one as fallback
    catch { lastError = 'spawn'; return { ok: false, code: 'spawn' }; }
    proc = p; t0 = now();
    p.on('error', () => { if (proc === p) { proc = null; lastError = 'electron-missing'; } });
    p.on('exit', (code) => {
      if (proc !== p) return; proc = null;
      if (code !== 0 && code !== EXIT_PANEL && code !== EXIT_QUIT) { if (now() - t0 < 8000) { lastError = 'electron-missing'; return; } }
      if (code === EXIT_QUIT) { onQuit(); return; }
      try { openPanel(); } catch {}
    });
    return { ok: true, running: true };
  }
  function stop() {
    const p = proc; if (!p) return { ok: true, running: false };
    try { if (platform === 'win32' && p.pid) spawnFn('taskkill', ['/pid', String(p.pid), '/t', '/f'], { stdio: 'ignore', windowsHide: true }); else p.kill(); } catch {}
    return { ok: true, running: false };
  }
  return { status, start, stop };
}

// Automatic switching: a game starts -> the overlay opens by itself; the game ends -> the overlay closes and the panel is back.
// Nothing to press. Only touches an overlay it started itself, so a hand-started overlay is never closed behind the player's back.
export function createAutoSwitch({ ctl, getGame, now = Date.now, startAfterMs = 4000, stopAfterMs = 12000, initial = true, onChange = () => {} } = {}) {
  let on = !!initial, since = null, gone = null, mine = false, why = null, retryAt = 0;   // retryAt: after an overlay that closed by itself, wait before starting it again (no restart loop)
  function tick() {
    if (!on) return;
    const t = now(), game = getGame(), st = ctl.status();
    if (game) {
      gone = null; if (since === null) since = t;
      if (!st.running && !mine && st.available && t - since >= startAfterMs && t >= retryAt) { const r = ctl.start(); mine = !!r.ok; why = r.ok ? 'game:' + game : (r.code || 'failed'); }
    } else {
      since = null; if (gone === null) gone = t;
      if (mine && t - gone >= stopAfterMs) { ctl.stop(); mine = false; why = 'game-ended'; }
    }
    if (mine && !st.running && since !== null && t - since > 20000) { mine = false; retryAt = t + 300000; }   // it closed by itself (error or the player closed it)
  }
  return { tick, get: () => ({ auto: on, reason: why }), set(v) { on = !!v; if (!on) { since = gone = null; } onChange(on); return on; } };
}
