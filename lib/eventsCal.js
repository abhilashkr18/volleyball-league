// Shared helpers for the events calendar (Today page, suggest form and admin).
export const SPORTS = [
  ['cricket', 'Cricket', '🏏'], ['football', 'Football', '⚽'], ['volleyball', 'Volleyball', '🏐'], ['archery', 'Archery', '🏹'],
  ['tennis', 'Tennis', '🎾'], ['badminton', 'Badminton', '🏸'], ['hockey', 'Hockey', '🏑'], ['swimming', 'Swimming', '🏊'],
  ['kabaddi', 'Kabaddi', '🤼'], ['athletics', 'Athletics', '🏃'], ['other', 'Other', '🏆'],
];
export const LEVELS = [
  ['international', 'International', '#22D3EE'], ['national', 'National', '#F472B6'], ['domestic', 'Domestic', '#A78BFA'],
  ['state', 'State', '#FB923C'], ['district', 'District', '#4ADE80'], ['panchayat', 'Panchayat', '#BEF264'],
];
export const sportIcon = (s) => (SPORTS.find((x) => x[0] === s) || SPORTS[SPORTS.length - 1])[2];
export const sportName = (s) => (SPORTS.find((x) => x[0] === s) || SPORTS[SPORTS.length - 1])[1];
export const levelInfo = (l) => LEVELS.find((x) => x[0] === l) || LEVELS[0];

const pad = (n) => String(n).padStart(2, '0');
export const todayIST = (now = Date.now()) => new Date(now + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const dayNum = (iso) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000);
export const daysBetween = (fromIso, toIso) => dayNum(toIso) - dayNum(fromIso);

// For a yearly event, move it to this year (or next year if it has already finished).
export function nextOccurrence(ev, today) {
  const end = ev.end_date || ev.start_date;
  if (!ev.yearly) return { start: ev.start_date, end };
  const span = daysBetween(ev.start_date, end);
  let y = +today.slice(0, 4);
  for (let tries = 0; tries < 2; tries += 1, y += 1) {
    const start = `${y}-${ev.start_date.slice(5)}`;
    const d = new Date(Date.UTC(y, +start.slice(5, 7) - 1, +start.slice(8, 10)));
    if (d.getUTCMonth() !== +start.slice(5, 7) - 1) continue; // 29 Feb in a normal year
    const e = new Date(d.getTime() + span * 86400000).toISOString().slice(0, 10);
    if (e >= today) return { start, end: e };
  }
  return { start: ev.start_date, end };
}

// Upcoming (and running) events, soonest first.
export function upcoming(list, today, limit = 200) {
  return list
    .map((ev) => ({ ...ev, ...(({ start, end }) => ({ start, end }))(nextOccurrence(ev, today)) }))
    .filter((ev) => ev.end >= today)
    .map((ev) => ({ ...ev, days: Math.max(0, daysBetween(today, ev.start)), running: ev.start < today }))
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, limit);
}

export function countdown(ev) {
  if (ev.running) return 'Chal raha hai';
  if (ev.days === 0) return 'Aaj';
  if (ev.days === 1) return 'Kal';
  if (ev.days < 14) return `${ev.days} din baad`;
  if (ev.days < 60) return `${Math.round(ev.days / 7)} hafte baad`;
  return `${Math.round(ev.days / 30)} mahine baad`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthShort = (iso) => MONTHS[+iso.slice(5, 7) - 1];
export const dayOf = (iso) => String(+iso.slice(8, 10));

// "12/01/2027", "12-1-2027" or "2027-01-12"  ->  "2027-01-12" (or null)
export function parseDate(s) {
  const t = String(s || '').trim();
  let y; let m; let d; let x;
  if ((x = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) { y = +x[1]; m = +x[2]; d = +x[3]; }
  else if ((x = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) { d = +x[1]; m = +x[2]; y = +x[3]; }
  else return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

// One event per line:  date | sport | level | title | place (optional)
// date can be a range:  12/01/2027 to 15/01/2027     add "yearly" at the end of the date part to repeat every year
export function parseBulk(text) {
  const ok = []; const bad = [];
  String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const p = line.split('|').map((x) => x.trim());
    if (p.length < 4) { bad.push(`Line ${i + 1}: need date | sport | level | title`); return; }
    let datePart = p[0]; const yearly = /\byearly\b/i.test(datePart); datePart = datePart.replace(/\byearly\b/i, '').trim();
    const [a, b] = datePart.split(/\s+to\s+/i);
    const start = parseDate(a); const end = b ? parseDate(b) : null;
    const sport = SPORTS.find((s) => s[0] === p[1].toLowerCase() || s[1].toLowerCase() === p[1].toLowerCase());
    const level = LEVELS.find((l) => l[0] === p[2].toLowerCase() || l[1].toLowerCase() === p[2].toLowerCase());
    if (!start || (b && !end)) bad.push(`Line ${i + 1}: date not understood (${p[0]})`);
    else if (end && end < start) bad.push(`Line ${i + 1}: end date is before start date`);
    else if (!sport) bad.push(`Line ${i + 1}: sport "${p[1]}" not known`);
    else if (!level) bad.push(`Line ${i + 1}: level "${p[2]}" not known`);
    else if (p[3].length < 3 || p[3].length > 140) bad.push(`Line ${i + 1}: title must be 3 to 140 letters`);
    else ok.push({ start_date: start, end_date: end, yearly, sport: sport[0], level: level[0], title: p[3], venue: p[4] || null });
  });
  return { ok, bad };
}
