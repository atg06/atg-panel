// GitHub workflows: least privilege, pinned actions, no template injection into shell scripts, release version checks.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, '.github', 'workflows');
const files = fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]);

test('OZ-003 every workflow sets a top-level permissions block (GITHUB_TOKEN is not left at the repo default)', () => {
  for (const [f, t] of files) assert.match(t, /^permissions:/m, f);
  const ci = files.find(([f]) => f === 'ci.yml')[1]; assert.match(ci, /^permissions:\s*\n\s+contents: read\s*$/m);
});
test('OZ-003 every third-party action is pinned to a full commit SHA', () => {
  for (const [f, t] of files) for (const m of t.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)) assert.match(m[1], /^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/, `${f}: ${m[1]}`);
});
test('OZ-003 no ${{ github.* }} / ${{ inputs.* }} expression is pasted into a run: script (use env: instead)', () => {
  for (const [f, t] of files) {
    const lines = t.split(/\r?\n/); let inRun = false, runIndent = -1;
    for (const l of lines) {
      const ind = l.search(/\S/);
      if (/^\s*(-\s*)?run:\s*\|?\s*$/.test(l) || /^\s*(-\s*)?run:\s*\S/.test(l)) { inRun = true; runIndent = ind; if (/run:\s*\S/.test(l) && !/run:\s*\|/.test(l)) { assert.doesNotMatch(l, /\$\{\{\s*(github|inputs)\./, f + ': ' + l.trim()); inRun = false; } continue; }
      if (inRun && ind >= 0 && ind <= runIndent) inRun = false;
      if (inRun) assert.doesNotMatch(l, /\$\{\{\s*(github|inputs)\./, f + ': ' + l.trim());
    }
  }
});
test('OZ-003 release: checks the tag against package.json and does not keep the write token in .git/config', () => {
  const t = files.find(([f]) => f === 'release.yml')[1];
  assert.match(t, /persist-credentials: false/);
  assert.match(t, /package\.json/); assert.match(t, /does not match package\.json/);
});
