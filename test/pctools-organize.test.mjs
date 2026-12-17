import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { planOrganize, applyOrganize, undoOrganize, orgCategory, readJournal, journalFile, checkOrgDir } from '../src/pctools.js';

function downloads(files) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-dl-')); const dir = path.join(base, 'Downloads'); fs.mkdirSync(dir);
  for (const [n, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, n)), { recursive: true }); fs.writeFileSync(path.join(dir, n), body); }
  return { dir: fs.realpathSync(dir), dataDir: path.join(base, 'data'), home: base };
}
const ls = (d) => fs.readdirSync(d).sort();

test('OZ-008 categories by extension', () => {
  assert.equal(orgCategory('a.JPG'), 'images'); assert.equal(orgCategory('b.mkv'), 'videos'); assert.equal(orgCategory('c.pdf'), 'documents');
  assert.equal(orgCategory('d.7z'), 'archives'); assert.equal(orgCategory('Setup.EXE'), 'installers'); assert.equal(orgCategory('e.xyz'), 'other'); assert.equal(orgCategory('noext'), 'other');
});

test('OZ-008 plan first: nothing moves, Turkish folder names, skips half downloads, hidden files, shortcuts and folders', () => {
  const { dir, home } = downloads({ 'a.jpg': '1', 'film.mp4': '2', 'rapor.pdf': '3', 'game.zip': '4', 'setup.exe': '5', 'x.bin': '6', 'half.crdownload': '7', '.hidden': '8', 'kısayol.lnk': '9', 'Klasör/inside.jpg': '0' });
  const p = planOrganize(dir, 'tr', { home, env: {} });
  assert.equal(p.ok, true);
  assert.deepEqual(p.moves.map((m) => [m.name, m.folder]).sort(), [['a.jpg', 'Resimler'], ['film.mp4', 'Videolar'], ['game.zip', 'Arşivler'], ['rapor.pdf', 'Belgeler'], ['setup.exe', 'Kurulum dosyaları'], ['x.bin', 'Diğer']]);
  assert.ok(fs.existsSync(path.join(dir, 'a.jpg')), 'planning does not move');
  assert.deepEqual(planOrganize(dir, 'en', { home, env: {} }).moves.map((m) => m.folder).sort(), ['Archives', 'Documents', 'Images', 'Installers', 'Other', 'Videos']);
});

test('OZ-008 apply moves, re-running does nothing new, undo puts everything back and is idempotent', () => {
  const { dir, dataDir, home } = downloads({ 'a.jpg': 'A', 'b.pdf': 'B', 'c.zip': 'C' });
  const before = ls(dir);
  const r = applyOrganize(dir, 'tr', { dataDir, home, env: {} }); assert.deepEqual([r.moved, r.failed], [3, 0]);
  assert.deepEqual(ls(dir), ['Arşivler', 'Belgeler', 'Resimler']);
  assert.equal(fs.readFileSync(path.join(dir, 'Resimler', 'a.jpg'), 'utf8'), 'A');
  const again = applyOrganize(dir, 'tr', { dataDir, home, env: {} }); assert.equal(again.moved, 0); assert.equal(readJournal(dataDir, dir).entries.length, 3);
  const u = undoOrganize(dir, { dataDir }); assert.deepEqual([u.restored, u.conflicts], [3, 0]);
  assert.deepEqual(ls(dir), before, 'created folders removed again');
  assert.equal(fs.existsSync(journalFile(dataDir, dir)), false);
  const u2 = undoOrganize(dir, { dataDir }); assert.equal(u2.restored, 0); assert.deepEqual(ls(dir), before);
});

