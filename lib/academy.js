// Ground Zero Academy: shared helpers (no database calls here).
export const SKILLS = ['Fitness', 'Batting', 'Bowling', 'Fielding', 'Serve', 'Spike', 'Teamwork', 'Discipline'];
export const SKILL_ICON = { Fitness: '💪', Batting: '🏏', Bowling: '🎯', Fielding: '🧤', Serve: '🏐', Spike: '⚡', Teamwork: '🤝', Discipline: '⏱️' };
export const LEVEL_NAME = ['Not started', 'Beginner', 'Learning', 'Good', 'Strong', 'Star'];

const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const kidName = (k) => `${String(k?.first_name || '').trim()}${k?.last_initial ? ' ' + String(k.last_initial).toUpperCase() + '.' : ''}`;
export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

// kid: row, sessions: [{id, session_date}] of the kid's batch, att: [{session_id, kid_id, present}], skills: [{kid_id, skill, level}]
export function kidSheet(kid, sessions, att, skills) {
  const sess = (sessions || []).filter((s) => s.session_date >= (kid.joined_on || '0000')).sort((a, b) => (a.session_date < b.session_date ? -1 : 1));
  const mine = new Map((att || []).filter((a) => a.kid_id === kid.id).map((a) => [a.session_id, !!a.present]));
  const held = sess.filter((s) => mine.has(s.id));
  const present = held.filter((s) => mine.get(s.id)).length;
  const pct = held.length ? Math.round((present / held.length) * 100) : 0;
  let streak = 0;
  for (let i = held.length - 1; i >= 0 && mine.get(held[i].id); i--) streak++;
  let best = 0, run = 0;
  held.forEach((s) => { run = mine.get(s.id) ? run + 1 : 0; best = Math.max(best, run); });
  const sk = {};
  (skills || []).filter((x) => x.kid_id === kid.id).forEach((x) => { sk[x.skill] = Math.max(0, Math.min(5, n(x.level))); });
  const rated = Object.values(sk).filter((v) => v > 0);
  const avg = rated.length ? rated.reduce((t, v) => t + v, 0) / rated.length : 0;
  const strong = rated.filter((v) => v >= 3).length;
  const top = Object.entries(sk).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0];
  const badges = [];
  if (held.length >= 1) badges.push({ id: 'first', icon: '🌱', name: 'First session', text: 'Came to the first class' });
  if (held.length >= 5 && pct >= 80) badges.push({ id: 'regular', icon: '📅', name: 'Regular', text: '80%+ attendance over 5+ classes' });
  if (best >= 5) badges.push({ id: 'streak', icon: '🔥', name: `${best} in a row`, text: 'Never missed 5 classes in a row' });
  if (held.length >= 20) badges.push({ id: 'veteran', icon: '🏅', name: '20 classes', text: 'Attended 20 classes' });
  if (strong >= 3) badges.push({ id: 'allround', icon: '🌟', name: 'All-round learner', text: 'Good level in 3 skills' });
  if (rated.length && avg >= 4) badges.push({ id: 'star', icon: '💎', name: 'Academy Star', text: 'Average skill level 4 or more' });
  if (sk.Discipline >= 4) badges.push({ id: 'disc', icon: '⏱️', name: 'Disciplined', text: 'Discipline level 4 or more' });
  if (sk.Teamwork >= 4) badges.push({ id: 'team', icon: '🤝', name: 'Team player', text: 'Teamwork level 4 or more' });
  const score = held.length * 2 + present * 8 + Math.round(avg * 20) + badges.length * 15;
  return { held: held.length, present, pct, streak, best, skills: sk, avg: Math.round(avg * 10) / 10, top: top ? top[0] : null, badges, score };
}

export function monthKey(d) { return String(d || '').slice(0, 7); }
