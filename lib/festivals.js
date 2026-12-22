// Festival Mode helpers. Dates are plain days in Indian time.
const COLOR = /^#[0-9a-fA-F]{6}$/;
const DAY = 86400000;

export function todayIST(now = Date.now()) {
  return new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);
}
const num = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso = (n) => new Date(n).toISOString().slice(0, 10);

// Every date a festival covers around `today`: yearly ones repeat, others are used as they are.
function spans(f, todayNum) {
  const s0 = num(f.start_date);
  const dur = num(f.end_date) - s0;
  if (!f.yearly) return [{ s: s0, e: s0 + dur }];
  const base = new Date(s0);
  const year = new Date(todayNum).getUTCFullYear();
  return [year - 1, year, year + 1].map((y) => {
    const s = Date.UTC(y, base.getUTCMonth(), base.getUTCDate());
    return { s, e: s + dur };
  });
}

// Returns { f, phase: 'on' | 'soon', daysTo, key } for the festival to show today, or null.
export function pickFestival(rows, now = Date.now()) {
  const today = num(todayIST(now));
  let best = null;
  for (const f of rows || []) {
    if (!f || f.enabled === false) continue;
    for (const sp of spans(f, today)) {
      const lead = Math.max(0, Math.min(14, Number(f.lead_days) || 0)) * DAY;
      let cand = null;
      if (today >= sp.s && today <= sp.e) cand = { f, phase: 'on', daysTo: 0, start: sp.s };
      else if (today < sp.s && today >= sp.s - lead) cand = { f, phase: 'soon', daysTo: Math.round((sp.s - today) / DAY), start: sp.s };
      if (!cand) continue;
      // a festival that is on beats one that is only coming; then the one that started later (more specific)
      const rank = (c) => (c.phase === 'on' ? 2 : 1);
      if (!best || rank(cand) > rank(best) || (rank(cand) === rank(best) && (cand.phase === 'soon' ? cand.daysTo < best.daysTo : cand.start > best.start))) best = cand;
    }
  }
  if (!best) return null;
  best.key = `${best.f.id}-${iso(best.start)}`;
  return best;
}

export function safeColor(c, fallback) { return COLOR.test(String(c || '')) ? c : fallback; }

// The next time a festival happens (for the admin list).
export function nextOccurrence(f, now = Date.now()) {
  const today = num(todayIST(now));
  const list = spans(f, today).filter((x) => x.e >= today).sort((a, b) => a.s - b.s);
  return list[0] ? { start: iso(list[0].s), end: iso(list[0].e) } : null;
}

// Reads the festival list without cookies, so pages can stay cached. Refreshes every 5 minutes.
export async function loadFestivals() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const headers = key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
    const res = await fetch(`${url}/rest/v1/gz_festivals?select=*&enabled=eq.true&order=start_date.asc&limit=200`, {
      headers, next: { revalidate: 300 }, signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
