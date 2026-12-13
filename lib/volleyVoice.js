// Turns new rallies and match events into commentary lines (same lines on every phone).
import { PHRASES } from './volleyPhrases.js';
import { targetFor, setsToWin } from './engine.js';

const S = (x) => (x == null ? '' : String(x));
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => (v[k] != null ? v[k] : '')).replace(/s's\b/g, "s'");
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const stepFor = (len) => { let s = Math.max(1, Math.round(len * 0.618)); while (gcd(s, len) !== 1) s += 1; return s; };
const salt = (match) => S(match && match.id).split('').reduce((m, c) => m + c.charCodeAt(0), 0);

export const keyOf = (setNo, seq) => setNo * 10000 + seq;

const ERR = {
  'Serve error': 'err_serve', 'Attack error': 'err_attack', 'Net touch': 'err_net', 'Out of bounds': 'err_out',
  'Double hit': 'err_double', 'Lift / catch': 'err_lift', 'Four hits': 'err_four', 'Foot fault': 'err_foot',
};
const EVT = { timeout: 'timeout', technical_timeout: 'tt', side_change: 'sidechange', substitution: 'sub', libero_in: 'libero_in', libero_out: 'libero_out', delay_warning: 'delay_warn' };

// Lines for everything after `afterKey` (the last line already shown).
// sets = optional list of all match sets, used to announce a finished set once its rallies are gone.
export function newLines({ match, bestOf = 3, setNo, teams, rallies = [], events = [], sets = [], setsBefore, lang, name, afterKey = -1 }) {
  const P = PHRASES[lang] || PHRASES.hi;
  const A = teams.a;
  const B = teams.b;
  const tn = (id) => (id === A.id ? A.name : id === B.id ? B.name : '');
  const target = targetFor(setNo, bestOf);
  const need = setsToWin(bestOf);
  const wonBefore = setsBefore || { a: 0, b: 0 };
  const off = salt(match) + setNo * 7;
  const counts = {};
  const out = [];
  const say = (key, cat, v, k2) => {
    const list = P[cat];
    if (!list || !list.length) return null;
    const n = counts[cat] || 0;
    counts[cat] = n + 1;
    return { key: k2, text: fill(list[(off + n * stepFor(list.length)) % list.length], v) };
  };
  const hasPoint = (mine, theirs) => mine >= target - 1 && mine - theirs >= 1;
  const ordered = [...rallies].sort((a, b) => a.seq - b.seq);
  const evs = [...events].sort((a, b) => (a.after_seq || 0) - (b.after_seq || 0) || new Date(a.created_at) - new Date(b.created_at));
  let ei = 0;
  let pa = 0;
  let pb = 0;
  let streakTeam = null;
  let streakN = 0;
  let spoken = 0;

  const flushEvents = (uptoSeq) => {
    while (ei < evs.length && (evs[ei].after_seq || 0) <= uptoSeq) {
      const e = evs[ei++];
      const k2 = keyOf(setNo, e.after_seq || 0) + 0.5 + ei * 0.001;
      const score = e.score_a != null ? `${e.score_a}-${e.score_b}` : `${pa}-${pb}`;
      let cat = EVT[e.kind];
      if (e.kind === 'red_card') cat = e.note === 'disqualified' ? 'dq' : 'red';
      if (!cat) continue;
      const v = { t: tn(e.team_id), e: e.player_id ? name(e.player_id) : tn(e.team_id), in: e.player_in_id ? name(e.player_in_id) : '', out: e.player_id ? name(e.player_id) : '', score };
      const l = say(cat, cat, v, k2);
      if (l) out.push(l);
    }
  };

  const startList = setNo === 1 ? P.start : P.setstart;
  out.push({ key: keyOf(setNo, 0) + 0.1, text: fill(startList[off % startList.length], { set: setNo, ta: A.name, tb: B.name }) });
  flushEvents(0);
  for (const r of ordered) {
    const winA = r.point_team_id === A.id;
    const sa = r.score_a != null ? r.score_a : pa + (winA ? 1 : 0);
    const sb = r.score_b != null ? r.score_b : pb + (winA ? 0 : 1);
    const mine = winA ? sa : sb;
    const theirs = winA ? sb : sa;
    const prevMine = winA ? pa : pb;
    const prevTheirs = winA ? pb : pa;
    const tWin = tn(r.point_team_id);
    const tOth = r.point_team_id === A.id ? B.name : A.name;
    if (streakTeam === r.point_team_id) streakN += 1; else { streakTeam = r.point_team_id; streakN = 1; }
    const k = keyOf(setNo, r.seq);
    const score = `${mine}-${theirs}`;
    const v = { p: r.scorer_player_id ? name(r.scorer_player_id) : tWin, e: r.error_player_id ? name(r.error_player_id) : tOth, t: tWin, o: tOth, score, n: streakN, set: setNo };

    {
      let cat;
      if (r.action === 'kill') cat = 'kill';
      else if (r.action === 'block') cat = 'block';
      else if (r.action === 'ace') cat = 'ace';
      else if (r.action === 'opp_error') cat = r.error_player_id ? (ERR[r.error_kind] || 'err_other') : 'err_other';
      else cat = r.error_kind === 'delay' ? 'pen_delay' : 'pen_yellow';
      const first = say(cat, cat, v, k);
      if (first) out.push(first);

      // one extra "story" line when the rally changed something big
      const sideout = r.serving_team_id && r.serving_team_id !== r.point_team_id;
      const winsBefore = winA ? wonBefore.a : wonBefore.b;
      const isMatch = winsBefore + 1 >= need;
      const nowPoint = hasPoint(mine, theirs);
      const hadPoint = hasPoint(prevMine, prevTheirs);
      const oppHadPoint = hasPoint(prevTheirs, prevMine);
      const oppWinsBefore = winA ? wonBefore.b : wonBefore.a;
      const oppIsMatch = oppWinsBefore + 1 >= need;
      const ended = Math.max(mine, theirs) >= target && Math.abs(mine - theirs) >= 2;
      let story = null;
      if (!ended) {
        if (nowPoint && !hadPoint) story = isMatch ? 'matchpoint' : 'setpoint';
        else if (oppHadPoint) story = oppIsMatch ? 'saved_mp' : 'saved_sp';
        else if (mine === theirs && mine >= target - 1) story = 'deuce';
        else if (mine === theirs && mine > 0) story = 'tie';
        else if (prevMine === prevTheirs && prevMine >= 4 && mine > theirs) story = 'leadchange';
        else if (streakN === 3) story = 'streak3';
        else if (streakN === 5) story = 'streak5';
        else if (streakN === 7 || streakN === 10) story = 'streak7';
        else if (mine === 10 || mine === 15 || mine === 20) story = `m${mine}`;
        else if (sideout && spoken % 3 === 0) story = 'sideout';
      }
      if (story) {
        const l = say(story, story, v, k + 0.25);
        if (l) out.push(l);
      }
      spoken += 1;
      if (ended) {
        const diff = Math.abs(mine - theirs);
        const cat = theirs >= target - 3 && diff <= 2 ? 'setend_close' : theirs <= Math.round(target * 0.45) ? 'setend_easy' : 'setend_normal';
        const wa = wonBefore.a + (winA ? 1 : 0);
        const wb = wonBefore.b + (winA ? 0 : 1);
        const sv = { ...v, sets: winA ? `${wa}-${wb}` : `${wb}-${wa}` };
        const l = say(cat, cat, sv, k + 0.5);
        if (l) out.push(l);
        if (winsBefore + 1 >= need) {
          const m = say('matchend', 'matchend', sv, k + 0.75);
          if (m) out.push(m);
        }
      }
    }
    pa = sa;
    pb = sb;
    flushEvents(r.seq);
  }
  flushEvents(Infinity);

  // a finished set whose rallies are no longer loaded (the public page moves on at once)
  let wa = 0;
  let wb = 0;
  const needSets = setsToWin(bestOf);
  [...sets].sort((a, b) => a.set_number - b.set_number).forEach((s) => {
    if (!s.completed) return;
    const aWon = s.points_a > s.points_b;
    if (aWon) wa += 1; else wb += 1;
    if (s.set_number >= setNo) return;
    const ta = targetFor(s.set_number, bestOf);
    const hi = Math.max(s.points_a, s.points_b);
    const lo = Math.min(s.points_a, s.points_b);
    const base = keyOf(s.set_number, s.points_a + s.points_b);
    const cat = lo >= ta - 3 && hi - lo <= 2 ? 'setend_close' : lo <= Math.round(ta * 0.45) ? 'setend_easy' : 'setend_normal';
    const list = P[cat];
    const v = { t: aWon ? A.name : B.name, o: aWon ? B.name : A.name, score: `${hi}-${lo}`, sets: aWon ? `${wa}-${wb}` : `${wb}-${wa}` };
    out.push({ key: base + 0.5, text: fill(list[(off + s.set_number) % list.length], v) });
    if (wa >= needSets || wb >= needSets) out.push({ key: base + 0.75, text: fill(P.matchend[(off + s.set_number) % P.matchend.length], v) });
  });

  return out.filter((l) => l.key > afterKey).sort((a, b) => a.key - b.key);
}

export const startLine = ({ match, lang, teams }) => {
  const P = PHRASES[lang] || PHRASES.hi;
  return fill(P.start[salt(match) % P.start.length], { ta: teams.a.name, tb: teams.b.name });
};
export const setStartLine = ({ match, lang, teams, setNo }) => {
  const P = PHRASES[lang] || PHRASES.hi;
  return fill(P.setstart[(salt(match) + setNo) % P.setstart.length], { set: setNo, ta: teams.a.name, tb: teams.b.name });
};
