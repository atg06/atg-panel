// OZ-026: case screen (?panel=1), in-game overlay and phone link in the cockpit language; gallery is the source of the built-in templates.
import './_env.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { uiCombined } from './_ui.mjs';

process.env.ATG_NO_UPDATE_CHECK = '1';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = uiCombined(), js = rd('ui/app.js'), css = rd('ui/app.css');
const idx = JSON.parse(rd('gallery/index.json'));

test('OZ-026 the gallery is the source: make-gallery.py never rebuilds layouts from TEMPLATES and --check passes', () => {
  const py = rd('tools/make-gallery.py');
  assert.doesNotMatch(py, /TEMPLATES\[|sync_playwright/, 'the script must not regenerate the gallery from code');
  assert.match(py, /GALLERY-DATA:BEGIN/);
  const r = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['-I', path.join(root, 'tools/make-gallery.py'), '--check'], { encoding: 'utf8' });
  if (r.error) return;   // no python on this machine
  assert.equal(r.status, 0, 'gallery/*.json and the GAL block in ui/app.js are out of sync: run python3 -I tools/make-gallery.py\n' + r.stdout + r.stderr);
});

test('OZ-026 GAL in ui/app.js equals the gallery files (minus widget ids)', () => {
  const m = /const GAL = (\{[\s\S]*?\});\n\/\* GALLERY-DATA:END \*\//.exec(js); assert.ok(m, 'GAL block');
  const gal = JSON.parse(m[1]);
  for (const e of idx) {
    const l = JSON.parse(rd('gallery/' + e.file)); l.widgets.forEach((w) => delete w.id);
    assert.deepEqual(gal[e.file.replace('.json', '')], l, e.file);
  }
  assert.equal(Object.keys(gal).length, idx.length);
});

test('OZ-026 no old colour words in gallery or template names; old names live on as aliases', () => {
  const bad = /\((gold|acid green|amber|racing|crimson|magenta)[^)]*\)/i;
  for (const e of idx) assert.doesNotMatch(e.name, bad, e.name);
  const a = js.indexOf('const TEMPLATES = {'), b = js.indexOf('\n};', a);
  for (const m of js.slice(a, b).matchAll(/^ {2}'([^']+)'\s*:/gm)) assert.doesNotMatch(m[1], bad, m[1]);
  const all = idx.flatMap((e) => e.aliases || []);
  for (const old of ['Neon Ring (gold, round)', 'Gamer HUD (acid green)', 'Ember Dashboard (amber)', 'Cockpit (racing)', 'Stealth Carbon (crimson)']) assert.ok(all.includes(old), 'alias ' + old);
  for (const n of ['Neon Ring', 'Gamer HUD', 'Ember Dashboard', 'Cockpit', 'Stealth Carbon']) assert.ok(idx.some((e) => e.name === n), n);
});

test('OZ-026 gallery labels read as sentences (no ALL CAPS words except acronyms)', () => {
  const ACR = new Set(['CPU', 'GPU', 'RAM', 'VRAM', 'FPS', 'SSD', 'HUD', 'ATG', 'RPM', 'AIO', 'DL', 'UL', 'W']);
  for (const e of idx) {
    const l = JSON.parse(rd('gallery/' + e.file));
    for (const w of l.widgets) for (const lab of [w.label, w.opts && w.opts.label2]) for (const word of String(lab || '').split(/\s+/)) {
      const c = word.replace(/[^A-Za-z]/g, ''); if (c.length >= 3 && c === c.toUpperCase()) assert.ok(ACR.has(c), `${e.file}: "${lab}" has the caps word ${c}`);
    }
  }
});

