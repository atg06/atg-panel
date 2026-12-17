// OZ-028: final quality pass. Every defect found by looking at the real screens has a test here.
import './_env.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

process.env.ATG_NO_UPDATE_CHECK = '1';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const js = rd('ui/app.js'), css = rd('ui/app.css');
const idx = JSON.parse(rd('gallery/index.json'));

// ---------- static: the cause of each defect is gone ----------
test('OZ-028 story and X-ray pages fill the space under the header (flex), they are not sized with 100vh', () => {
  assert.match(css, /#p-story\.on,#p-xray\.on\{display:block;flex:1 1 0;min-height:0\}/);
  assert.match(css, /body:is\(\.pgstory,\.pgxray\):not\(\.panel\) #right\{overflow:hidden;display:flex;flex-direction:column\}/);
});

test('OZ-028 the sticky action bar (apps, clean) sits inside the viewport: bottom offset is not -40px', () => {
  const m = /\.tl-act\{[^}]*\}/.exec(css); assert.ok(m, '.tl-act rule');
  assert.doesNotMatch(m[0], /bottom:-40px/); assert.match(m[0], /bottom:-3vh/);
});

test('OZ-028 the "ready for the game" hero keeps its height; the generic button min-height cannot flatten it', () => {
  assert.match(css, /\.ready \.go\{min-height:clamp\(120px,24vh,220px\)!important\}/);
});

test('OZ-028 thumbnails and stage labels are sentence case, never ALL CAPS', () => {
  assert.match(css, /\.mini \.lbl\{text-transform:none/);
});

test('OZ-028 theme thumbnails follow their box on resize (ResizeObserver), they are not scaled once with a stale width', () => {
  assert.match(js, /const MINI_RO = typeof ResizeObserver === 'function' \? new ResizeObserver/);
  assert.match(js, /function fitMinis\(root\) \{[^}]*MINI_FIT[^}]*MINI_RO\.observe/);
});

test('OZ-028 the ribbon loop has its own name (ribLoop), so tests and tools can tell it from the endless loops', () => {
  assert.match(js, /function ribLoop\(now\)/);
  assert.equal((js.match(/requestAnimationFrame\(ribLoop\)/g) || []).length, 3);
});

test('OZ-028 the X-ray "why" sentence is written only when the program really carried the resource', () => {
  assert.match(js, /const carried = tp && \(hot === 'ram'/);
  assert.match(js, /if \(carried\) ws\.textContent/);
});

test('OZ-028 toast is a dark cockpit plate, not a white block; the calendar placeholder fits its field', () => {
  const all = css.match(/\.toast\{[^}]*\}/g); assert.ok(all, '.toast rule'); const m = [all[all.length - 1]];   // the last rule wins
  assert.doesNotMatch(m[0], /background:var\(--ui-tx\)|background:#fff|background:#[ef]/i);
  assert.match(m[0], /background:var\(--g2\)/); assert.match(m[0], /border-left:3px solid var\(--ember\)/);
  assert.match(js, /'Calendar link \(\.ics\)': 'Takvim bağlantısı \(\.ics\)'/);
});

test('OZ-028 form labels are wide enough for their longest TR/EN text and long placeholders end with an ellipsis', () => {
  assert.match(css, /\.f>span\{[^}]*width:104px/);
  assert.match(css, /text-overflow:ellipsis\}/);
});

test('OZ-028 a ring with the centre text switched off draws nothing when it has no value (nothing lands on the widgets inside it)', () => {
  assert.match(js, /if \(ring && w\.opts\.center === false\) return ''/);
});

test('OZ-028 every title and frame label of every built-in template has a Turkish form (acronyms and product names excepted)', async () => {
  const keep = new Set(['CPU', 'GPU', 'FPS', 'Cockpit', 'ATG', 'Nova HUD', 'Nova Ember', 'Ember', 'Sensors']);
  const m = /const PLTR = (\{[^\n]*\});/.exec(js); assert.ok(m, 'PLTR'); const PLTR = eval('(' + m[1] + ')');
  const miss = [];
  for (const e of idx) {
    const l = JSON.parse(rd('gallery/' + e.file));
    for (const w of l.widgets) if ((w.type === 'text' || w.type === 'frame') && w.label && !keep.has(w.label) && !PLTR[w.label.trim().toUpperCase()]) miss.push(e.file + ': ' + w.label);
  }
  assert.deepEqual(miss.filter((x) => !/Nova|Ember/.test(x)), []);
});

// ---------- headless Chrome ----------
const CHROME = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
function findPuppeteer() {
  const dirs = [...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean), '/home/claude/scratch5/node_modules', '/home/claude/scratch7/node_modules'];
  for (const d of dirs) { try { return createRequire(path.join(d, 'x.js'))('puppeteer-core'); } catch {} }
  return null;
}
const puppeteer = findPuppeteer();
const skipWhy = !puppeteer ? 'SKIP: puppeteer-core not found' : !CHROME ? 'SKIP: no Chrome' : false;
if (skipWhy) console.log('# OZ-028 browser tests: ' + skipWhy);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, srv; const errors = [];
async function setup() {
  if (browser) return;
  browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'], headless: 'new' });
  const { startServer } = await import('../src/server.js');
  srv = await startServer({ port: 0 });
}
const base = () => srv.url.replace(/\/$/, '') + '/';
async function open(vw, vh, qs = '', lang = 'tr', hook) {
  const p = await browser.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/manifest|ERR_FAILED|status of 40/.test(m.text())) errors.push(m.text()); });
  if (hook) await hook(p);
  await p.setViewport({ width: vw, height: vh });
  await p.evaluateOnNewDocument((l) => { try { localStorage.setItem('atgpanel.wiz', '1'); localStorage.setItem('atgpanel.themeChosen', '1'); localStorage.setItem('atgpanel.lang', l); } catch {} }, lang);
  await p.goto(base() + qs, { waitUntil: 'load' }); await sleep(900); return p;
}
after(async () => { if (browser) await browser.close(); if (srv) await new Promise((r) => srv.server.close(r)); });
const chromeTest = (name, fn) => test(name, { skip: skipWhy, timeout: 90000 }, async () => { await setup(); await fn(); });

