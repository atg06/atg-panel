// OZ-005 new UI design: locks the design plan (palette, type, rules) and the bugs found in the old UI.
// (a) static checks on ui/index.html, (b) behaviour checks in headless Chrome (skipped with a message when puppeteer-core or Chrome is missing).
import './_env.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { uiCombined } from './_ui.mjs';

process.env.ATG_NO_UPDATE_CHECK = '1';   // no network; /api/update still reports the current version
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = uiCombined();   // index.html + tokens.css + app.css + app.js, in load order
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const lower = html.toLowerCase();
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const markup = html.replace(/<script>[\s\S]*?<\/script>/g, '').replace(/<style>[\s\S]*?<\/style>/g, '');
const lastVar = (name) => { const all = [...html.matchAll(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})', 'g'))]; return all.length ? all[all.length - 1][1].toLowerCase() : null; };
const hue = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return { r, g, b }; };
const isBlueish = (hex) => { const { r, g, b } = hue(hex); return b - Math.max(r, g) > 12; };

const has = (re, msg) => assert.ok(re.test(html), msg || String(re));
const hasNo = (re, msg) => assert.ok(!re.test(html), msg || String(re));
// ---------- (a) static ----------
test('OZ-005 the one action colour is Ember #FFA83A (accent variable and signature variable)', () => {
  assert.equal(lastVar('ui-acc'), '#ffa83a');
  assert.equal(lastVar('sig'), '#ffa83a');
});

test('OZ-005 every colour of the design plan is defined', () => {
  for (const c of ['#151518', '#1c1c20', '#2b2b31', '#eceae4', '#9c988f', '#ffa83a', '#2fd3f5', '#9d7bff', '#7bd88f', '#e5c96b', '#ffc24a', '#ff5e5b']) assert.ok(lower.includes(c), 'missing ' + c);
  assert.equal(lastVar('ui-bg'), '#151518');   // Gunmetal page
  assert.equal(lastVar('ui-card'), '#1c1c20');   // Plate surface
  assert.equal(lastVar('ui-line'), '#2b2b31');   // Seam
  assert.equal(lastVar('ui-tx'), '#eceae4');   // Chalk text
  assert.equal(lastVar('ui-mu'), '#9c988f');   // Ash secondary text
});

test('OZ-005 no blue main surface: page, card, line, text and action colours are not blue', () => {
  for (const v of ['ui-bg', 'ui-card', 'ui-line', 'ui-tx', 'ui-mu', 'ui-acc', 'ui-hi', 'g0', 'g1', 'g2', 'g3', 'g4']) {
    const c = lastVar(v); assert.ok(c, v + ' defined'); assert.equal(isBlueish(c), false, `--${v} ${c} is blue`);
  }
});

test('OZ-005 numbers use Bahnschrift with tabular figures', () => {
  has(/--disp:\s*Bahnschrift\b/);
  has(/font-variant-numeric:\s*tabular-nums/);
});

