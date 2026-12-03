// App-window mode: open the panel in its own borderless-looking window (Edge/Chrome/Brave --app) instead of a browser tab.
// Pure helpers (injectable fs/env) so they can be unit-tested on any OS.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const APP_URL_RE = /^http:\/\/(127\.0\.0\.1|localhost):\d{1,5}\/?(\?[a-z0-9=&_-]{1,40})?$/;   // an optional short query like ?panel=1 is fine; no path, no #

// Only ever point the app window at this computer. localhost -> 127.0.0.1.
export function safeAppUrl(url) {
  if (typeof url !== 'string' || !APP_URL_RE.test(url)) return null;
  return url.replace('localhost', '127.0.0.1');
}

export function profileDir({ platform = process.platform, env = process.env, home = os.homedir() } = {}) {
  if (platform === 'win32') return path.win32.join(env.LOCALAPPDATA || path.win32.join(home, 'AppData', 'Local'), 'ATG Panel', 'profile');
  if (platform === 'darwin') return path.posix.join(home, 'Library', 'Application Support', 'ATG Panel', 'profile');
  return path.posix.join(env.XDG_CONFIG_HOME || path.posix.join(home, '.config'), 'atg-panel', 'profile');
}

function regDefault(key) {   // "reg query <key> /ve" -> path or null (Windows only)
  try {
    const out = execFileSync('reg', ['query', key, '/ve'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 4000 });
    const m = out.match(/REG_SZ\s+(.+)\s*$/m);
    return m ? m[1].trim().replace(/^"|"$/g, '') : null;
  } catch { return null; }
}

// Order: Edge (ships with Windows 10/11), Chrome, Brave. Returns { name, exe } or null.
export function findBrowser({ platform = process.platform, env = process.env, exists = fs.existsSync, reg = regDefault, pathDirs = (env.PATH || '').split(platform === 'win32' ? ';' : ':') } = {}) {
  const cands = [];
  if (platform === 'win32') {
    const pf = env.ProgramFiles || 'C:\\Program Files', pf86 = env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', la = env.LOCALAPPDATA || '';
    const j = path.win32.join;
    const known = [
      ['edge', 'msedge.exe', [j(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), j(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]],
      ['chrome', 'chrome.exe', [j(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'), j(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'), la && j(la, 'Google', 'Chrome', 'Application', 'chrome.exe')]],
      ['brave', 'brave.exe', [j(pf, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'), j(pf86, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'), la && j(la, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')]],
    ];
    for (const [name, exeName, files] of known) {
      for (const f of files) if (f) cands.push({ name, exe: f });
      for (const hive of ['HKLM', 'HKCU']) cands.push({ name, reg: `${hive}\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\${exeName}` });
    }
  } else if (platform === 'darwin') {
    cands.push({ name: 'edge', exe: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge' }, { name: 'chrome', exe: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }, { name: 'brave', exe: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' });
  } else {
    for (const [name, bins] of [['edge', ['microsoft-edge', 'microsoft-edge-stable']], ['chrome', ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']], ['brave', ['brave-browser', 'brave']]])
      for (const b of bins) for (const d of pathDirs) if (d) cands.push({ name, exe: path.posix.join(d, b) });
  }
  for (const c of cands) {
    const exe = c.exe || (c.reg ? reg(c.reg) : null);
    if (exe && exists(exe)) return { name: c.name, exe };
  }
  return null;
}

export function appArgs({ url, profile, fullscreen = false, kiosk = false, size = '1100,720' }) {
  const u = safeAppUrl(url);
  if (!u) throw new Error('refusing to open a non-local URL');
  const a = [`--app=${u}`, `--user-data-dir=${profile}`, `--window-size=${size}`, '--no-first-run', '--no-default-browser-check', '--disable-sync', '--disable-features=msImplicitSignin,msEdgeSignInPromo,TranslateUI', '--disable-signin-promo', '--disable-notifications'];
  if (kiosk) a.push('--kiosk'); else if (fullscreen) a.push('--start-fullscreen');
  return a;
}
