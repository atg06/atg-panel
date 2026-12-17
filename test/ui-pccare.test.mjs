// PC care UI (Apps, Speed up, Health, Extra cleanup) in ui/index.html: static checks that need no browser.
import { fileURLToPath } from 'node:url';
// The views themselves were checked in headless Chrome with fake /api/pccare answers (see the PR notes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { uiCombined } from './_ui.mjs';

const root = path.join(import.meta.dirname || path.dirname(fileURLToPath(import.meta.url)), '..');
const html = uiCombined();   // index.html + tokens.css + app.css + app.js, in load order
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
// OZ-017: the page's scripts are one file now; the PC care part is its last section (it starts at its own banner comment)
const care = scripts.map((s) => { const i = s.indexOf('/* ================= PC care: apps (uninstall + leftovers)'); return i >= 0 ? s.slice(i) : null; }).find(Boolean);
const server = fs.readFileSync(path.join(root, 'src', 'pccare.js'), 'utf8');

// every TR object literal in the page, merged (keys only matter)
function trKeys() {
  const keys = new Set();
  for (const m of html.matchAll(/Object\.assign\(TR, (\{[\s\S]*?\n?\})\);/g)) { try { Object.keys(vm.runInNewContext('(' + m[1] + ')')).forEach((k) => keys.add(k)); } catch {} }
  return keys;
}
const table = (name) => { const m = new RegExp(`const ${name} = (\\{[\\s\\S]*?\\});`).exec(care); assert.ok(m, name + ' table'); return vm.runInNewContext('(' + m[1] + ')'); };

test('OZ-015 the PC care script is present and parses', () => {
  assert.ok(care, 'PC care <script> block');
  assert.doesNotThrow(() => new vm.Script(care));
});

test('OZ-015 server strings never go through innerHTML: only fixed icons use it', () => {
  const uses = [...care.matchAll(/\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write/g)];
  assert.equal(uses.length, 1, 'one innerHTML use (the fixed icon helper)');
  assert.match(care, /const svgI = \(d\) => \{[^\n]*s\.innerHTML = d;/);
  for (const m of care.matchAll(/svgI\(([^)]*)\)/g)) if (m[1] !== 'd') assert.match(m[1], /^IC\.\w+$|^x\.ok \? IC\.ok : IC\.x$/, 'svgI only gets icons from IC: ' + m[1]);
  assert.doesNotMatch(care, /`[^`]*<[a-z][^`]*\$\{/i, 'no HTML template strings with values');
});

test('OZ-015 every PC care label has a Turkish text', () => {
  const keys = trKeys(), missing = new Set();
  for (const m of care.matchAll(/\b(?:t|pf)\('((?:[^'\\]|\\.)+)'/g)) if (!keys.has(m[1].replace(/\\'/g, "'"))) missing.add(m[1]);
  const flat = (o) => Object.values(o).flatMap((v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [v]));
  for (const name of ['JK', 'BOOST', 'PC_ERR', 'ADMIN_TXT', 'PROT', 'KIND']) for (const s of flat(table(name))) if (!/^[a-z-]+-[a-z]+$/.test(s) && !keys.has(s)) missing.add(s);
  for (const s of ['Apps', 'Speed up', 'Health', 'Uninstall programs cleanly: each one with its own uninstaller, then the leftovers go to the Recycle Bin.', 'Gamer settings in one click, and one click to put everything back.', 'Disks, free space, memory and updates at a glance. Nothing is changed here.']) if (!keys.has(s)) missing.add(s);
  assert.deepEqual([...missing], []);
});

test('OZ-015 the UI only calls routes the server has, and every change sends confirm:true', () => {
  const calls = [...care.matchAll(/pcApi\('(GET|POST)', '([a-z/]+)(?:\?[^']*)?'(?:\s*\+[^,)]*)?(?:,\s*(\{[^}]*\}))?/g)].map((m) => ({ method: m[1], p: m[2], body: m[3] || '' }));
  assert.ok(calls.length >= 12, 'found the API calls');
  for (const c of calls) assert.ok(server.includes(`'/api/pccare/${c.p}'`), 'server route for ' + c.p);
  const posts = calls.filter((c) => c.method === 'POST');
  for (const p of ['apps/uninstall', 'junk/admin', 'boost/apply', 'boost/undo']) assert.ok(posts.some((c) => c.p === p && /confirm: true/.test(c.body)), p + ' sends confirm:true');
  const rec = posts.filter((c) => c.p === 'recycle');
  assert.ok(rec.some((c) => /dryRun: true/.test(c.body)) && rec.some((c) => /confirm: true/.test(c.body)), 'recycle: dry run first, then confirm');
  assert.match(care, /bsSet\(\{ id, on, confirm: true \}\)/, 'GPU scheduling (admin) sends confirm:true');
});

test('OZ-015 every destructive action asks first, in a dialog that names what happens', () => {
  for (const s of ['**{n} programs will be uninstalled** one at a time', '{count} items, {size}, will move to the Recycle Bin.', 'Windows’ own DISM tool will clean old update components.',
    '**You will no longer be able to go back to the previous Windows version.**', 'Windows’ download-sharing cache will be cleared', 'Gamer settings will be applied: {list}.', 'GPU scheduling will change. Needs admin']) assert.ok(care.includes(s), s);
  // the POSTs that change something only run inside a pcDlg onOk
  for (const p of ["'apps/uninstall'", "'junk/admin'", "'boost/apply'", "'boost/undo'", "{ scanId: g.scanId, ids: g.ids, confirm: true }"]) {
    const i = care.indexOf(p); assert.ok(i > 0, p);
    const before = care.slice(Math.max(0, i - 1500), i); assert.ok(before.lastIndexOf('pcDlg(') > before.lastIndexOf('\nfunction ') || before.lastIndexOf('pcDlg(') > before.lastIndexOf('\nasync function '), p + ' is behind a dialog');
  }
});

test('OZ-015 Apps, Speed up and Health are in the nav under Care, with their panes', () => {
  assert.match(html, /\['Care', \['tools', 'apps', 'boost', 'health'\]\]/);
  for (const id of ['apps', 'boost', 'health']) {
    assert.match(html, new RegExp(`\\{ id: '${id}', name: '[^']+', intro: '[^']+', panes: \\['${id}'\\]`));
    assert.ok(html.includes(`<div class="pane" id="p-${id}"></div>`), 'pane p-' + id);
    assert.match(html, new RegExp(`\\n    ${id}: '<`), 'nav icon ' + id);
  }
  assert.ok(html.includes('<div class="cl-sec jk" id="jkSec"></div>'), 'extra cleanup sits in the Cleanup tab');
});
