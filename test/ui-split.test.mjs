// OZ-017: ui/index.html was split into index.html + tokens.css + app.css + app.js without changing behaviour.
// Locks: the static route allowlist (no path traversal, same Host checks), the token living only in the HTML, one :root palette,
// the single heartbeat timer, and the dead code that was removed. The browser checks skip when puppeteer-core or Chrome is missing.
import './_env.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { uiDir, uiParts } from './_ui.mjs';

process.env.ATG_NO_UPDATE_CHECK = '1';
const { startServer, UI_FILES } = await import('../src/server.js');
const { html, tokens, css, js } = uiParts();

const req = (port, p, { method = 'GET', headers = {} } = {}) => new Promise((res) => {
  const r = http.request({ host: '127.0.0.1', port, path: p, method, headers }, (x) => { let b = ''; x.on('data', (c) => (b += c)); x.on('end', () => res([x.statusCode, b, x.headers])); });
  r.on('error', (e) => res(['ERR', e.message, {}]));
  r.end();
});
const stop = (s) => { s.closeAllConnections?.(); s.close(); };

// ---------- static route ----------
test('OZ-017 the page loads exactly its three allowed files, each served with the right Content-Type', async () => {
  assert.deepEqual(UI_FILES.map((f) => f[0]).sort(), ['app.css', 'app.js', 'tokens.css']);
  assert.deepEqual([...html.matchAll(/<(?:link rel="stylesheet" href|script src)="([^"]+)"/g)].map((m) => m[1]), ['tokens.css', 'app.css', 'app.js'], 'tokens.css loads before app.css; app.js last (plain names: the file also works opened from disk)');
  const a = await startServer({ port: 0 }); const port = a.server.address().port;
  try {
    for (const [name, type] of [['tokens.css', /^text\/css/], ['app.css', /^text\/css/], ['app.js', /^text\/javascript/]]) {
      const [code, body, h] = await req(port, '/ui/' + name);
      assert.equal(code, 200, name); assert.match(h['content-type'], type, name); assert.equal(h['x-content-type-options'], 'nosniff');
      assert.equal(body, fs.readFileSync(path.join(uiDir, name), 'utf8'), name + ' is the file on disk');
    }
    assert.equal((await req(port, '/ui/app.js', { method: 'HEAD' }))[0], 200);
  } finally { stop(a.server); }
});

test('OZ-017 static route: no other file of ui/ or of the program can be read, no path traversal', async () => {
  const a = await startServer({ port: 0 }); const port = a.server.address().port;
  try {
    const bad = ['/ui/index.html', '/ui/', '/ui', '/ui/server.js', '/ui/App.js', '/ui/app.js/', '/ui/app.js%00.css', '/ui/app.js?x=../../package.json',
      '/ui/../package.json', '/ui/%2e%2e/package.json', '/ui/..%2fpackage.json', '/ui/%2e%2e%2fsrc%2fserver.js', '/ui/..\\package.json', '/ui//etc/passwd', '/ui/.env', '/ui/app.js.map',
      '/ui/%252e%252e/package.json', '/ui/tokens.css/..%2f..%2fpackage.json', '/src/server.js', '/package.json', '/ui/__proto__', '/ui/constructor', '/ui/hasOwnProperty'];
    for (const p of bad) {
      const [code, body] = await req(port, p);
      if (p === '/ui/app.js?x=../../package.json') { assert.equal(code, 200, p); continue; }   // a query string is not a path: still just app.js
      assert.ok(code === 404 || code === 400, `${p} gave ${code}`);
      assert.doesNotMatch(String(body), /"name": ?"atg-panel"|createServer|root:x:/, p + ' leaked a file');
    }
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH']) assert.equal((await req(port, '/ui/app.js', { method }))[0], 405, method);
  } finally { stop(a.server); }
});

test('OZ-017 static route keeps the Host / DNS-rebinding checks: a foreign Host is refused, in normal and in LAN mode', async () => {
  const a = await startServer({ port: 0 }); const pa = a.server.address().port;
  const b = await startServer({ port: 0, lan: true }); const pb = b.server.address().port;
  try {
    for (const h of ['evil.example.com', 'evil.example.com:' + pa, '127.0.0.1.evil.com', 'localhost.evil.com:' + pa, '192.168.1.20:' + pa]) assert.equal((await req(pa, '/ui/app.js', { headers: { host: h } }))[0], 403, 'normal mode, Host ' + h);
    for (const h of ['evil.example.com', '8.8.8.8:' + pb, 'evil.com.local.evil.com']) assert.equal((await req(pb, '/ui/app.js', { headers: { host: h } }))[0], 403, 'LAN mode, Host ' + h);
    assert.equal((await req(pb, '/ui/app.js', { headers: { host: '192.168.1.20:' + pb } }))[0], 200, 'a phone on the LAN gets the script');
    assert.equal((await req(pb, '/ui/app.css', { headers: { host: '192.168.1.20:' + pb } }))[0], 200);
  } finally { stop(a.server); stop(b.server); }
});

test('OZ-017 the computer page and the phone link both get absolute /ui/ paths (a relative name would resolve to /p/app.js under /p/<token>)', async () => {
  const b = await startServer({ port: 0, lan: true }); const port = b.server.address().port, lh = { host: '192.168.1.20:' + port };
  try {
    const main = await req(port, '/'), phone = await req(port, '/p/' + b.lanToken, { headers: lh });
    assert.equal(main[0], 200); assert.equal(phone[0], 200);
    for (const [name, page, hdr] of [['/', main[1], {}], ['/p/<token>', phone[1], lh]]) {
      const refs = [...page.matchAll(/(?:href|src)="(\/ui\/[^"]+)"/g)].map((m) => m[1]); assert.equal(refs.length, 3, name);
      for (const r of refs) assert.equal((await req(port, r, { headers: hdr }))[0], 200, `${name} -> ${r}`);
      assert.doesNotMatch(page, /(?:href|src)="(?!\/|data:|#|https?:)[^"]*\.(?:css|js)"/, name + ' has no relative css/js reference');
    }
  } finally { stop(b.server); }
});

// ---------- token ----------
test('OZ-017 __TOKEN__ exists only in the HTML (one <meta>); the script reads it from there', async () => {
  assert.equal((html.match(/__TOKEN__/g) || []).length, 1);
  assert.match(html, /<meta name="atg-token" content="__TOKEN__">/);
  assert.ok(!/__TOKEN__/.test(js) && !/__TOKEN__/.test(css) && !/__TOKEN__/.test(tokens), 'no placeholder in css/js');
  assert.match(js, /const TOKEN = \(document\.querySelector\('meta\[name="atg-token"\]'\)/);
  const b = await startServer({ port: 0, lan: true }); const port = b.server.address().port;
  try {
    const main = (await req(port, '/'))[1], phone = (await req(port, '/p/' + b.lanToken, { headers: { host: '192.168.1.20:' + port } }))[1];
    assert.match(main, /<meta name="atg-token" content="[0-9a-f]{32}">/); assert.ok(!main.includes('__TOKEN__'));
    assert.ok(phone.includes(`content="${b.lanToken}"`), 'the phone page carries the phone token only');
    assert.ok(!(await req(port, '/ui/app.js'))[1].match(/[0-9a-f]{32}/g)?.includes(b.lanToken), 'the served script carries no token');
  } finally { stop(b.server); }
});

// ---------- one palette ----------
test('OZ-017 one :root palette: tokens.css holds it, app.css has no :root and no second palette', () => {
  assert.equal([...tokens.matchAll(/:root\s*\{/g)].length, 1);
  assert.doesNotMatch(css, /:root\s*[{,]/, 'app.css must not redefine :root');
  const names = [...tokens.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]);
  assert.equal(new Set(names).size, names.length, 'every token once');
  assert.deepEqual(['--ui-bg', '--ui-card', '--ui-line', '--ui-tx', '--ui-mu', '--ui-acc', '--g0', '--g1', '--sig', '--disp'].filter((n) => !names.includes(n)), []);
  assert.doesNotMatch(css, /--ui-bg:|--g0:|--sig:/, 'no token is defined outside tokens.css');
  assert.doesNotMatch(tokens + css, /#c6f24e|#0a0b0d/i, 'the old graphite+lime palette is gone');
});

test('OZ-017 dead code is gone: applySketch, mRing, .mring, .ovways, .rgbsw', () => {
  for (const k of ['applySketch', 'sketchLayout', 'SKETCHES', 'mRing(']) assert.ok(!js.includes(k), k);
  for (const k of ['.mring', '.ovways', '.rgbsw']) assert.ok(!css.includes(k), k);
  assert.ok(!/class="[^"]*\b(mring|ovways|rgbsw)\b/.test(js + html), 'nothing creates those classes');
});

// ---------- heartbeat ----------
test('OZ-017 heartbeat: monitor page, second page, in-game sync, game detection, extras, monitor and benchmark all run from the one HB timer', () => {
  assert.equal((js.match(/const HB = \(\(\) => \{/g) || []).length, 1);
  assert.equal((js.match(/\bsetTimeout\(beat,/g) || []).length, 1, 'one heartbeat timer');
  for (const re of [/HB\.add\(syncOvl, 3000\)/, /HB\.add\(gameTick, 1500\)/, /HB\.add\(\(\) => \{ const p = \$\('p-mon'\)/, /HB\.add\(\(\) => \{ pageTick\(\); \}, 1000\)/, /HB\.add\(\(\) => \{ if \(!L \|\| !L\.widgets\.some\(\(w\) => XTYPES\.includes\(w\.type\)\)\) return;[\s\S]*?\}, 500\);/]) assert.match(js, re, String(re));
  for (const re of [/setInterval\(syncOvl/, /setInterval\(gameTick/, /setInterval\(draw/, /setInterval\(\(\) => \{ try \{ pageTick/, /setInterval\(\(\) => \{ if \(!L \|\| !L\.widgets\.some/]) assert.doesNotMatch(js, re, String(re));
  assert.match(js, /document\.hidden \? 2000 : BASE/, 'a hidden window only checks once in 2 s');
  assert.match(js, /performance\.now\(\)/, 'monotonic clock, a clock change cannot stall the jobs');
});

test('OZ-017 low power: the animation frame loop and the star loop stop completely', () => {
  assert.match(js, /function animLoop\(ts\) \{ if \(LOWP\) \{ animOn = false; return; \} requestAnimationFrame\(animLoop\);/);
  assert.match(js, /function applyLowPower\(\) \{[^\n]*animKick\(\); \}/, 'switching low power off starts the loop again');
  assert.match(js, /const loop = \(ts\) => \{ if \(!ANIM\(\)\) \{ starRaf = 0; draw\(0\); return; \} starRaf = requestAnimationFrame\(loop\);/);
});

function findPuppeteer() {
  const dirs = [...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean), '/home/claude/scratch5/node_modules', '/home/claude/scratch7/node_modules'];
  for (const d of dirs) { try { return createRequire(path.join(d, 'x.js'))('puppeteer-core'); } catch {} }
  return null;
}
const CHROME = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
const puppeteer = findPuppeteer();
const skipWhy = !puppeteer ? 'SKIP: puppeteer-core not found (set NODE_PATH)' : !CHROME ? 'SKIP: no Chrome' : false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let srv, browser;
after(async () => { if (browser) await browser.close(); if (srv) await new Promise((r) => srv.server.close(r)); });
async function open(qs, lowp) {
  if (!browser) { srv = await startServer({ port: 0 }); browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'], headless: 'new' }); }
  const p = await browser.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !(/status of 404/.test(m.text()) && /\/api\/(summary|story\/|ready)/.test((m.location() && m.location().url) || ''))) errs.push(m.text()); });
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(srv.url, { waitUntil: 'domcontentloaded' });
  await p.evaluate((l) => { localStorage.setItem('atgpanel.wiz', '1'); localStorage.setItem('atgpanel.lang', 'en'); if (l != null) localStorage.setItem('atgpanel.lowpower', l); }, lowp ?? null);
  // count the two endless loops (animLoop, the star loop) apart from the signature line's ribLoop, which settles by itself (the observer debounce also uses rAF, once per DOM change)
  await p.evaluateOnNewDocument(() => { window.__raf = 0; window.__rib = 0; window.__ribAt = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f && (f.name === 'animLoop' || f.name === 'loop')) window.__raf++; if (f && f.name === 'ribLoop') { window.__rib++; window.__ribAt = performance.now(); } return r(f); }; });
  await p.goto(srv.url + qs, { waitUntil: 'networkidle0' }); await sleep(800);
  return { p, errs };
}
const bt = (name, fn) => test(name, { skip: skipWhy, timeout: 60000 }, fn);

bt('OZ-017 heartbeat in the browser: jobs run at their own interval, slower in low power, not while hidden; no console error', async () => {
  const { p, errs } = await open('?nowiz=1');
  const r = await p.evaluate(async () => {
    const out = {}; out.jobs = HB.jobs.length;
    let n = 0; HB.add(() => { n++; }, 500); await new Promise((r) => setTimeout(r, 3300)); out.normal = n;
    n = 0; LOWP = true; await new Promise((r) => setTimeout(r, 3300)); out.low = n; LOWP = false;
    n = 0; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); await new Promise((r) => setTimeout(r, 3300)); out.hidden = n;
    delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); await new Promise((r) => setTimeout(r, 100)); out.back = n;
    return out;
  });
  assert.ok(r.jobs >= 8, 'jobs registered: ' + r.jobs);
  assert.ok(r.normal >= 5 && r.normal <= 7, 'normal mode ~every 500 ms: ' + r.normal);
  assert.ok(r.low >= 1 && r.low <= 3, 'low power every ~1500 ms: ' + r.low);
  assert.equal(r.hidden, 0, 'nothing runs while hidden');
  assert.ok(r.back >= 1, 'jobs run again right when the window is shown');
  assert.deepEqual(errs, []);
});

bt('OZ-017 low power: neither endless animation loop requests a frame; switching it off restarts the loop', async () => {
  const { p, errs } = await open('?nowiz=1', '1');
  // The signature line fades in by itself after the page opens (a few dozen frames, then it stops in low power). How long that takes
  // depends on how busy the machine is, so wait for the state itself (no frame for 400 ms) instead of a fixed time, then measure.
  const t0 = Date.now(); while (!(await p.evaluate(() => performance.now() - window.__ribAt > 400))) { assert.ok(Date.now() - t0 < 20000, 'the signature line never stopped requesting frames in low power'); await sleep(100); }
  const a = await p.evaluate(() => window.__raf), ra = await p.evaluate(() => window.__rib); await sleep(1500); const b = await p.evaluate(() => window.__raf);
  assert.equal(b - a, 0, `rAF calls in 1.5 s with low power on: ${b - a}`);
  assert.equal((await p.evaluate(() => window.__rib)) - ra, 0, 'the signature line is idle too once it has settled');
  assert.equal(await p.evaluate(() => animOn), false);
  await p.evaluate(() => { LOWP = false; applyLowPower(); }); await sleep(600);
  assert.ok((await p.evaluate(() => window.__raf)) - b > 5, 'the loop runs again');
  assert.deepEqual(errs, []);
});

bt('OZ-017 modes still work after the split: ?panel, ?fix, ?fs, ?tab, ?firstrun, ?nowiz, ?overlay, and the computed :root colours', async () => {
  const want = { '--ui-bg': '#151518', '--ui-card': '#1c1c20', '--ui-line': '#2b2b31', '--ui-tx': '#eceae4', '--ui-mu': '#9c988f', '--ui-acc': '#ffa83a', '--g2': '#212126', '--sig': '#ffa83a', '--cpu': '#ffa83a', '--gpu': '#9d7bff' };
  for (const [qs, cls] of [['?panel=1', 'panel'], ['?panel=1&fix=800x480', 'panel'], ['?panel=1&fs=1', 'panel'], ['?overlay=1', 'ovl'], ['?nowiz=1&tab=diag', null], ['?nowiz=1', null]]) {
    const { p, errs } = await open(qs);
    const r = await p.evaluate((w) => ({ cls: [...document.body.classList], root: Object.fromEntries(Object.keys(w).map((k) => [k, getComputedStyle(document.documentElement).getPropertyValue(k).trim()])), live: LIVE, panel: PANEL, nav: !!document.querySelector('#nav button') }), want);
    assert.deepEqual(r.root, want, qs); assert.equal(r.live, true, qs + ' token read from the meta');
    if (cls) assert.ok(r.cls.includes(cls), qs + ' ' + r.cls); else assert.equal(r.nav, true, qs + ' menu');
    assert.deepEqual(errs, [], qs); await p.close();
  }
  const { p, errs } = await open('?firstrun=1'); await sleep(500); assert.deepEqual(errs, []); await p.close();
});

// ---------- packaging ----------
test('OZ-017 packaging carries the new files: npm "files", the installer build, the local installer and the portable build copy the whole ui/ folder', async () => {
  const root = path.join(uiDir, '..');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.files.includes('ui'), 'package.json files has ui');
  for (const f of ['installer/build.ps1', 'installer/install-local.ps1']) assert.match(fs.readFileSync(path.join(root, f), 'utf8'), /@\([^)]*'ui'[^)]*\)/, f + ' copies ui/');
  assert.match(fs.readFileSync(path.join(root, 'tools/make-portable.mjs'), 'utf8'), /\[[^\]]*'ui'[^\]]*\]/, 'make-portable copies ui/');
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) return;   // npm missing: the checks above still ran
  const names = JSON.parse(r.stdout)[0].files.map((f) => f.path);
  for (const f of ['ui/index.html', 'ui/tokens.css', 'ui/app.css', 'ui/app.js']) assert.ok(names.includes(f), f + ' is in the npm package');
});
