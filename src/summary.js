// OZ-020 one-sentence health state for the cockpit's first screen: GET /api/summary
//   { healthy, known, sentence_tr, sentence_en, reclaimableBytes|null, issues:[{code,level,target?,days?}] }
// One source: PC Care's health check + a dry-run of the PC tools cleanup scan, cached for 10 minutes (a scan walks folders).
export const TTL_MS = 10 * 60e3;
const LEVEL_RANK = { bad: 3, critical: 3, warn: 2, low: 2, info: 1 };
const rank = (i) => LEVEL_RANK[i.level] || 0;
export const gb = (b, comma = false) => (b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.', comma ? ',' : '.') : String(Math.round(b / 1048576)));
export const unit = (b) => (b >= 1073741824 ? 'GB' : 'MB');

const TR = { disk_health: (i) => `${i.target || 'Bir disk'} sağlığı dikkat istiyor`, low_space: (i) => `${i.target || 'Bir sürücü'} dolmak üzere`, ram_high: () => 'Bellek neredeyse dolu', reboot_pending: () => 'Yeniden başlatma bekliyor', updates_old: (i) => `Windows güncellemeleri ${i.days} gündür yok` };
const EN = { disk_health: (i) => `${i.target || 'A disk'} health needs attention`, low_space: (i) => `${i.target || 'A drive'} is almost full`, ram_high: () => 'Memory is nearly full', reboot_pending: () => 'A restart is pending', updates_old: (i) => `No Windows updates for ${i.days} days` };

// pure: health = parsed pccare health ({ok, warnings}) or null, reclaimable = bytes or null
export function buildSummary(health, reclaimable) {
  const known = !!(health && health.ok !== false);
  const issues = known ? (health.warnings || []).map((w) => ({ code: w.code, level: w.level, ...(w.target ? { target: w.target } : {}), ...(w.days != null ? { days: w.days } : {}) })).sort((a, b) => rank(b) - rank(a)) : [];
  const serious = issues.filter((i) => rank(i) >= 2), healthy = known && serious.length === 0;
  const rec = reclaimable != null && reclaimable >= 50 * 1048576 ? reclaimable : null;   // under 50 MB is not worth a mention
  let tr, en;
  if (!known) { tr = 'Sağlık bilgisi alınamadı.'; en = 'Health data is not available.'; }
  else if (healthy) { tr = 'Bilgisayarın sağlıklı görünüyor.'; en = 'Your PC looks healthy.'; }
  else { const top = serious[0], more = serious.length - 1; tr = (TR[top.code] ? TR[top.code](top) : 'Bir şey dikkat istiyor') + (more > 0 ? ` (+${more} konu daha).` : '.'); en = (EN[top.code] ? EN[top.code](top) : 'Something needs attention') + (more > 0 ? ` (+${more} more).` : '.'); }
  if (rec != null) { tr += ` ${gb(rec, true)} ${unit(rec)} temizlenebilir.`; en += ` ${gb(rec)} ${unit(rec)} can be cleaned.`; }
  return { healthy, known, sentence_tr: tr, sentence_en: en, reclaimableBytes: reclaimable ?? null, issues };
}

export function createSummary({ health, cleanup, now = Date.now, ttl = TTL_MS } = {}) {
  let cache = null, inflight = null;
  async function build() {
    const [h, c] = await Promise.all([
      Promise.resolve().then(() => health && health()).catch(() => null),
      Promise.resolve().then(() => cleanup && cleanup()).catch(() => null),
    ]);
    const rec = Array.isArray(c) ? c.reduce((s, r) => s + (+r.wouldFree || 0), 0) : null;
    return buildSummary(h, rec);
  }
  return {
    async get() {
      if (cache && now() - cache.t < (cache.v.known ? ttl : 30000)) return cache.v;   // no data: try again soon
      if (!inflight) inflight = build().then((v) => { cache = { t: now(), v }; return v; }).finally(() => { inflight = null; });
      return inflight;
    },
    invalidate() { cache = null; },
  };
}

export async function handleSummary(summary, req, res, url, { json }) {
  if (url.pathname === '/api/summary' && req.method === 'GET') return json(res, 200, await summary.get());
  return null;
}