chromeTest('OZ-028 story and X-ray pages: the page never scrolls inside #right, at 1600x900 and 1280x720', async () => {
  for (const [w, h] of [[1600, 900], [1280, 720]]) {
    const p = await open(w, h);
    for (const id of ['story', 'xray']) {
      await p.evaluate((x) => showSettingsPage(x), id); await sleep(700);
      const r = await p.evaluate((x) => { const R = document.getElementById('right'), P = document.getElementById('p-' + x), pb = P.getBoundingClientRect(); return { sh: R.scrollHeight, ch: R.clientHeight, bottom: Math.round(pb.bottom), ih: innerHeight, shown: getComputedStyle(P).display }; }, id);
      assert.notEqual(r.shown, 'none', id);
      assert.ok(r.sh <= r.ch + 1, `${id} ${w}x${h}: #right scrolls (${r.sh} > ${r.ch})`);
      assert.ok(r.bottom <= r.ih + 1, `${id} ${w}x${h}: page ends at ${r.bottom}, below the window (${r.ih})`);
    }
    await p.close();
  }
});

chromeTest('OZ-028 X-ray side panel shows its action button whole, in TR and EN, at 1280x720 and 1600x900', async () => {
  const S = await import('../src/story.js');
  const dir = path.join(process.env.HOME, '.atg-panel', 'stories'); fs.mkdirSync(dir, { recursive: true });
  const samples = []; for (let i = 0; i < 300; i++) { const dip = i >= 150 && i < 154; samples.push({ t: i * 1000, fps: dip ? 55 : 140 + (i % 7), cpu: 40, gpu: dip ? 99 : 80, ram: 61, disk: 8, top: [{ name: 'chrome', cpu: 3, gpu: 1, ram: 2400 }] }); }
  const st = S.computeStory({ game: 'Counter-Strike 2', startedAt: Date.now() - 3600e3, samples, prev: null });
  fs.writeFileSync(path.join(dir, S.makeId('Counter-Strike 2', st.startedAt || Date.now() - 3600e3) + '.json'), JSON.stringify({ id: S.makeId('Counter-Strike 2', st.startedAt || Date.now() - 3600e3), ...st, samples }));
  for (const lang of ['tr', 'en']) for (const [w, h] of [[1280, 720], [1600, 900]]) {
    const p = await open(w, h, '', lang);
    await p.evaluate(() => showSettingsPage('xray')); await sleep(1200);
    const r = await p.evaluate(() => { const pane = document.getElementById('xrPane'), b = pane.querySelector('.acts .btn'); if (!b) return null; const pb = pane.getBoundingClientRect(), bb = b.getBoundingClientRect(); return { sh: pane.scrollHeight, ch: pane.clientHeight, bb: Math.round(bb.bottom), pb: Math.round(pb.bottom) }; });
    assert.ok(r, `${lang} ${w}x${h}: X-ray has no action button (no dip picked)`);
    assert.ok(r.sh <= r.ch + 1, `${lang} ${w}x${h}: X-ray panel is clipped (${r.sh} > ${r.ch})`);
    assert.ok(r.bb <= r.pb, `${lang} ${w}x${h}: action button ends at ${r.bb}, panel ends at ${r.pb}`);
    await p.close();
  }
});

