// Shared helpers for the Events pages.
export const KINDS = {
  match: { label: 'Match', icon: '🏏' },
  tournament: { label: 'Tournament', icon: '🏆' },
  milestone: { label: 'Milestone', icon: '⭐' },
  community: { label: 'Community', icon: '🤝' },
  archive: { label: 'Archive highlight', icon: '📖' },
  other: { label: 'Event', icon: '📌' },
};
export const kindOf = (k) => KINDS[k] || KINDS.other;

export const fmtDate = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
export const yearOf = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', year: 'numeric' });

// Pages table may not exist yet (before the SQL step) - never crash.
export async function fetchPages(sb, ids) {
  try {
    let q = sb.from('gz_event_pages').select('event_id,kind,date_label,body,facts,archive_no,note');
    if (ids) q = q.in('event_id', ids);
    const { data, error } = await q;
    if (error) return {};
    const m = {};
    (data || []).forEach((p) => { m[String(p.event_id)] = p; });
    return m;
  } catch { return {}; }
}

export const factsToText = (f) => (Array.isArray(f) ? f : []).map((x) => `${x.label} | ${x.value}`).join('\n');
export const textToFacts = (t) => String(t || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
  const i = l.indexOf('|');
  return i < 0 ? { label: l, value: '' } : { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() };
}).filter((x) => x.label);
