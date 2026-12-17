// OZ-023 "Ready to play": one switch that applies PC Care's gamer set (src/pccare.js boost) and puts everything back afterwards.
//   GET  /api/ready            -> { active, auto, steps:[{id,label_tr,label_en,state:'on'|'off'|'na'}] }
//   POST /api/ready/on|off     body { confirm:true }
//   POST /api/ready/auto       body { confirm:true, value?:boolean }  (default true): on when a game starts, off when it closes
// Crash safety: the state file (atomic write) says "active" BEFORE anything is changed, together with which boost entries already
// had a remembered original (pccare-boost.json) at that moment. Whatever was added after that belongs to us. Restoring is idempotent:
// it only touches entries that are still remembered, so running it twice (or after a crash half way) never writes a Windows default
// over a value that was already put back. The next start of the panel calls recover().
import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from './pccare-core.js';

export const STEPS = [
  { id: 'power', label_tr: 'Yüksek performans güç planı', label_en: 'High performance power plan' },
  { id: 'gameMode', label_tr: 'Windows Oyun Modu açık', label_en: 'Windows Game Mode on' },
  { id: 'gameDvr', label_tr: 'Arka plan oyun kaydı kapalı', label_en: 'Background game recording off' },
  { id: 'animations', label_tr: 'Pencere animasyonları kapalı', label_en: 'Window animations off' },
  { id: 'backgroundApps', label_tr: 'Arka plan uygulamaları kapalı', label_en: 'Background apps off' },
];
const EMPTY = { version: 1, active: false, auto: false, before: [], owned: null, at: 0 };

export function createReady({ dataDir, pccare, platform = process.platform, getGame = () => null, now = Date.now } = {}) {
  const file = path.join(dataDir, 'ready-state.json'), win = platform === 'win32';
  let st = (() => { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return j && typeof j === 'object' ? { ...EMPTY, ...j, before: Array.isArray(j.before) ? j.before : [] } : { ...EMPTY }; } catch { return { ...EMPTY }; } })();
  const write = (patch) => { st = { ...st, ...patch, version: 1, at: now() }; atomicWrite(file, JSON.stringify(st, null, 1)); };
  let chain = Promise.resolve();
  const serial = (fn) => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };   // one change at a time
  let stepsCache = { t: 0, steps: null };

  const getBoost = async () => { try { const g = await pccare.boostGet(); return g && g.ok ? g : null; } catch { return null; } };
  const okOf = (r) => { const o = Array.isArray(r) ? r[1] : r; return !!(o && o.ok); };

  // put back what we changed; true when nothing is left to restore
  async function restore() {
    const g = await getBoost(); if (!g) return { ok: false, code: 'read_failed', restored: 0 };
    const saved = g.saved || [], owned = Array.isArray(st.owned) ? st.owned : saved.filter((k) => !st.before.includes(k));
    const todo = saved.filter((k) => owned.includes(k)); let failed = 0;
    for (const id of todo) { let r; try { r = await pccare.boostSet({ id, on: false }); } catch { r = null; } if (!okOf(r)) failed++; }
    if (failed) return { ok: false, code: 'restore_failed', restored: todo.length - failed };
    return { ok: true, restored: todo.length };
  }

  async function steps() {
    if (!win) return STEPS.map((s) => ({ ...s, state: 'na' }));
    if (stepsCache.steps && now() - stepsCache.t < 4000) return stepsCache.steps;
    const g = await getBoost(), by = new Map(((g && g.items) || []).map((i) => [i.id, i]));
    const out = STEPS.map((s) => { const i = by.get(s.id); const state = !i || i.note === 'win11-ignored' || typeof i.on !== 'boolean' ? 'na' : i.on ? 'on' : 'off'; return { ...s, state }; });
    stepsCache = { t: g ? now() : 0, steps: out }; return out;
  }

  const api = {
    get: async () => ({ active: !!st.active, auto: !!st.auto, steps: await steps() }),
    state: () => ({ ...st }),
    on: () => serial(async () => {
      if (!win) return { ok: true, windows_only: true };
      const g = await getBoost(); if (!g) return { ok: false, code: 'read_failed' };
      const before = st.active ? st.before : (g.saved || []);          // a second "on" keeps the first snapshot
      write({ active: true, before, owned: null });                    // BEFORE any change: a crash from here on is recovered
      stepsCache = { t: 0, steps: null };
      let r; try { r = await pccare.boostApply(false); } catch { r = null; }
      const g2 = await getBoost(), owned = g2 ? (g2.saved || []).filter((k) => !before.includes(k)) : null;
      if (!okOf(r)) {                                                  // part way: undo what was applied, leave nothing behind
        write({ owned });
        const rr = await restore(); if (rr.ok) write({ active: false, before: [], owned: null });
        return { ok: false, code: 'apply_failed', rolledBack: rr.ok };
      }
      write({ owned });
      const o = Array.isArray(r) ? r[1] : r;
      return { ok: true, active: true, changed: (o && o.changed) || 0 };
    }),
    off: () => serial(async () => {
      if (!win) return { ok: true, windows_only: true };
      stepsCache = { t: 0, steps: null };
      if (!st.active) return { ok: true, active: false, restored: 0 };   // nothing of ours is applied: idempotent
      const r = await restore();
      if (r.ok) write({ active: false, before: [], owned: null });       // "done" is written last; on failure we stay active and retry later
      return r.ok ? { ok: true, active: false, restored: r.restored } : { ok: false, active: true, code: r.code };
    }),
    setAuto: (v) => { write({ auto: !!v }); return { ok: true, auto: !!v, ...(win ? {} : { windows_only: true }) }; },
    // next start after a crash or a close while active: put everything back
    recover: () => (st.active ? api.off() : Promise.resolve({ ok: true, active: false, restored: 0 })),
  };
  // once a second or so: a game appears -> on, it ends -> off (only when "auto" is set)
  let prevGame = null;
  api.tick = () => {
    if (!win) return;
    const g = getGame() || null;
    if (g && !prevGame && st.auto && !st.active) api.on().catch(() => {});
    if (!g && prevGame && st.auto && st.active) api.off().catch(() => {});
    prevGame = g;
  };
  return api;
}

// HTTP; the caller has already refused the LAN token
export async function handleReady(ready, req, res, url, { readJsonBody, json }) {
  const P = url.pathname;
  if (P === '/api/ready' && req.method === 'GET') return json(res, 200, await ready.get());
  const m = /^\/api\/ready\/(on|off|auto)$/.exec(P);
  if (!m || req.method !== 'POST') return null;
  const b = await readJsonBody(req, 500);
  if (b.confirm !== true) return json(res, 400, { ok: false, code: 'not_confirmed' });
  if (m[1] === 'auto') return json(res, 200, ready.setAuto(b.value === undefined ? true : b.value === true));
  return json(res, 200, await ready[m[1]]());
}
