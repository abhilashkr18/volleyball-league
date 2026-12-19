// Scoring rules for Badminton, Football and Kabaddi. Pure functions, no database access.
// Every match keeps an event log in `sport_events`; the score is always rebuilt from that log.
export const SPORT_ON = ['badminton', 'football', 'kabaddi'];
const KEYS = ['badminton', 'football', 'kabaddi'];
export const SPORTS = {
  badminton: { label: 'Badminton', icon: '🏸' },
  football: { label: 'Football', icon: '⚽' },
  kabaddi: { label: 'Kabaddi', icon: '🤼' },
};
export const sportKeyOf = (name) => {
  const n = String(name || '').toLowerCase();
  return KEYS.find((k) => n.includes(k)) || null;
};
export function cfgOf(events) {
  const e = (events || []).find((x) => x.kind === 'cfg');
  try { return e && e.note ? JSON.parse(e.note) : {}; } catch { return {}; }
}
const bySeq = (a, b) => a.seq - b.seq;
const other = (s) => (s === 'a' ? 'b' : 'a');
const stamp = (e) => (e && e.created_at ? Date.parse(e.created_at) : 0);
const live = (events) => (events || []).filter((e) => e.kind !== 'cfg').sort(bySeq);

/* ============================ BADMINTON ============================ */
// Rally scoring: 21 points, win by 2, 30 is the cap.
export function gameWinner(a, b) {
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  if (hi >= 30) return a > b ? 'a' : 'b';
  if (hi >= 21 && hi - lo >= 2) return a > b ? 'a' : 'b';
  return null;
}

export function badminton(events) {
  const cfg = cfgOf(events);
  const bestOf = [1, 3, 5].includes(Number(cfg.games)) ? Number(cfg.games) : 3;
  const need = Math.ceil(bestOf / 2);
  const pts = live(events).filter((e) => e.kind === 'point' && (e.side === 'a' || e.side === 'b'));
  const games = [{ a: 0, b: 0, done: false, winner: null }];
  let wa = 0;
  let wb = 0;
  let winner = null;
  let server = cfg.server === 'b' ? 'b' : 'a';
  let lastHit11 = false;
  for (const e of pts) {
    if (winner) break;
    const g = games[games.length - 1];
    if (e.side === 'a') g.a += 1; else g.b += 1;
    server = e.side;
    lastHit11 = g[e.side] === 11 && g[other(e.side)] < 11;
    const w = gameWinner(g.a, g.b);
    if (w) {
      g.done = true;
      g.winner = w;
      if (w === 'a') wa += 1; else wb += 1;
      if (wa >= need) winner = 'a';
      else if (wb >= need) winner = 'b';
      else { games.push({ a: 0, b: 0, done: false, winner: null }); server = w; lastHit11 = false; }
    }
  }
  const cur = games[games.length - 1];
  const deciding = bestOf > 1 && games.length === bestOf;
  let gamePoint = null;
  let matchPoint = null;
  if (!winner) {
    for (const s of ['a', 'b']) {
      const na = cur.a + (s === 'a' ? 1 : 0);
      const nb = cur.b + (s === 'b' ? 1 : 0);
      if (gameWinner(na, nb) === s) {
        gamePoint = gamePoint || s;
        if ((s === 'a' ? wa : wb) + 1 >= need) matchPoint = matchPoint || s;
      }
    }
  }
  const interval = !winner && !cur.done && lastHit11;
  return { sport: 'badminton', bestOf, need, games, cur, curNo: games.length, wa, wb, a: wa, b: wb, winner, done: Boolean(winner), server, gamePoint, matchPoint, interval, changeEnds: interval && deciding, points: pts.length, started: pts.length > 0 };
}

/* ============================ CLOCK (football and kabaddi) ============================ */
// Clock events (kind "clock") move the match through: pre -> h1 -> ht -> h2 -> ft.
const NEXT_CLOCK = { pre: 'kickoff', h1: 'halftime', ht: 'secondhalf', h2: 'fulltime' };
const PHASE_AFTER = { kickoff: 'h1', halftime: 'ht', secondhalf: 'h2', fulltime: 'ft' };

function clockState(all, halfMin) {
  let phase = 'pre';
  const at = {};
  for (const e of all) {
    if (e.kind !== 'clock') continue;
    if (NEXT_CLOCK[phase] === e.note) { phase = PHASE_AFTER[e.note]; at[e.note] = stamp(e); }
  }
  return { phase, at, halfMin };
}

