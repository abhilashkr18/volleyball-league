// Ground Zero Alumni: categories and small helpers (no database calls).
export const CATS = [
  ['army', 'Army / Defence', '🎖️'], ['police', 'Police / Security', '🛡️'], ['govt', 'Government job', '🏛️'],
  ['job', 'Private job', '💼'], ['abroad', 'Abroad', '✈️'], ['study', 'Studying', '🎓'],
  ['business', 'Business', '🏪'], ['sports', 'Sports career', '🏅'], ['other', 'Other', '⭐'],
];
export const CAT_KEYS = CATS.map((c) => c[0]);
export const catOf = (k) => CATS.find((c) => c[0] === k) || CATS[CATS.length - 1];
export const UNIFORM = ['army', 'police'];

// rows: alumni rows. Returns the numbers shown on top of the page.
export function alumniStats(rows) {
  const list = (rows || []).filter((r) => r && r.active !== false);
  const places = new Set(list.map((r) => String(r.place || '').trim().toLowerCase()).filter(Boolean));
  return {
    total: list.length,
    uniform: list.filter((r) => UNIFORM.includes(r.cat)).length,
    abroad: list.filter((r) => r.cat === 'abroad').length,
    mentors: list.filter((r) => r.mentor).length,
    places: places.size,
  };
}

// [[place, count], ...] biggest first
export function placeCounts(rows) {
  const by = new Map();
  (rows || []).forEach((r) => {
    const p = String(r.place || '').trim();
    if (!p) return;
    const k = p.toLowerCase();
    const cur = by.get(k) || { place: p, n: 0 };
    cur.n += 1; by.set(k, cur);
  });
  return [...by.values()].sort((a, b) => b.n - a.n || a.place.localeCompare(b.place)).map((x) => [x.place, x.n]);
}
