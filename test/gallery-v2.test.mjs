// OZ-025: gallery simplification, cockpit palette, two new dense layouts. Needs no browser: reads gallery/*.json and the tables in ui/app.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { uiParts } from './_ui.mjs';

const G = path.join(import.meta.dirname || path.dirname(fileURLToPath(import.meta.url)), '..', 'gallery');
const read = (f) => JSON.parse(fs.readFileSync(path.join(G, f), 'utf8'));
const idx = read('index.json');
const layouts = idx.map((e) => ({ e, l: read(e.file) }));
const js = uiParts().js;
const block = (start) => { const i = js.indexOf(start); assert.ok(i >= 0, start); let d = 0, j = js.indexOf('{', i); const a = j; for (; j < js.length; j++) { if (js[j] === '{') d++; else if (js[j] === '}' && --d === 0) break; } return js.slice(a, j + 1); };
const TYPES = new Set([...block('const TYPES = {').matchAll(/^  (\w+): \{ name:/gm)].map((m) => m[1]));
const SRC = new Set([...block('const SRC = {').matchAll(/^  (\w+): \{ label:/gm)].map((m) => m[1]));
const DEV = Object.fromEntries([...block('const DEV = {').matchAll(/'([\w-]+)': \{ name: '[^']*', w: (\d+), h: (\d+)([^}]*)\}/g)].map((m) => [m[1], { w: +m[2], h: +m[3], round: /round/.test(m[4]), overlay: /overlay/.test(m[4]) }]));

const KEPT = ['ATG Nova HUD 800×480', 'ATG Nova HUD 1280×400', 'ATG Nova HUD round AIO', 'ATG Nova HUD monitor 1440p', 'ATG Nova Ember 800×480', 'Neon Ring', 'Gamer HUD', 'Ember Dashboard', 'Cockpit', 'Stealth Carbon', '3.5" Compact (480×320)', 'Portrait Stack 1080×1920', 'Corner Compact', 'Corner Detailed'];
const GONE = { 'ATG Nova Emerald 800×480': 'atg-nova-ember.json', 'Overlay Minimal': 'corner-compact.json', 'Command Center 1440p': 'command-center.json', 'Command Center 4K': 'command-center.json', 'Neon City (magenta + gold)': 'gamer-hud.json' };

const hsl = (h) => { const n = parseInt(h.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let H = 0; if (d) { H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H = (H * 60 + 360) % 360; } return [H, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const hd = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const CORE = ['#151518', '#1C1C20', '#2B2B31', '#ECEAE4', '#9C988F', '#2FD3F5', '#9D7BFF', '#FFA83A'].map((x) => x.toLowerCase());
const STATUS = ['#67d58f', '#ffd25e', '#ff5d4d'];   // ok / warn / bad: the only colours beyond the palette
const ACCENT_H = [hsl('#2FD3F5')[0], hsl('#9D7BFF')[0], hsl('#FFA83A')[0]];
const allowed = (c) => { c = c.toLowerCase(); if (CORE.includes(c) || STATUS.includes(c)) return true; const [h, s] = hsl(c); return s < 0.16 || ACCENT_H.some((a) => hd(h, a) <= 12); };   // exact, or a tint/shade of the same hue, or a neutral

test('OZ-025 gallery index matches the files and every layout is listed', () => {
  const files = fs.readdirSync(G).filter((f) => f.endsWith('.json') && f !== 'index.json' && f !== 'games.json').sort();
  assert.deepEqual(idx.map((e) => e.file).sort(), files);
  assert.equal(idx.length, 18);
});

test('OZ-025 kept names are unchanged (OZ-026: colour brackets dropped, the old names are aliases), folded ones are gone but kept as aliases', () => {
  const names = idx.map((e) => e.name);
  for (const n of KEPT) assert.ok(names.includes(n), 'name changed or missing: ' + n);
  assert.ok(names.includes('Command Center'));
  for (const bad of Object.keys(GONE)) assert.ok(!names.includes(bad), 'should be folded: ' + bad);
  for (const e of idx) assert.ok(!e.aliases || (Array.isArray(e.aliases) && e.aliases.every((a) => typeof a === 'string' && a.length <= 60)), 'aliases shape ' + e.file);
});

test('OZ-025 aliases resolve every removed template to a surviving file', () => {
  const resolve = (key) => idx.find((e) => e.name === key || e.file === key || (e.aliases || []).includes(key));
  for (const [oldName, file] of Object.entries(GONE)) {
    const e = resolve(oldName); assert.ok(e, 'no alias for ' + oldName); assert.equal(e.file, file);
    assert.ok(fs.existsSync(path.join(G, e.file)));
  }
  for (const f of ['atg-nova-emerald.json', 'overlay-minimal.json', 'command-center-1440p.json', 'command-center-4k.json', 'neon-city.json']) {
    assert.ok(!fs.existsSync(path.join(G, f)), f + ' should be deleted'); assert.ok(resolve(f), 'old file name has no alias: ' + f);
  }
  const seen = new Set(); for (const e of idx) for (const a of [e.name, ...(e.aliases || [])]) { assert.ok(!seen.has(a), 'duplicate name/alias ' + a); seen.add(a); }
});

test('OZ-025 palette uses only the cockpit colours (or tints of them) and no blue ground', () => {
  for (const { e, l } of layouts) {
    const p = l.theme.pal;
    for (const [r, v] of Object.entries(p)) assert.ok(allowed(v), `${e.file}: pal.${r} ${v} is outside the palette`);
    assert.equal(p.bg.toLowerCase(), '#151518', e.file + ' bg'); assert.equal(p.surface.toLowerCase(), '#1c1c20', e.file + ' surface');
    assert.equal(p.text.toLowerCase(), '#eceae4', e.file); assert.equal(p.muted.toLowerCase(), '#9c988f', e.file);
    assert.equal(l.theme.font, 'Bahnschrift', e.file + ' font');
    assert.ok(['solid', 'grid', 'carbon', 'gradient'].includes(l.theme.bg), `${e.file}: ground "${l.theme.bg}" tints the screen with the accent colours`);
    const [h, s] = hsl(p.bg); assert.ok(s < 0.12 || h < 180 || h > 260, e.file + ': blue ground');
  }
});

test('OZ-025 Bahnschrift is a known font and the page maps it to the --disp stack', () => {
  assert.match(block('const FONTS = {'), /Bahnschrift:\s*'Bahnschrift,/);
});

test('OZ-025 layouts fit the schema: known widget types and sources, inside the screen, ids unique', () => {
  for (const { e, l } of layouts) {
    const d = DEV[l.device]; assert.ok(d, e.file + ': device ' + l.device);
    assert.ok(l.widgets.length >= 3 && l.widgets.length <= 80, e.file + ': widget count ' + l.widgets.length);
    const ids = new Set();
    for (const w of l.widgets) {
      assert.ok(TYPES.has(w.type), `${e.file}: unknown widget type ${w.type}`);
      if (w.src) assert.ok(SRC.has(w.src), `${e.file}: unknown source ${w.src}`);
      assert.match(String(w.id), /^[A-Za-z0-9]{1,12}$/); assert.ok(!ids.has(w.id), e.file + ' dup id ' + w.id); ids.add(w.id);
      assert.ok(w.x >= 0 && w.y >= 0 && w.x + w.w <= d.w + 1 && w.y + w.h <= d.h + 1, `${e.file}: ${w.type} ${w.id} outside ${d.w}x${d.h}`);
    }
  }
});

test('OZ-025 ring gauges only remain on round screens', () => {
  for (const { e, l } of layouts) {
    const rings = l.widgets.filter((w) => w.type === 'gauge' || w.type === 'ring2');
    if (!DEV[l.device].round) assert.equal(rings.length, 0, e.file + ' still has ' + rings.length + ' ring(s)');
  }
});

test('OZ-025 the two new dense layouts exist in the promised sizes and are really dense', () => {
  const by = Object.fromEntries(idx.map((e) => [e.file, read(e.file)]));
  const a = by['dense-sensor-panel-1920x480.json'], b = by['dense-sensor-panel-800x480.json'], c = by['sensor-grid-1024x600.json'];
  assert.equal(a.device, 'bar-1920'); assert.equal(b.device, 'wide-800'); assert.equal(c.device, 'wide-1024');
  assert.ok(a.widgets.length >= 55, 'dense 1920 widgets ' + a.widgets.length); assert.ok(b.widgets.length >= 40, 'dense 800 widgets ' + b.widgets.length);
  const srcs = (l) => new Set(l.widgets.map((w) => w.src).filter(Boolean));
  assert.ok(srcs(a).size >= 20, 'dense 1920 sensors ' + srcs(a).size);
  assert.ok(a.widgets.filter((w) => w.type === 'frame').length >= 8, 'layered frames');
  assert.ok(c.widgets.filter((w) => w.type === 'bar' && w.opts && w.opts.style === 'segments').length >= 20, 'grid uses LED-segment bars');
  assert.ok(srcs(c).size >= 18, 'grid sensors ' + srcs(c).size);
});