// Minute code stored with an event: period * 1000 + minute inside that period (1-based).
export function minuteNow(state, now = Date.now()) {
  if (state.phase === 'h1') return 1000 + Math.max(1, Math.floor((now - state.at.kickoff) / 60000) + 1);
  if (state.phase === 'h2') return 2000 + Math.max(1, Math.floor((now - state.at.secondhalf) / 60000) + 1);
  if (state.phase === 'ht') return 1000 + state.halfMin;
  return 2000 + state.halfMin;
}
export function fmtMinute(code, halfMin) {
  const period = Math.floor(code / 1000);
  const m = code % 1000;
  const abs = period === 1 ? m : halfMin + m;
  const lim = period === 1 ? halfMin : 2 * halfMin;
  return abs <= lim ? `${abs}'` : `${lim}+${abs - lim}'`;
}
// Text for the big clock, for example "23:41", "20+2" or "HT".
export function clockText(state, now = Date.now()) {
  const h = state.halfMin;
  const sec = (ms) => Math.max(0, Math.floor(ms / 1000));
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  if (state.phase === 'pre') return '00:00';
  if (state.phase === 'ht') return 'HT';
  if (state.phase === 'ft' || state.phase === 'pso') return 'FT';
  if (state.phase === 'h1') {
    const s = sec(now - state.at.kickoff);
    return s <= h * 60 ? mmss(s) : `${h}+${Math.floor((s - h * 60) / 60) + 1}`;
  }
  const s = h * 60 + sec(now - state.at.secondhalf);
  return s <= 2 * h * 60 ? mmss(s) : `${2 * h}+${Math.floor((s - 2 * h * 60) / 60) + 1}`;
}

/* ============================ FOOTBALL ============================ */
// Penalty shootout: five kicks each, then sudden death. Team A kicks first.
export function shootout(kicks) {
  let a = 0; let b = 0; let na = 0; let nb = 0; let decided = null;
  for (const k of kicks) {
    if (decided) break;
    if (k.side === 'a') { na += 1; a += k.value ? 1 : 0; } else { nb += 1; b += k.value ? 1 : 0; }
    const remA = Math.max(0, 5 - na);
    const remB = Math.max(0, 5 - nb);
    if (na >= 5 && nb >= 5) { if (na === nb && a !== b) decided = a > b ? 'a' : 'b'; }
    else if (a > b + remB) decided = 'a';
    else if (b > a + remA) decided = 'b';
  }
  return { a, b, na, nb, kicks, decided, next: kicks.length % 2 === 0 ? 'a' : 'b' };
}

export function football(events) {
  const cfg = cfgOf(events);
  const halfMin = Math.min(45, Math.max(5, Number(cfg.halfMin) || 20));
  const all = live(events);
  const clock = clockState(all, halfMin);
  const goals = [];
  const cards = [];
  const kicks = [];
  for (const e of all) {
    if (e.kind === 'goal' && (e.side === 'a' || e.side === 'b')) goals.push({ seq: e.seq, side: e.side, minute: e.value, player: e.player_id, kind: e.note || '' });
    else if (e.kind === 'card' && (e.side === 'a' || e.side === 'b')) cards.push({ seq: e.seq, side: e.side, minute: e.value, player: e.player_id, kind: e.note === 'r' ? 'r' : 'y' });
    else if (e.kind === 'pso' && (e.side === 'a' || e.side === 'b')) kicks.push({ seq: e.seq, side: e.side, value: e.value ? 1 : 0 });
  }
  const a = goals.filter((g) => g.side === 'a').length;
  const b = goals.filter((g) => g.side === 'b').length;
  const knockout = Boolean(cfg.knockout);
  let phase = clock.phase;
  const pso = shootout(kicks);
  let winner = null;
  let done = false;
  if (phase === 'ft') {
    if (a !== b) { winner = a > b ? 'a' : 'b'; done = true; }
    else if (knockout) { phase = 'pso'; if (pso.decided) { winner = pso.decided; done = true; } }
    else { winner = 'draw'; done = true; }
  }
  const started = all.length > 0;
  return { sport: 'football', halfMin, knockout, phase, at: clock.at, a, b, goals, cards, pso, winner, done, started, running: phase === 'h1' || phase === 'h2' };
}

