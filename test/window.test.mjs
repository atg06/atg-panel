import test from 'node:test';
import assert from 'node:assert/strict';
import { safeAppUrl, findBrowser, appArgs, profileDir } from '../src/window.js';

test('OZ-000 safeAppUrl only allows local http URLs', () => {
  assert.equal(safeAppUrl('http://127.0.0.1:47821/'), 'http://127.0.0.1:47821/');
  assert.equal(safeAppUrl('http://localhost:5000/'), 'http://127.0.0.1:5000/');
  assert.equal(safeAppUrl('http://127.0.0.1:47821/?panel=1'), 'http://127.0.0.1:47821/?panel=1');
  for (const bad of ['http://127.0.0.1:1/?x=<script>', 'http://127.0.0.1:1/?a=b#c', 'http://127.0.0.1:1/p/?panel=1', 'http://evil.com:80/?panel=1', 'https://127.0.0.1:1/', 'http://evil.com:80/', 'http://127.0.0.1.evil.com:80/', 'http://127.0.0.1:80/x', 'file:///c:/x', 'javascript:1', null, 5]) assert.equal(safeAppUrl(bad), null, String(bad));
});

test('OZ-000 Windows: Edge first, then Chrome, via paths and registry', () => {
  const env = { ProgramFiles: 'C:\\Program Files', 'ProgramFiles(x86)': 'C:\\Program Files (x86)', LOCALAPPDATA: 'C:\\Users\\a\\AppData\\Local' };
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  assert.deepEqual(findBrowser({ platform: 'win32', env, exists: (p) => p === edge || p === chrome, reg: () => null }), { name: 'edge', exe: edge });
  assert.deepEqual(findBrowser({ platform: 'win32', env, exists: (p) => p === chrome, reg: () => null }), { name: 'chrome', exe: chrome });
  const odd = 'D:\\Apps\\Edge\\msedge.exe';
  assert.deepEqual(findBrowser({ platform: 'win32', env, exists: (p) => p === odd, reg: (k) => (k.startsWith('HKLM') && k.endsWith('msedge.exe') ? odd : null) }), { name: 'edge', exe: odd });
  assert.equal(findBrowser({ platform: 'win32', env, exists: () => false, reg: () => null }), null);
});

test('OZ-000 Linux and macOS lookups', () => {
  assert.deepEqual(findBrowser({ platform: 'linux', env: {}, pathDirs: ['/usr/bin'], exists: (p) => p === '/usr/bin/chromium' }), { name: 'chrome', exe: '/usr/bin/chromium' });
  assert.deepEqual(findBrowser({ platform: 'darwin', env: {}, exists: (p) => p.includes('Google Chrome') }).name, 'chrome');
});

test('OZ-000 appArgs builds a safe app command line', () => {
  const a = appArgs({ url: 'http://127.0.0.1:1234/', profile: 'C:\\p' });
  assert.ok(a.includes('--app=http://127.0.0.1:1234/') && a.includes('--user-data-dir=C:\\p') && a.includes('--no-first-run') && a.includes('--window-size=1100,720'));
  assert.ok(appArgs({ url: 'http://127.0.0.1:1/', profile: 'x', fullscreen: true }).includes('--start-fullscreen'));
  assert.ok(appArgs({ url: 'http://127.0.0.1:1/', profile: 'x', kiosk: true }).includes('--kiosk'));
  assert.throws(() => appArgs({ url: 'https://example.com/', profile: 'x' }));
});

test('OZ-000 profile folders per OS', () => {
  assert.equal(profileDir({ platform: 'win32', env: { LOCALAPPDATA: 'C:\\L' }, home: 'C:\\h' }), 'C:\\L\\ATG Panel\\profile');
  assert.equal(profileDir({ platform: 'linux', env: {}, home: '/h' }), '/h/.config/atg-panel/profile');
});
