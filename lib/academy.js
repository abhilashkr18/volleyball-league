// Ground Zero Academy: shared helpers (no database calls here).
export const SPORT_ORDER = ['Football', 'Cricket', 'Kabaddi', 'Volleyball', 'Running', 'Fitness', 'Life'];
export const SPORT_ICON = { Football: '⚽', Cricket: '🏏', Kabaddi: '🤼', Volleyball: '🏐', Running: '🏃', Fitness: '💪', Life: '🤝' };
export const PLAY_SPORTS = ['Football', 'Cricket', 'Kabaddi', 'Volleyball', 'Other'];
export const RUN_LABELS = ['30 m', '50 m', '100 m', '200 m', '400 m', '800 m', '1600 m'];
export const LEVEL_NAME = ['Not started', 'Beginner', 'Learning', 'Good', 'Strong', 'Star'];
export const RATING_NAME = ['', 'Needs work', 'Okay', 'Good', 'Very good', 'Superb'];

const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const kidName = (k) => `${String(k?.first_name || '').trim()}${k?.last_initial ? ' ' + String(k.last_initial).toUpperCase() + '.' : ''}`;
export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

export function fmtTime(sec) {
  const s = n(sec);
  if (s <= 0) return '-';
  if (s < 60) return `${s.toFixed(2)} s`;
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(2).padStart(5, '0')}`;
}

// Groups skill rows by sport in a fixed order: [[sport, [defs...]], ...]
export function groupDefs(defs) {
  const by = {};
  (defs || []).filter((d) => d && d.name).forEach((d) => { (by[d.sport || 'Other'] = by[d.sport || 'Other'] || []).push(d); });
  const keys = Object.keys(by).sort((a, b) => {
    const ia = SPORT_ORDER.indexOf(a), ib = SPORT_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
  return keys.map((k) => [k, by[k]]);
}

// Best, latest and change per distance for one kid's runs.
export function runBests(runs) {
  const by = {};
  (runs || []).forEach((r) => {
    const s = n(r.seconds);
    if (s <= 0 || !r.label) return;
    (by[r.label] = by[r.label] || []).push({ d: String(r.run_date || ''), s });
  });
  return Object.entries(by).map(([label, list]) => {
    list.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    const best = Math.min(...list.map((x) => x.s));
    const first = list[0].s, last = list[list.length - 1].s;
    const better = list.length >= 2 && first > 0 ? Math.round(((first - last) / first) * 100) : 0;
    return { label, best, first, last, count: list.length, better, isPB: list.length >= 2 && last === best && last < first };
  }).sort((a, b) => (parseFloat(a.label) || 0) - (parseFloat(b.label) || 0));
}

// ctx: { sessions, att, skills, taught, runs, perf } (all rows may be null)
export function kidSheet(kid, ctx = {}) {
  const sessions = ctx.sessions || [], att = ctx.att || [], skills = ctx.skills || [], taught = ctx.taught || [];
  const runs = (ctx.runs || []).filter((r) => r.kid_id === kid.id);
  const perf = (ctx.perf || []).filter((p) => p.kid_id === kid.id);
  const sess = sessions.filter((s) => s.session_date >= (kid.joined_on || '0000')).sort((a, b) => (a.session_date < b.session_date ? -1 : 1));
  const mine = new Map(att.filter((a) => a.kid_id === kid.id).map((a) => [a.session_id, !!a.present]));
  const held = sess.filter((s) => mine.has(s.id));
  const present = held.filter((s) => mine.get(s.id)).length;
  const pct = held.length ? Math.round((present / held.length) * 100) : 0;
  let streak = 0;
  for (let i = held.length - 1; i >= 0 && mine.get(held[i].id); i--) streak++;
  let best = 0, run = 0;
  held.forEach((s) => { run = mine.get(s.id) ? run + 1 : 0; best = Math.max(best, run); });

  // what the kid learned = skills taught in classes where the kid was present
  const dateOf = new Map(sess.map((s) => [s.id, s.session_date]));
  const learnedMap = new Map();
  taught.forEach((t) => {
    if (mine.get(t.session_id) && dateOf.has(t.session_id)) {
      const d = dateOf.get(t.session_id);
      const cur = learnedMap.get(t.skill);
      if (!cur || d > cur) learnedMap.set(t.skill, d);
    }
  });
  const learned = [...learnedMap.entries()].map(([skill, date]) => ({ skill, date })).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.skill.localeCompare(b.skill)));

  const sk = {};
  skills.filter((x) => x.kid_id === kid.id).forEach((x) => { sk[x.skill] = Math.max(0, Math.min(5, n(x.level))); });
  const rated = Object.values(sk).filter((v) => v > 0);
  const avg = rated.length ? rated.reduce((t, v) => t + v, 0) / rated.length : 0;
  const strong = rated.filter((v) => v >= 3).length;
  const top = Object.entries(sk).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0];

  const pr = perf.map((p) => n(p.rating)).filter((v) => v > 0);
  const perfAvg = pr.length ? Math.round((pr.reduce((t, v) => t + v, 0) / pr.length) * 10) / 10 : 0;
  const perfBySport = {};
  perf.forEach((p) => { const o = (perfBySport[p.sport] = perfBySport[p.sport] || { n: 0, sum: 0, pts: 0 }); o.n++; o.sum += n(p.rating); o.pts += n(p.points); });
  Object.values(perfBySport).forEach((o) => { o.avg = Math.round((o.sum / o.n) * 10) / 10; });
  const bests = runBests(runs);

  const badges = [];
  if (held.length >= 1) badges.push({ id: 'first', icon: '🌱', name: 'First session', text: 'Came to the first class' });
  if (held.length >= 5 && pct >= 80) badges.push({ id: 'regular', icon: '📅', name: 'Regular', text: '80%+ attendance over 5+ classes' });
  if (best >= 5) badges.push({ id: 'streak', icon: '🔥', name: `${best} in a row`, text: 'Did not miss 5 classes in a row' });
  if (held.length >= 20) badges.push({ id: 'veteran', icon: '🏅', name: '20 classes', text: 'Attended 20 classes' });
  if (learned.length >= 10) badges.push({ id: 'learner', icon: '📚', name: 'Quick learner', text: 'Learned 10 different skills' });
  if (strong >= 3) badges.push({ id: 'allround', icon: '🌟', name: 'All-round learner', text: 'Good level in 3 skills' });
  if (rated.length && avg >= 4) badges.push({ id: 'star', icon: '💎', name: 'Academy Star', text: 'Average skill level 4 or more' });
  if (sk.Discipline >= 4) badges.push({ id: 'disc', icon: '⏱️', name: 'Disciplined', text: 'Discipline level 4 or more' });
  if (sk.Teamwork >= 4) badges.push({ id: 'team', icon: '🤝', name: 'Team player', text: 'Teamwork level 4 or more' });
  if (runs.length >= 3) badges.push({ id: 'runner', icon: '🏃', name: 'Runner', text: 'Timed 3 or more runs' });
  if (bests.some((b) => b.isPB && b.better >= 5)) badges.push({ id: 'faster', icon: '⚡', name: 'Getting faster', text: 'Beat own time by 5% or more' });
  if (perf.length >= 3 && perfAvg >= 4) badges.push({ id: 'matchready', icon: '🎮', name: 'Match ready', text: 'Plays very well after training' });
  const score = held.length * 2 + present * 8 + learned.length * 5 + Math.round(avg * 20) + Math.round(perfAvg * 10) + badges.length * 15;
  return { held: held.length, present, pct, streak, best, skills: sk, avg: Math.round(avg * 10) / 10, top: top ? top[0] : null, learned, bests, runCount: runs.length, perfCount: perf.length, perfAvg, perfBySport, badges, score };
}
