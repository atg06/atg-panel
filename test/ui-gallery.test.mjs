// Gallery files are loaded by the UI (built-in gallery + game detection). Keep them consistent.
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const G = path.join(import.meta.dirname || path.dirname(fileURLToPath(import.meta.url)), '..', 'gallery');
const read = (f) => JSON.parse(fs.readFileSync(path.join(G, f), 'utf8'));
const layouts = fs.readdirSync(G).filter((f) => f.endsWith('.json') && f !== 'index.json' && f !== 'games.json');
const HEX = /^#[0-9a-fA-F]{6}$/;

test('OZ-004 gallery index lists every layout file and only existing files', () => {
  const idx = read('index.json');
  assert.ok(Array.isArray(idx));
  const files = idx.map((e) => e.file);
  assert.deepEqual([...files].sort(), [...layouts].sort());
  for (const e of idx) {
    assert.match(e.file, /^[a-z0-9-]+\.json$/, 'UI only accepts /gallery/<a-z0-9->.json');
    assert.equal(typeof e.name, 'string'); assert.ok(e.name.length > 0 && e.name.length <= 60, 'UI cuts names at 60');
    assert.ok(!e.author || e.author.length <= 40, 'UI cuts authors at 40');
  }
});

test('OZ-004 every gallery layout has the shape the UI sanitizer keeps', () => {
  for (const f of layouts) {
    const l = read(f);
    assert.equal(typeof l.device, 'string', f);
    assert.ok(Array.isArray(l.widgets) && l.widgets.length > 0 && l.widgets.length <= 80, f + ': 1..80 widgets');
    assert.ok(typeof l.name === 'string' && l.name.length <= 60, f + ': name');
    const ids = new Set();
    for (const w of l.widgets) {
      assert.match(String(w.id), /^[A-Za-z0-9]{1,12}$/, f + ': widget id');
      assert.ok(!ids.has(w.id), f + ': duplicate widget id ' + w.id); ids.add(w.id);
      for (const k of ['x', 'y', 'w', 'h']) assert.ok(Number.isFinite(w[k]), f + ': ' + k);
      assert.ok(w.w >= 8 && w.h >= 8, f + ': widget too small');
      if (w.label != null) assert.ok(String(w.label).length <= 60, f + ': label > 60');
    }
    for (const [r, v] of Object.entries((l.theme && l.theme.pal) || {})) assert.match(v, HEX, `${f}: pal.${r}`);
  }
});

test('OZ-004 games.json entries pass the UI filter (exe name, lower case, no duplicates)', () => {
  const g = read('games.json');
  assert.ok(Array.isArray(g) && g.length > 0 && g.length <= 500);
  const seen = new Set();
  for (const x of g) {
    assert.match(String(x.exe), /^[\w.\- ]{1,64}$/);
    assert.equal(x.exe, x.exe.toLowerCase());
    assert.equal(typeof x.name, 'string');
    assert.ok(!seen.has(x.exe), 'duplicate ' + x.exe); seen.add(x.exe);
  }
});