test('OZ-005 the signature line (the ribbon canvas) exists and uses ice, violet and ember', () => {
  has(/<canvas id="ribbon"/);
  const m = /const RIB = \(\(\) => \{[\s\S]*?addColorStop\(0, rgb\(C\.ice[\s\S]*?addColorStop\(\.55, rgb\(C\.violet[\s\S]*?addColorStop\(1, rgb\(C\.ember/.exec(html); assert.ok(m, 'ribbon gradient ice, violet, ember');
  for (const c of ['#2fd3f5', '#9d7bff', '#ffa83a']) assert.ok(new RegExp(c, 'i').test(html), c);
});

test('OZ-005 case-screen theme names are untouched (Dark HUD, White cards, Simple)', () => {
  for (const n of ['Dark HUD', 'White cards', 'Simple']) assert.ok(new RegExp(`^\\s*'${n}': `, 'm').test(html), n);
});

test('OZ-005 no hidden "Advanced" section: no menu item, no fold-away <details>', () => {
  assert.doesNotMatch(markup, /<details/i, 'no static <details>');
  for (const m of html.matchAll(/<details(?![^>]*\bopen\b)([^>]*)>/g)) assert.match(m[1], /class="adv"/, 'every generated <details> is class adv, which is forced open');
  has(/details\.adv:not\(\[open\]\)[^;]*d\.open = true/, 'forced-open observer');
  has(/details\.adv > summary'\)\) e\.preventDefault\(\)/, 'summary click cannot fold it');
  const ctx = vm.createContext({}); const pages = vm.runInContext('(' + /const PAGES = (\[[\s\S]*?\n {2}\]);/.exec(html)[1] + ')', ctx);
  assert.ok(pages.length > 10);
  assert.equal(pages.filter((p) => p.main && p.adv).length, 0, 'an Advanced page is not a main menu item');
  const navg = /const NAVG = (\[[^\n]*\]);/.exec(html); assert.ok(navg);
  const groups = vm.runInNewContext(navg[1]); assert.ok(!JSON.stringify(groups).toLowerCase().includes('advanced'));
  assert.ok(!pages.filter((p) => groups.some(([, ids]) => ids.includes(p.id))).some((p) => p.adv), 'menu pages are not adv pages');
});

test('OZ-005 a new alert rule defaults to GPU > 90 (80 degrees is normal for the owner)', () => {
  const m = /\$\('rAdd'\)\.onclick = \(\) => \{[^\n]*rules\.push\((\{[^}]*\})\)/.exec(html); assert.ok(m, 'rAdd handler');
  const r = vm.runInNewContext('(' + m[1].replace(/rid\(\)/, '1') + ')');
  assert.equal(r.src, 'gpu_temp'); assert.equal(r.op, '>'); assert.equal(r.val, 90);
  has(/gpu_temp: \{[^}]*warn: 85, bad: 90/);
});

test('OZ-005 every menu item has both a Turkish and an English text', () => {
  const pages = vm.runInNewContext('(' + /const PAGES = (\[[\s\S]*?\n {2}\]);/.exec(html)[1] + ')');
  const groups = vm.runInNewContext(/const NAVG = (\[[^\n]*\]);/.exec(html)[1]);
  const ids = groups.flatMap(([, i]) => i); assert.ok(ids.length >= 12);
  const hasTr = (s) => new RegExp(`'${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'\\s*:\\s*'[^']+'`).test(html);
  const need = [...groups.map((g) => g[0])];
  for (const id of ids) { const p = pages.find((x) => x.id === id); assert.ok(p, 'page ' + id); assert.ok(p.name && p.intro, id + ' has English name and intro'); assert.match(html, new RegExp(`\\b${id}:`), 'icon for ' + id); need.push(p.name, p.intro); }
  const missing = need.filter((s) => !hasTr(s)); assert.deepEqual(missing, []);
  const icons = /const ICON = \{([\s\S]*?)\n\s*\};/.exec(html); if (icons) for (const id of ids) assert.match(icons[1], new RegExp(`\\b${id}\\s*:`), 'ICON.' + id);
});

test('OZ-005 hwShort never returns a sample hardware name in live mode', () => {
  const src = /function hwShort\(part\) \{[\s\S]*?\n\}\n/.exec(html); assert.ok(src, 'hwShort');
  const run = (live, hw) => { const ctx = vm.createContext({ LIVE: live, hwData: hw, TOKEN: 't', fetch: () => new Promise(() => {}) }); return vm.runInContext(src[0] + '\n[hwShort("gpu"), hwShort("cpu")]', ctx); };
  const J = JSON.stringify;
  assert.equal(J(run(true, null)), J(['–', '–']));
  assert.equal(J(run(false, null)), J(['RTX 4090', 'Core i9']));
  assert.equal(J(run(true, { gpus: [{ name: 'NVIDIA GeForce RTX 3070' }], cpu: { name: 'AMD Ryzen 7 5800X 8-Core Processor' } })), J(['RTX 3070', 'Ryzen 7 5800X']));
});

test('OZ-005 the contrast line and the footer/shortcut repaint hooks are translatable and wired', () => {
  has(/t\('Contrast: '\)\}\$\{t\('text'\)\}/, 'contrast line goes through t()');
  hasNo(/[`>]Contrast: \$\{/, 'no raw English contrast text node');
  has(/'Contrast: ': 'Kontrast: '/);
  has(/const footHtml = \(\) => \{[^\n]*const v = \$\('navVer'\) \? \$\('navVer'\)\.textContent : '';[^\n]*\$\('navVer'\)\.textContent = v;/, 'footer keeps the version when rebuilt');
  has(/\$\('lang'\)\.addEventListener\('change', \(\) => setTimeout\(\(\) => \{ nav\.innerHTML = navHtml\(\); try \{ footHtml\(\)/);
  has(/getElementById\('lang'\)[^\n]*querySelectorAll\('button'\)\.forEach\(\(x\) => x\.classList\.toggle\('on', x\.dataset\.l === LANG\)\)[^\n]*\$\('hkBox'\)[^\n]*hkRender\(\)/, 'header switch + shortcuts repaint on language change');
});

test('OZ-005 autoFitDevice also considers monitor sizes (not only the small case screens)', () => {
  const src = /function autoFitDevice\(\) \{[\s\S]*?\n\}\n/.exec(html); assert.ok(src);
  assert.match(src[0], /devicePixelRatio/, 'closest size to the real screen');
  assert.match(src[0], /x\.round \|\| x\.overlay \|\| x\.w < 400/, 'overlay and round are skipped, monitors are not');
  assert.doesNotMatch(src[0], /\.mon\b/, 'monitor entries are not excluded');
  for (const k of ['fhd', 'qhd-1440', 'uhd-4k']) assert.match(html, new RegExp(`'${k}': \\{ name: [^}]*\\}`));
});

// ---------- (b) behaviour in headless Chrome ----------
const CHROME = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
function findPuppeteer() {
  const dirs = [...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean), '/home/claude/scratch5/node_modules', '/home/claude/scratch7/node_modules'];
  for (const d of dirs) { try { return createRequire(path.join(d, 'x.js'))('puppeteer-core'); } catch {} }
  return null;
}
const puppeteer = findPuppeteer();
const skipWhy = !puppeteer ? 'SKIP: puppeteer-core not found (set NODE_PATH to a node_modules that has it)' : !CHROME ? 'SKIP: no Chrome at /usr/bin/google-chrome' : false;
if (skipWhy) console.log('# OZ-005 browser tests: ' + skipWhy);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let srv, browser, base; const errors = [];
async function setup() {
  if (browser) return;
  const { startServer } = await import('../src/server.js');
  srv = await startServer({ port: 0 }); base = srv.url;
  browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'], headless: 'new' });
}
// older servers lack the optional cockpit endpoints (summary, story, ready): the browser logs their 404 itself, the UI shows an empty state
const optional404 = (m) => /status of 404/.test(m.text()) && /\/api\/(summary|story\/|ready)/.test((m.location() && m.location().url) || '');
async function openPage(vw, vh, qs, lang = 'en') {
  const p = await browser.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !optional404(m)) errors.push(m.text()); });
  await p.setViewport({ width: vw, height: vh });
  await p.goto(base, { waitUntil: 'domcontentloaded' });
  await p.evaluate((l) => { localStorage.setItem('atgpanel.wiz', '1'); localStorage.setItem('atgpanel.lang', l); }, lang);
  await p.goto(base + qs, { waitUntil: 'networkidle0' }); await sleep(1200);
  return p;
}
after(async () => { if (browser) await browser.close(); if (srv) await new Promise((r) => srv.server.close(r)); });
const chromeTest = (name, fn) => test(name, { skip: skipWhy, timeout: 60000 }, async () => { await setup(); await fn(); });

chromeTest('OZ-005 language change repaints the header TR/EN switch, keeps the footer version and rebuilds the Shortcuts page', async () => {
  const p = await openPage(1600, 900, '?nowiz=1');
  await p.evaluate(() => updCheck()); await sleep(300);
  const snap = () => p.evaluate(() => ({ lang: LANG, on: [...document.querySelectorAll('#langSw button.on')].map((b) => b.dataset.l), ver: (document.getElementById('navVer') || {}).textContent, keys: (document.querySelector('#hkBox h3') || {}).textContent, nav: document.querySelector('#nav button span').textContent }));
  await p.evaluate(() => renderRules()); await sleep(200);
  const en = await snap();
  assert.deepEqual([en.lang, en.on, en.ver, en.keys, en.nav], ['en', ['en'], 'v' + pkg.version.split('-')[0], 'Shortcuts', 'Monitoring']);
  await p.evaluate(() => { const s = document.getElementById('lang'); s.value = 'tr'; s.dispatchEvent(new Event('change')); }); await sleep(900);
  const tr = await snap();
  assert.deepEqual([tr.lang, tr.on, tr.ver, tr.keys, tr.nav], ['tr', ['tr'], 'v' + pkg.version.split('-')[0], 'Kısayollar', 'İzleme']);
  await p.click('#langSw button[data-l=en]'); await sleep(900);   // and back through the header switch itself
  const back = await snap();
  assert.deepEqual([back.lang, back.on, back.ver, back.keys], ['en', ['en'], 'v' + pkg.version.split('-')[0], 'Shortcuts']);
  await p.close();
});

chromeTest('OZ-005 a 2560x1440 panel window is never fitted to a small case-screen size such as 480x272', async () => {
  const p = await openPage(2560, 1440, '?panel=1');
  const res = await p.evaluate(() => { const out = []; for (const k in DEV) { const d = DEV[k]; if (d.round || d.overlay) continue; L.device = k; L.autofit = true; try { autoFitDevice(); } catch (e) { out.push([k, 'ERR ' + e.message]); continue; } out.push([k, L.device, DEV[L.device].w]); } return out; });
  assert.ok(res.length >= 10, 'looked at many screen sizes');
  assert.equal(res.filter((r) => r[1] === 'usb-480x272' && r[0] !== 'usb-480x272').length, 0, 'nothing is squashed into 480x272');
  assert.equal(res.filter((r) => r[1] !== r[0] && r[2] < 1920).length, 0, 'a refit on a 1440p window lands on a monitor-size layout: ' + JSON.stringify(res.filter((r) => r[1] !== r[0] && r[2] < 1920)));
  assert.ok(res.some((r) => r[1] !== r[0] && r[1] === 'qhd-1440'), 'some shape is refitted to the 2560x1440 monitor layout');
  await p.close();
  const q = await openPage(480, 272, '?panel=1');   // the real small screen keeps its own layout
  await q.evaluate(() => { useLayout(TEMPLATES['4.3" Strip (480×272)']('none')); L.autofit = true; autoFitDevice(); }); await sleep(300);
  assert.equal(await q.evaluate(() => L.device), 'usb-480x272');
  await q.close();
});

chromeTest('OZ-005 the main window and the panel window log 0 console errors', async () => {
  const p = await openPage(1600, 900, '?nowiz=1', 'tr'); await sleep(500);
  for (const id of ['mon', 'games', 'themes', 'tools', 'helpers']) { await p.evaluate((i) => document.querySelector(`#nav button[data-pg=${i}]`).click(), id); await sleep(250); }
  await p.close();
  const q = await openPage(1280, 720, '?panel=1'); await sleep(800); await q.close();
  assert.deepEqual(errors, []);
});