test('OZ-026 the preview and the real overlay are drawn by the same component', () => {
  assert.match(js, /function hudGroup\(parent, lay\)/);
  const ra = /function renderAll\(\) \{[\s\S]*?\n\}\n/.exec(js)[0]; assert.match(ra, /hudGroup\(wl, L\)/, 'renderAll (the overlay window) uses hudGroup');
  const hm = /function hudMount\([\s\S]*?\n\}\n/.exec(js)[0]; assert.match(hm, /hudGroup\(st, lay\)/, 'the settings preview uses hudGroup');
  assert.doesNotMatch(js, /class="ovprev"/, 'the old hand-made mock-up is gone');
  assert.match(js, /hudMount\(\$\('hudBox'\), hudLayout\(\)\)/);
  assert.match(css, /body\.ovl \.w \.val[^{]*\{text-shadow/, 'readability shadow in the overlay');
  assert.match(css, /#ovg \.ovbg,\.hudstage \.ovbg\{background:rgba\(21,21,24,\.74\)/, 'dark translucent plate');
});

test('OZ-026 label and value classes have no uppercase transform on the stage; sentence-case helper exists', () => {
  assert.match(css, /#stage \.lbl,\.hudstage \.lbl\{text-transform:none/);
  assert.doesNotMatch(js.slice(js.indexOf('function inner(w)'), js.indexOf('const ALIGNABLE')), /text-transform:uppercase|toLocaleUpperCase/);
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
if (skipWhy) console.log('# OZ-026 browser tests: ' + skipWhy);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, srv; const errors = [];
async function setup() { if (browser) return; browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'], headless: 'new' }); }
const FILE = 'file://' + path.join(root, 'ui', 'index.html');
async function open(vw, vh, url, lang = 'tr') {
  const p = await browser.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/manifest|ERR_FAILED|status of 40/.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: vw, height: vh });
  await p.evaluateOnNewDocument((l) => { try { localStorage.setItem('atgpanel.wiz', '1'); localStorage.setItem('atgpanel.lang', l); localStorage.setItem('atgpanel.lowpower', '0'); } catch {} }, lang);
  await p.goto(url, { waitUntil: 'load' }); await sleep(700); return p;
}
after(async () => { if (browser) await browser.close(); if (srv) await new Promise((r) => srv.server.close(r)); });
const chromeTest = (name, fn) => test(name, { skip: skipWhy, timeout: 90000 }, async () => { await setup(); await fn(); });

chromeTest('OZ-026 ring gauges exist only on round AIO templates; every template builds', async () => {
  const p = await open(900, 600, FILE + '?panel=1');
  const r = await p.evaluate(() => Object.keys(TEMPLATES).map((k) => { const l = sanitizeLayout(TEMPLATES[k]()); return [k, !!DEV[l.device].round, l.widgets.filter((w) => w.type === 'gauge' || w.type === 'ring2').length, l.widgets.length]; }));
  assert.equal(r.length, 20);
  for (const [k, round, rings, n] of r) { assert.ok(n > 0, k); if (!round) assert.equal(rings, 0, k + ' is not round but has ring gauges'); }
  assert.ok(r.filter(([, round, rings]) => round && rings > 0).length >= 2, 'round AIO templates keep their rings'); // (placeholder)
  // every device the wizard can offer gets ring-free layouts on non-round screens
  const bad = await p.evaluate(() => { const out = []; for (const k of Object.keys(TEMPLATES)) for (const dk of Object.keys(DEV)) { if (DEV[dk].overlay || DEV[dk].round) continue; const l = sanitizeLayout(TEMPLATES[k](dk)); if (!DEV[l.device].round && l.widgets.some((w) => w.type === 'gauge' || w.type === 'ring2')) out.push(k + '@' + dk); } return out; });
  assert.deepEqual(bad, []);
  await p.close();
});

chromeTest('OZ-026 built-in gallery templates equal their gallery files (same widgets, same theme)', async () => {
  const p = await open(900, 600, FILE + '?panel=1');
  const pairs = { 'Gamer HUD (800×480)': 'gamer-hud', 'Ember Dashboard (1280×400)': 'ember-dashboard', 'Neon Ring (round AIO)': 'neon-ring', 'Stealth Carbon (round AIO)': 'stealth-carbon', '3.5" Compact (480×320)': 'compact-3-5in', 'Sensör ızgarası (1024×600)': 'sensor-grid-1024x600' };
  for (const [k, f] of Object.entries(pairs)) {
    const g = JSON.parse(rd(`gallery/${f}.json`));
    const t = await p.evaluate((k) => { const l = TEMPLATES[k](); return { device: l.device, theme: l.theme, w: l.widgets.map((w) => [w.type, w.x, w.y, w.w, w.h, w.src || null, w.label]) }; }, k);
    assert.equal(t.device, g.device, k); assert.deepEqual(t.theme.pal, g.theme.pal, k);
    assert.deepEqual(t.w, g.widgets.map((w) => [w.type, w.x, w.y, w.w, w.h, w.src || null, w.label]), k);
  }
  // Corner Compact / Detailed come from code but must equal their gallery files too
  for (const [k, f] of [['Corner Compact (1080p)', 'corner-compact'], ['Corner Detailed (1080p)', 'corner-detailed']]) {
    const g = JSON.parse(rd(`gallery/${f}.json`)); const t = await p.evaluate((k) => TEMPLATES[k]().widgets.map((w) => [w.type, w.x, w.y, w.w, w.h, w.src || null, w.label]), k);
    assert.deepEqual(t, g.widgets.map((w) => [w.type, w.x, w.y, w.w, w.h, w.src || null, w.label]), k);
  }
  await p.close();
});

chromeTest('OZ-026 panel: no ALL CAPS labels on any gallery layout (TR and EN), no console errors', async () => {
  for (const lang of ['tr', 'en']) {
    const p = await open(1000, 700, FILE + '?panel=1', lang);
    for (const e of idx) {
      const l = JSON.parse(rd('gallery/' + e.file));
      const res = await p.evaluate((l) => { useLayout(sanitizeLayout(l)); const bad = []; document.querySelectorAll('#wl .lbl').forEach((n) => { if (getComputedStyle(n).textTransform !== 'none') bad.push('transform:' + n.textContent); }); document.querySelectorAll('#wl .lbl, #wl svg text, #wl .in > div > span').forEach((n) => { const t = n.textContent.trim(); for (const w of t.split(/\s+/)) { const c = w.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, ''); if (c.length >= 5 && c === c.toLocaleUpperCase('tr-TR')) bad.push(t); } }); return bad; }, l);
      assert.deepEqual(res, [], `${lang} ${e.file}`);
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
});

chromeTest('OZ-026 no data: no skeleton (no track, ring, led strip or empty graph), just labels and one small dash', async () => {
  const p = await open(900, 600, FILE + '?panel=1');
  for (const f of ['gamer-hud', 'command-center', 'atg-nova-hud-800x480', 'sensor-grid-1024x600', 'dense-sensor-panel-800x480']) {
    const r = await p.evaluate((l) => {
      window.simStep = () => {}; for (const k in vals) vals[k] = null; for (const k in hist) hist[k].length = 0; for (const k in dvals) dvals[k] = null;
      useLayout(sanitizeLayout(l)); updateAll();
      const q = (s) => document.querySelectorAll('#wl ' + s).length;
      return { trk: q('.trk'), leds: q('.leds'), poly: q('polygon[fill^="url"]'), tick: q('.gwrap'), dash: q('.val.q'), digits: [...document.querySelectorAll('#wl .val')].filter((n) => !n.classList.contains('q') && /\d/.test(n.textContent) && !n.closest('[data-t="clock"],[data-t="hwname"]')).length };
    }, JSON.parse(rd(`gallery/${f}.json`)));
    assert.equal(r.trk + r.leds + r.poly + r.tick, 0, f + ' draws a skeleton: ' + JSON.stringify(r)); assert.ok(r.dash > 3, f + ' shows quiet dashes'); assert.equal(r.digits, 0, f);
  }
  await p.close();
});

chromeTest('OZ-026 in-game preview and the overlay stage draw the same HUD', async () => {
  const p = await open(1920, 1080, FILE + '?panel=1&overlay=1');
  const a = await p.evaluate(() => { const g = document.getElementById('ovg'); return { html: g.outerHTML, plate: getComputedStyle(g.querySelector('.ovbg')).backgroundColor, shadow: getComputedStyle(g.querySelector('.val')).textShadow, n: g.querySelectorAll('.w').length }; });
  const q = await open(1500, 900, FILE);
  const b = await q.evaluate(() => { const box = document.createElement('div'); box.style.cssText = 'width:960px'; document.body.appendChild(box); hudMount(box, buildIngame(L)); const g = box.querySelector('.ovg'); return { html: g.outerHTML, plate: getComputedStyle(g.querySelector('.ovbg')).backgroundColor, shadow: getComputedStyle(g.querySelector('.val')).textShadow, n: g.querySelectorAll('.w').length }; });
  const norm = (h) => h.replace(/style="[^"]*"/g, '').replace(/ id="[^"]*"/g, '').replace(/\s+>/g, '>').replace(/\s{2,}/g, ' ').replace(/data-id="[^"]*"/g, '').replace(/url\(#[^)]*\)/g, '').replace(/--i:\d+;?/g, '').replace(/-?\d+(\.\d+)?/g, '#');
  assert.equal(a.n, b.n); assert.equal(norm(a.html).replace(/<(?!\/?div)[^>]*>/g, '').length > 0, true);
  assert.equal(a.plate, 'rgba(21, 21, 24, 0.74)'); assert.equal(b.plate, a.plate); assert.match(a.shadow, /rgba\(0, 0, 0, 0\.9\)/); assert.equal(b.shadow, a.shadow);
  assert.equal(norm(a.html), norm(b.html), 'same markup');
  await p.close(); await q.close();
});

chromeTest('OZ-026 overlay with no data shows labels and small dashes only', async () => {
  const p = await open(1920, 1080, FILE + '?panel=1&overlay=1');
  const r = await p.evaluate(() => { window.simStep = () => {}; for (const k in vals) vals[k] = null; for (const k in dvals) dvals[k] = null; updateAll(); return { q: document.querySelectorAll('#ovg .val.q').length, trk: document.querySelectorAll('#ovg .trk, #ovg polygon, #ovg .gwrap').length, plate: document.querySelector('#ovg .ovbg').style.display }; });
  assert.ok(r.q >= 4); assert.equal(r.trk, 0); assert.notEqual(r.plate, 'none'); await p.close();
});

chromeTest('OZ-026 phone link at 390x844: one screen without scrolling, cockpit language, TR and EN', async () => {
  const { startServer } = await import('../src/server.js');
  srv = await startServer({ port: 0, lan: true }); const url = srv.url.replace(/\/$/, '') + '/p/' + srv.lanToken;
  for (const lang of ['tr', 'en']) for (const withData of [false, true]) {
    const p = await open(390, 844, url, lang);
    if (withData) { await p.evaluate(() => { window.pollLive = async () => {}; const f = () => { vals.fps = 150; vals.fps_1low = 110; vals.frametime = 6.5; vals.cpu_load = 30; vals.gpu_load = 70; vals.cpu_temp = 62; vals.gpu_temp = 71; vals.disk_temp = 40; for (const k of ['fps', 'cpu_load', 'gpu_load']) { hist[k].push(vals[k] + Math.random() * 5); if (hist[k].length > 90) hist[k].shift(); } }; for (let i = 0; i < 90; i++) f(); setInterval(f, 400); }); await sleep(1300); }
    const r = await p.evaluate(() => ({ sh: document.documentElement.scrollHeight, ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth, top: !!document.querySelector('.pv-top'), hero: !!document.querySelector('.pv-n'), strips: document.querySelectorAll('.pv-strip').length, heats: document.querySelectorAll('.pv-heat').length, wait: !!document.querySelector('.pv-wait'), caps: [...document.querySelectorAll('#phoneView *')].filter((n) => getComputedStyle(n).textTransform === 'uppercase').length, stage: getComputedStyle(document.getElementById('area')).display, font: getComputedStyle(document.getElementById('phoneView')).fontFamily, bg: getComputedStyle(document.body).backgroundColor }));
    assert.ok(r.sh <= r.ih && r.sw <= r.iw, `no scrolling ${lang}/${withData}: ${r.sh}>${r.ih}`); assert.ok(r.top); assert.equal(r.caps, 0); assert.equal(r.stage, 'none'); assert.match(r.font, /Bahnschrift/); assert.equal(r.bg, 'rgb(21, 21, 24)');
    if (withData) { assert.ok(r.hero); assert.equal(r.strips, 3); assert.equal(r.heats, 3); } else assert.ok(r.wait || r.hero);
    await p.close();
  }
  assert.deepEqual(errors, []);
});

chromeTest('OZ-026 Windows power plans are named by the page language, by plan GUID', async () => {
  const p = await open(900, 600, FILE, 'en');
  const get = (lang) => p.evaluate((lang) => { LANG = lang; return [['balanced', 'Dengeli'], ['high', 'Yüksek performans'], ['ultimate', 'Nihai Performans'], ['saver', 'Güç tasarrufu'], [null, 'My plan']].map(([known, name]) => planName({ known, name })); }, lang);
  assert.deepEqual(await get('en'), ['Balanced', 'High performance', 'Ultimate Performance', 'Power saver', 'My plan']);
  assert.deepEqual(await get('tr'), ['Dengeli', 'Yüksek performans', 'Nihai performans', 'Güç tasarrufu', 'My plan']);
  await p.close();
});

test('OZ-026 the "ready for the game" box spans the full page width', () => {
  assert.match(css, /\.ready\{[^}]*max-width:none;width:100%/);
  assert.doesNotMatch(css, /\.ready\{[^}]*max-width:1180px/);
});

test('OZ-026 README screenshots: every link exists, every gallery layout has one, none are stale', () => {
  const readme = rd('README.md'); const links = [...readme.matchAll(/assets\/screens\/([\w.-]+\.png)/g)].map((m) => m[1]);
  for (const f of links) assert.ok(fs.existsSync(path.join(root, 'assets/screens', f)), 'missing ' + f);
  const have = fs.readdirSync(path.join(root, 'assets/screens')).filter((f) => f.endsWith('.png')).sort();
  assert.deepEqual(have, idx.map((e) => e.file.replace('.json', '.png')).sort());
  for (const f of have) assert.ok(links.includes(f), f + ' is not in the README');
  assert.match(rd('tools/make-screens.py'), /removed stale/);
});