/* ============================ KABADDI ============================ */
// Raid points (touch + bonus), tackle points (1, or 2 for a super tackle), all-out (+2) and technical points (+1).
export function kabaddi(events) {
  const cfg = cfgOf(events);
  const halfMin = Math.min(25, Math.max(5, Number(cfg.halfMin) || 20));
  const all = live(events);
  const clock = clockState(all, halfMin);
  const mk = () => ({ raid: 0, bonus: 0, tackle: 0, allout: 0, tech: 0, raids: 0, empty: 0, outs: 0 });
  const st = { a: mk(), b: mk() };
  let raider = cfg.first === 'b' ? 'b' : 'a';
  const log = [];
  for (const e of all) {
    if (e.side !== 'a' && e.side !== 'b') continue;
    const o = other(e.side);
    if (e.kind === 'raid') {
      const touch = Math.min(7, Math.max(0, Number(e.value) || 0));
      const bonus = e.note === 'bonus' ? 1 : 0;
      st[e.side].raids += 1;
      st[e.side].raid += touch;
      st[e.side].bonus += bonus;
      if (touch + bonus === 0) st[e.side].empty += 1;
      st[o].outs += touch;
      raider = o;
      log.push({ seq: e.seq, side: e.side, pts: touch + bonus, text: touch + bonus === 0 ? 'Empty raid' : `Raid +${touch + bonus}${bonus ? ' (bonus)' : ''}` });
    } else if (e.kind === 'tackle') {
      const v = Number(e.value) === 2 ? 2 : 1;
      st[e.side].tackle += v;
      st[o].raids += 1;
      st[o].empty += 1;
      raider = e.side;
      log.push({ seq: e.seq, side: e.side, pts: v, text: v === 2 ? 'Super tackle +2' : 'Tackle +1' });
    } else if (e.kind === 'allout') {
      st[e.side].allout += 2;
      log.push({ seq: e.seq, side: e.side, pts: 2, text: 'All out +2' });
    } else if (e.kind === 'tech') {
      st[e.side].tech += 1;
      log.push({ seq: e.seq, side: e.side, pts: 1, text: 'Technical point' });
    }
  }
  const total = (s) => s.raid + s.bonus + s.tackle + s.allout + s.tech;
  const a = total(st.a);
  const b = total(st.b);
  let winner = null;
  let done = false;
  if (clock.phase === 'ft') { winner = a === b ? 'draw' : a > b ? 'a' : 'b'; done = true; }
  return { sport: 'kabaddi', halfMin, phase: clock.phase, at: clock.at, a, b, stats: st, raider, log, winner, done, started: all.length > 0, running: clock.phase === 'h1' || clock.phase === 'h2' };
}

export const ENGINES = { badminton, football, kabaddi };
export const engineFor = (sport) => ENGINES[sport] || null;

// Checks one new event against the current state. Returns an error text, or null when it is allowed.
export function validateEvent(sport, state, ev) {
  if (state.done) return 'This match is already finished.';
  const side = ev.side === 'a' || ev.side === 'b';
  if (sport === 'badminton') {
    if (ev.kind !== 'point' || !side) return 'Choose a side.';
    return null;
  }
  if (ev.kind === 'clock') {
    return NEXT_CLOCK[state.phase] === ev.note ? null : 'That step is not possible right now.';
  }
  if (!['h1', 'ht', 'h2', 'pso'].includes(state.phase) && !(sport === 'kabaddi' && state.phase === 'ft')) return 'Start the match first.';
  if (sport === 'football') {
    if (ev.kind === 'goal') return side && (state.phase === 'h1' || state.phase === 'h2') ? null : 'Goals can only be added while the match is running.';
    if (ev.kind === 'card') return side && ['h1', 'ht', 'h2'].includes(state.phase) ? null : 'Cards can only be added during the match.';
    if (ev.kind === 'pso') {
      if (state.phase !== 'pso') return 'No penalty shootout right now.';
      return side && ev.side === state.pso.next ? null : `It is ${state.pso.next === 'a' ? 'Team A' : 'Team B'} turn to kick.`;
    }
    return 'Unknown action.';
  }
  if (sport === 'kabaddi') {
    if (!side) return 'Choose a side.';
    if (!['h1', 'h2'].includes(state.phase)) return 'Points can only be added while a half is running.';
    return ['raid', 'tackle', 'allout', 'tech'].includes(ev.kind) ? null : 'Unknown action.';
  }
  return 'Unknown action.';
}