test('OZ-008 name collisions get " (2)", " (3)"; existing files are never overwritten', () => {
  const { dir, dataDir, home } = downloads({ 'a.jpg': 'new', 'Resimler/a.jpg': 'old', 'Resimler/a (2).jpg': 'older' });
  const p = planOrganize(dir, 'tr', { home, env: {} }); assert.equal(path.basename(p.moves[0].to), 'a (3).jpg');
  applyOrganize(dir, 'tr', { dataDir, home, env: {} });
  assert.equal(fs.readFileSync(path.join(dir, 'Resimler', 'a.jpg'), 'utf8'), 'old');
  assert.equal(fs.readFileSync(path.join(dir, 'Resimler', 'a (3).jpg'), 'utf8'), 'new');
  undoOrganize(dir, { dataDir });
  assert.equal(fs.readFileSync(path.join(dir, 'a.jpg'), 'utf8'), 'new'); assert.ok(fs.existsSync(path.join(dir, 'Resimler')), 'a folder we did not create stays');
});

test('OZ-008 undo leaves both files when a new file took the old name, and reports it', () => {
  const { dir, dataDir, home } = downloads({ 'a.jpg': 'first' });
  applyOrganize(dir, 'tr', { dataDir, home, env: {} });
  fs.writeFileSync(path.join(dir, 'a.jpg'), 'second');
  const u = undoOrganize(dir, { dataDir }); assert.equal(u.conflicts, 1);
  assert.equal(fs.readFileSync(path.join(dir, 'a.jpg'), 'utf8'), 'second'); assert.equal(fs.readFileSync(path.join(dir, 'Resimler', 'a.jpg'), 'utf8'), 'first');
});

test('OZ-008 crash half-way: journal is written before the moves, undo restores what did move', () => {
  const { dir, dataDir, home } = downloads({ 'a.jpg': 'A', 'b.pdf': 'B' });
  const p = planOrganize(dir, 'tr', { home, env: {} });
  fs.mkdirSync(path.dirname(journalFile(dataDir, dir)), { recursive: true });
  fs.writeFileSync(journalFile(dataDir, dir), JSON.stringify({ dir, entries: p.moves.map((m) => ({ from: m.from, to: m.to })), createdDirs: [path.join(dir, 'Resimler')] }));
  fs.mkdirSync(path.join(dir, 'Resimler')); fs.renameSync(path.join(dir, 'a.jpg'), path.join(dir, 'Resimler', 'a.jpg'));   // only the first move happened
  const u = undoOrganize(dir, { dataDir }); assert.equal(u.restored, 1); assert.deepEqual(ls(dir), ['a.jpg', 'b.pdf']);
});

test('OZ-008 a tampered journal cannot move files outside the folder', () => {
  const { dir, dataDir, home } = downloads({ 'a.jpg': 'A' });
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-o-')); fs.writeFileSync(path.join(outside, 'secret.txt'), 's');
  fs.mkdirSync(path.dirname(journalFile(dataDir, dir)), { recursive: true });
  fs.writeFileSync(journalFile(dataDir, dir), JSON.stringify({ dir, entries: [{ from: path.join(dir, 'stolen.txt'), to: path.join(outside, 'secret.txt') }, { from: path.join(outside, 'x'), to: path.join(dir, 'Resimler', 'a.jpg') }], createdDirs: [outside] }));
  undoOrganize(dir, { dataDir });
  assert.ok(fs.existsSync(path.join(outside, 'secret.txt'))); assert.ok(!fs.existsSync(path.join(dir, 'stolen.txt')));
});

test('OZ-008 refuses system folders, drive roots, links, and a type folder that is a link', { skip: process.platform === 'win32' }, () => {
  const { dir, home } = downloads({ 'a.jpg': 'A', 'b.pdf': 'B' });
  assert.equal(checkOrgDir('/', { home }).why, 'drive-root');
  assert.equal(checkOrgDir(home, { home }).why, 'protected');
  const env = { LOCALAPPDATA: path.dirname(dir) }; assert.equal(checkOrgDir(dir, { home: '/nonexistent', env }).why, 'protected');
  const l = dir + '-link'; fs.symlinkSync(dir, l, 'dir'); assert.equal(planOrganize(l, 'tr', { home }).error, 'link');
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-t-')); fs.symlinkSync(outside, path.join(dir, 'Resimler'), 'dir');
  const p = planOrganize(dir, 'tr', { home, env: {} });
  assert.deepEqual(p.moves.map((m) => m.name), ['b.pdf']); assert.equal(p.skipped.find((s) => s.name === 'a.jpg').why, 'target-blocked');
});
