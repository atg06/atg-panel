import test from 'node:test';
import assert from 'node:assert/strict';
import { createAutoSwitch } from '../src/overlayctl.js';
function fake(avail = true) { let run = false, starts = 0, stops = 0; return { status: () => ({ running: run, available: avail }), start: () => { run = true; starts++; return { ok: true }; }, stop: () => { run = false; stops++; }, n: () => ({ starts, stops }) }; }
test('OZ-000 overlay opens by itself after a game has run a few seconds, closes after it ends', () => {
  let t = 0, game = null; const ctl = fake();
  const a = createAutoSwitch({ ctl, getGame: () => game, now: () => t });
  game = 'cs2.exe'; a.tick(); t = 2000; a.tick(); assert.equal(ctl.n().starts, 0);
  t = 4500; a.tick(); assert.equal(ctl.n().starts, 1);
  game = null; t = 6000; a.tick(); t = 12000; a.tick(); assert.equal(ctl.n().stops, 0);
  t = 19000; a.tick(); assert.equal(ctl.n().stops, 1);
});
test('OZ-000 a game dip shorter than the grace time does not close the overlay', () => {
  let t = 0, game = 'g.exe'; const ctl = fake(); const a = createAutoSwitch({ ctl, getGame: () => game, now: () => t });
  a.tick(); t = 5000; a.tick(); game = null; t = 8000; a.tick(); game = 'g.exe'; t = 10000; a.tick(); t = 30000; a.tick();
  assert.equal(ctl.n().stops, 0);
});
test('OZ-000 never closes an overlay it did not start, and does nothing when switched off or unavailable', () => {
  let t = 0, game = null; const ctl = fake(); ctl.start(); const a = createAutoSwitch({ ctl, getGame: () => game, now: () => t });
  a.tick(); t = 99999; a.tick(); assert.equal(ctl.n().stops, 0);
  const c2 = fake(false), b = createAutoSwitch({ ctl: c2, getGame: () => 'x', now: () => t }); b.tick(); t += 9000; b.tick(); assert.equal(c2.n().starts, 0);
  const c3 = fake(), d = createAutoSwitch({ ctl: c3, getGame: () => 'x', now: () => t, initial: false }); d.tick(); t += 9000; d.tick(); assert.equal(c3.n().starts, 0);
});