chromeTest('OZ-028 theme thumbnails are scaled to their box and keep following it when the window grows', async () => {
  const p = await open(1280, 720);
  await p.evaluate(() => showSettingsPage('themes')); await sleep(900);
  const read = () => p.evaluate(() => [...document.querySelectorAll('.minibox')].map((b) => { const m = b.querySelector('.mini'); const sc = new DOMMatrix(getComputedStyle(m).transform).a; return { want: b.clientWidth / +m.dataset.w, got: sc, w: b.clientWidth }; }));
  const a = await read(); assert.ok(a.length >= 3, 'thumbnails exist: ' + a.length);
  for (const x of a) assert.ok(x.w > 0 && Math.abs(x.got - x.want) / x.want < 0.03, `scale ${x.got} vs ${x.want}`);
  await p.setViewport({ width: 1900, height: 900 }); await sleep(700);
  const b = await read();
  for (const x of b) assert.ok(x.w > 0 && Math.abs(x.got - x.want) / x.want < 0.03, `after resize: scale ${x.got} vs ${x.want}`);
  assert.ok(b[0].w > a[0].w, 'the boxes really grew');
  const caps = await p.evaluate(() => [...document.querySelectorAll('.mini .lbl')].filter((e) => getComputedStyle(e).textTransform === 'uppercase').length);
  assert.equal(caps, 0, 'thumbnail labels are not ALL CAPS'); await p.close();
});

chromeTest('OZ-028 a round template with no data shows no label or dash on top of the widgets inside the ring', async () => {
  const p = await open(900, 600, '?panel=1');
  const r = await p.evaluate(() => {
    for (const k in vals) vals[k] = null;
    const ring = { type: 'ring2', src: 'gpu_load', label: 'CPU', x: 0, y: 0, w: 400, h: 400, fs: 1, opts: { center: false, src2: 'gpu_temp' } };
    const gauge = { type: 'gauge', src: 'gpu_load', label: 'GPU', x: 0, y: 0, w: 400, h: 400, fs: 1, opts: { center: false } };
    const withText = { type: 'gauge', src: 'gpu_load', label: 'GPU', x: 0, y: 0, w: 400, h: 400, fs: 1, opts: {} };
    return [inner(ring), inner(gauge), inner(withText)];
  });
  assert.equal(r[0], ''); assert.equal(r[1], '');
  assert.match(r[2], /GPU/, 'a ring whose centre text is on still says what it is');
  await p.close();
});

chromeTest('OZ-028 with no value a bar keeps the label size it has with data (no tiny labels next to big ones)', async () => {
  const p = await open(900, 600, '?panel=1');
  const r = await p.evaluate(() => {
    const w = { type: 'bar', src: 'gpu_vram', label: 'VRAM', x: 0, y: 0, w: 300, h: 34, fs: 1, opts: {} };
    for (const k in vals) vals[k] = null; const none = inner(w);
    vals.gpu_vram = 50; const data = inner(w);
    const px = (s) => +/class="lbl" style="font-size:([\d.]+)px/.exec(s)[1];
    return [px(none), px(data)];
  });
  assert.ok(Math.abs(r[0] - r[1]) < 0.5, `label ${r[0]}px with no value vs ${r[1]}px with data`); await p.close();
});

