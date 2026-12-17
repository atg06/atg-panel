// OZ-018..OZ-027: the telemetry cockpit UI. Static locks on the shell, the first-run intro, the pages that lost their menu, the cleanup strip,
// the post-game story / x-ray / ready screens and their contract, and the phone view. The browser side is covered by ui-design and ui-split.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { uiParts } from './_ui.mjs';

const { html, tokens, css, js } = uiParts();
const pagesSrc = /const PAGES = \[([\s\S]*?)\n  \];/.exec(js)[1];
const navg = /const NAVG = (\[.*\]);/.exec(js)[1];

test('OZ-018 the shell is a 48 px icon rail, no header and no card sidebar; one ribbon canvas runs under every page', () => {
  assert.match(html, /<aside id="left">/); assert.match(html, /<canvas id="ribbon"/); assert.match(html, /id="flood"/);
  assert.match(css, /--seam|var\(--seam\)/); assert.match(tokens, /--seam:/);
  assert.match(js, /const RIB = \(\(\) => \{/); assert.match(js, /RIB\.to\(id\)/);
  assert.doesNotMatch(html, /<header(?![^>]*hidden)/, 'the old visible header is gone');
});

test('OZ-018 Bahnschrift numbers with the ember action colour and corner brackets', () => {
  assert.match(tokens, /--disp:\s*Bahnschrift/); assert.match(css, /font-stretch:\s*87\.5%/); assert.match(css, /\.brk/);
});

test('OZ-018 the monitor shows no skeleton and no long dash bars: missing sensors get one calm line with one action', () => {
  assert.match(js, /monGap/); assert.match(js, /Yardımcıları kur|Install the helpers/);
  assert.doesNotMatch(css, /skeleton|shimmer/i);
});

test('OZ-018 the summary sentence shows known:false as a plain dash, not an error', () => {
  assert.match(js, /S\.known !== false/); assert.match(js, /b\.textContent = '–'/);
});

test('OZ-019 first run: line, then theme choice, then the flood, then Monitoring; static under reduced motion', () => {
  assert.match(js, /RIB\.intro\(LY\)/); assert.match(js, /showSettingsPage\('mon'\)/);
  assert.match(js, /fl\.style\.clipPath = 'inset\(0 0 0 0\)'/); assert.match(js, /if \(!done \|\| RM \|\| !fl\) \{ fin\(\); return; \}/);
  assert.match(js, /R\.p = RM \? 1 : \.001/);
  assert.match(js, /atgpanel\.wiz/); assert.match(css, /body\.intro #left/);
});

test('OZ-020 the hidden editor pages are gone from the menu; the needed settings sit on the cockpit pages', () => {
  assert.doesNotMatch(pagesSrc, /adv:\s*1/); assert.doesNotMatch(pagesSrc, /id: 'rgb'/);
  for (const id of ['mon', 'story', 'xray', 'games', 'themes', 'extras', 'ovs', 'bgf', 'tools', 'apps', 'boost', 'health', 'helpers']) assert.ok(pagesSrc.includes(`id: '${id}'`), id);
  assert.match(pagesSrc, /id: 'bgf'[^\n]*panes: \['bgf', 'rules', 'keys'\]/, 'alert thresholds and shortcut keys live under Background features');
  assert.match(pagesSrc, /id: 'themes'[^\n]*panes: \['themes', 'gallery'\]/, 'the template gallery lives under Themes');
  assert.ok(navg.includes("'mon'") && navg.includes("'helpers'"));
  assert.match(html, /id="langSw"/);
});

test('OZ-020 a light theme never shows as a big white block: the card preview and the stage are dimmed', () => {
  assert.match(js, /lum > \.55 \? ' lt' : ''/); assert.match(css, /\.thc\.lt \.minibox\{filter:brightness/); assert.match(css, /#stage\.lightbg\{filter:brightness/);
  assert.match(css, /\.ovprev\{filter:brightness/);
});

test('OZ-024 cleanup is one strip of categories sized by bytes with a giant total; Delete still asks first and sends confirm:true', () => {
  assert.match(js, /class="cl-strip"/); assert.match(js, /flex:\$\{Math\.max\(c\.bytes \/ sum/); assert.match(css, /\.cl-big b\{/);
  assert.match(js, /tDlg\(t\('Delete these files\?'\)/); assert.match(js, /cleanup\/run', \{ ids: \[\.\.\.sel\], dryRun: false, confirm: true \}/);
  assert.match(js, /\.cl-strip'\); if \(melt/, 'the strip melts before the call, and not under reduced motion');
});

test('OZ-021 OZ-022 the story and x-ray screens read the server contract and degrade to an empty state on 404', () => {
  assert.match(js, /\/api\/story\/last/); assert.match(js, /\/api\/story\/xray\?session=/);
  assert.match(js, /STORY\.none = true/); assert.match(js, /emptyBox\(/);
  assert.match(html, /id="p-story"/); assert.match(html, /id="p-xray"/);
  assert.doesNotMatch(js, /innerHTML[^\n]*\bSTORY\.d\.game\b/, 'server text is not placed with innerHTML');
});

test('OZ-023 Ready to play: on/off/auto post confirm:true, auto asks first, and the text says only its own changes are reverted', () => {
  assert.match(js, /'\/api\/ready\/' \+ act/); assert.match(js, /JSON\.stringify\(\{ confirm: true/);
  assert.match(js, /only what this button changed/); assert.match(js, /rdAuto/);
});

test('OZ-027 the phone view fetches nothing the phone may not read, and the cockpit loops pause in low power', () => {
  assert.match(js, /if \(PHONE\) \{ \/\* the phone shows only the case screen \*\/ \}/); assert.match(js, /async function healthPull\(\) \{ if \(PHONE\) return;/);
  assert.match(js, /window\.__ribKick/); assert.match(js, /window\.__monKick/); assert.match(js, /window\.__storyKick/);
});
