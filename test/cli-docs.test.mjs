// Docs must match reality: documented flags exist, linked files exist, EN and TR say the same, and claims match the code.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { uiCombined } from './_ui.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const DOCS = ['README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'THIRD-PARTY.md', 'CHANGELOG.md', 'docs/BUILD-EXE.md', 'overlay/README.md', 'gallery/README.md'].filter((f) => fs.existsSync(path.join(root, f)));
const readme = rd('README.md'); const iTr = readme.indexOf('<a name="tr"></a>'); const EN = readme.slice(0, iTr), TR = readme.slice(iTr);

test('OZ-003 every "node bin/atg-panel.js --flag" in the docs is a real flag (listed by --help)', () => {
  const help = spawnSync(process.execPath, [path.join(root, 'bin', 'atg-panel.js'), '--help'], { encoding: 'utf8' }).stdout;
  for (const f of [...DOCS, 'install.ps1', 'install.sh', 'tools/fetch-tools.mjs']) {
    for (const line of rd(f).split('\n')) {
      const m = /atg-panel\.js((?:\s+(?:--[\w-]+|"[^"]*"|[^\s#`"]+))*)/.exec(line); if (!m) continue;
      for (const flag of m[1].match(/--[\w-]+/g) || []) assert.match(help, new RegExp('^  ' + flag + '\\b', 'm'), `${f}: ${flag}`);
    }
  }
});
test('OZ-003 relative links, images and repo paths named in the docs exist', () => {
  for (const f of DOCS) {
    const t = rd(f), base = path.dirname(path.join(root, f));
    for (const m of t.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)|<img src="([^"]+)"/g)) {
      const u = m[1] || m[2]; if (/^(https?:|mailto:)/.test(u)) continue;
      assert.ok(fs.existsSync(path.resolve(base, u)), `${f}: link ${u}`);
    }
    for (const m of t.matchAll(/`((?:tools|installer|docs|overlay|gallery|ui|bin|src)[\\/][\w.\\/-]+\.\w+)/g)) assert.ok(fs.existsSync(path.join(root, m[1].replace(/\\/g, '/'))), `${f}: path ${m[1]}`);
  }
});
test('OZ-003 README: English and Turkish halves have the same sections and the same commands', () => {
  const heads = (s) => s.match(/^## /gm).length; assert.equal(heads(TR), heads(EN));
  const cmds = (s) => [...s.matchAll(/^(node|powershell|npm|git|cd) [^#\n]*/gm)].map((m) => m[0].trim()); assert.deepEqual(cmds(TR), cmds(EN));
});
test('OZ-003 docs do not claim "no kill endpoint" while the server has /api/procs/kill', () => {
  if (!rd('src/server.js').includes("'/api/procs/kill'")) return;
  for (const f of ['README.md', 'SECURITY.md']) {
    assert.doesNotMatch(rd(f), /no endpoint that kills|cannot kill processes|cannot close anything|süreç kapatan bir uç yoktur|hiçbir şeyi kapatamaz/i, f);
  }
});
test('OZ-003 template count and default template in the README match ui/index.html', () => {
  const ui = uiCombined(); const a = ui.indexOf('const TEMPLATES = {'), b = ui.indexOf('\n};', a);
  const names = [...ui.slice(a, b).matchAll(/^ {2}'([^']+)'\s*:/gm)].map((m) => m[1]);
  const def = /useLayout\(start \|\| \(OVERLAY \? buildIngame\(TEMPLATES\['([^']+)'\]/.exec(ui)[1];
  assert.match(EN, new RegExp('\\*\\*Templates:\\*\\* ' + names.length + ',')); assert.match(TR, new RegExp('\\*\\*Şablonlar:\\*\\* ' + names.length + ' adet'));
  assert.match(EN, new RegExp(def.replace(/[()]/g, '\\$&') + ' \\(default')); assert.match(TR, new RegExp(def.replace(/[()]/g, '\\$&') + ' \\(varsayılan'));
});
test('OZ-003 docs name every helper that tools/fetch-tools.mjs can download', async () => {
  const { TOOLS } = await import('../tools/fetch-tools.mjs');
  const word = { presentmon: /PresentMon/, lhm: /LibreHardwareMonitor/, electron: /Electron/, openrgb: /OpenRGB/ };
  for (const k of Object.keys(TOOLS)) for (const [f, t] of [['README EN', EN], ['README TR', TR], ['THIRD-PARTY.md', rd('THIRD-PARTY.md')], ['SECURITY.md', rd('SECURITY.md')]]) assert.match(t, word[k], `${f} does not mention ${k}`);
});
test('OZ-003 version is the same in package.json, overlay/package.json, CHANGELOG (top entry) and the installer default', () => {
  const v = JSON.parse(rd('package.json')).version;
  assert.equal(JSON.parse(rd('overlay/package.json')).version, v);
  assert.equal(/^## (\S+)/m.exec(rd('CHANGELOG.md'))[1], v);
  assert.equal(/#define AppVer "([^"]+)"/.exec(rd('installer/atg-panel.iss'))[1], v);
});