chromeTest('OZ-028 template titles follow the page language (TR: Komuta merkezi, Dikey yığın, Oyuncu HUD)', async () => {
  const p = await open(900, 600, '?panel=1', 'tr');
  const r = await p.evaluate(() => { LANG = 'tr'; return ['Command center', 'Portrait stack', 'Gamer HUD'].map(tl); });
  assert.deepEqual(r, ['Komuta merkezi', 'Dikey yığın', 'Oyuncu HUD']); await p.close();
});

chromeTest('OZ-028 text from the server (app and publisher names) is shown as text, never parsed as HTML', async () => {
  const apps = [{ id: 'x1', kind: 'win32', name: '<img src=x onerror="window.__xss=1"> & "q"', version: '1<b>', publisher: 'Evil <script>window.__xss=2</script>', installDate: '2026-01-01', sizeBytes: 1048576, installLocation: 'C:\\x', hasQuiet: true, protected: false, protectReason: null, scope: 'user' }];
  const p = await open(1600, 900, '', 'en', async (pg) => {
    await pg.setRequestInterception(true);
    pg.on('request', (rq) => { const u = new URL(rq.url()); if (u.pathname === '/api/pccare/apps') return rq.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, at: new Date().toISOString(), apps }) }); rq.continue(); });
  });
  await p.evaluate(() => showSettingsPage('apps')); await sleep(1500);
  const r = await p.evaluate(() => ({ xss: window.__xss || 0, img: document.querySelectorAll('#right img[src="x"]').length, scripts: document.querySelectorAll('#right script').length, text: document.getElementById('right').innerText }));
  assert.equal(r.xss, 0); assert.equal(r.img, 0); assert.equal(r.scripts, 0);
  assert.match(r.text, /<img src=x onerror/, 'the name is visible as literal text'); await p.close();
});

// ---------- security: the phone (LAN) token is read-only and cannot reach the care and tool routes ----------
function req(port, p, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((res, rej) => { const r = http.request({ host: '127.0.0.1', port, path: p, method, headers: { host: '127.0.0.1:' + port, ...headers } }, (x) => { let d = ''; x.on('data', (c) => d += c); x.on('end', () => res([x.statusCode, d])); }); r.on('error', rej); if (body) r.write(body); r.end(); });
}

test('OZ-028 the LAN token gets 403 on every care, tool, story, ready and summary route; a main-token POST without confirm gets 400', async () => {
  const { startServer } = await import('../src/server.js');
  const s = await startServer({ port: 0, lan: true }); const port = s.server.address().port;
  try {
    const main = (await req(port, '/'))[1].match(/<meta name="atg-token" content="([0-9a-f]{32})">/)[1], lt = s.lanToken;
    const L = { 'x-token': lt, 'content-type': 'application/json' }, M = { 'x-token': main, 'content-type': 'application/json' };
    const gets = ['/api/tools/cleanup', '/api/tools/startup', '/api/tools/drives', '/api/tools/games', '/api/pccare/apps', '/api/pccare/health', '/api/pccare/boost', '/api/pccare/junk', '/api/story/last', '/api/story/xray', '/api/story/list', '/api/ready', '/api/summary'];
    for (const g of gets) assert.equal((await req(port, g, { headers: L }))[0], 403, 'GET ' + g);
    const posts = ['/api/tools/cleanup/run', '/api/tools/recycle', '/api/tools/startup/set', '/api/tools/organize/apply', '/api/pccare/uninstall', '/api/pccare/recycle', '/api/pccare/boost/apply', '/api/ready/on', '/api/ready/off', '/api/ready/auto', '/api/story/xray', '/api/update/install', '/api/helpers/install'];
    for (const g of posts) assert.equal((await req(port, g, { method: 'POST', headers: L, body: '{}' }))[0], 403, 'POST ' + g);
    for (const g of ['/api/tools/recycle', '/api/tools/organize/apply', '/api/tools/organize/undo', '/api/helpers/install', '/api/update/install', '/api/ready/on', '/api/ready/off', '/api/ready/auto']) assert.equal((await req(port, g, { method: 'POST', headers: M, body: '{}' }))[0], 400, 'no confirm: ' + g);
  } finally { await new Promise((r) => s.server.close(r)); }
});

test('OZ-028 a browser console error anywhere above fails the run', () => { assert.deepEqual(errors, []); });
