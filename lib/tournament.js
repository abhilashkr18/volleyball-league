import Link from 'next/link';
import { matchState, replayInnings } from '@/lib/cricket';

const S = (x) => (x == null ? '' : String(x));
export const WIN_PTS = 2;
export const TIE_PTS = 1;

// Supabase returns max 1000 rows per request, so read in pages.
async function all(q) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await q().range(from, from + 999);
    if (error || !data) break;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

const roleOf = (skill) => {
  const t = String(skill || '').toLowerCase();
  if (/keep|wk/.test(t)) return 'Wicketkeeper';
  if (/all/.test(t)) return 'All-rounder';
  if (/bowl/.test(t)) return 'Bowler';
  if (/bat/.test(t)) return 'Batsman';
  return 'Player';
};
export const ROLE_ORDER = ['Batsman', 'Bowler', 'Wicketkeeper', 'All-rounder', 'Player'];

export async function loadTournament(sb, cid) {
  const { data: comp } = await sb.from('competitions').select('id,name,venue,start_date,end_date,description,sports(name)').eq('id', cid).maybeSingle();
  if (!comp) return null;
  const { data: tour } = await sb.from('gz_tournaments').select('*').eq('competition_id', String(cid)).maybeSingle();
  const { data: teamsRaw } = await sb.from('teams').select('id,name,logo_url,team_code').eq('competition_id', cid).order('created_at');
  const teams = teamsRaw || [];
  const matches = await all(() => sb.from('matches')
    .select('id,status,round_label,group_name,season,scheduled_at,venue,team_a_id,team_b_id,winner_team_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_xi_a,cr_xi_b,toss_winner_team_id,cr_toss_choice,ended_at')
    .eq('competition_id', cid).order('scheduled_at', { ascending: true, nullsFirst: false }).order('id'));
  const ids = matches.map((m) => m.id);
  const balls = [];
  for (let i = 0; i < ids.length; i += 20) {
    const chunk = ids.slice(i, i + 20);
    balls.push(...await all(() => sb.from('cricket_balls').select('*').in('match_id', chunk).order('match_id').order('innings').order('seq')));
  }
  const squad = await all(() => sb.from('competition_players').select('team_id,player_id,players(id,player_code,full_name,is_guest)').eq('competition_id', cid).order('created_at'));
  const pmap = {};
  for (const r of squad) if (r.players) pmap[S(r.players.id)] = r.players;
  const missing = [...new Set(balls.flatMap((b) => [b.striker_id, b.non_striker_id, b.bowler_id, b.out_player_id, b.fielder_id]).filter(Boolean).map(S))].filter((id) => !pmap[id]);
  for (let i = 0; i < missing.length; i += 80) {
    const { data } = await sb.from('players').select('id,player_code,full_name,is_guest').in('id', missing.slice(i, i + 80));
    for (const p of data || []) pmap[S(p.id)] = p;
  }
  // roles come from the auction block (skill)
  const roles = { byPlayer: {}, byName: {} };
  const { data: au } = await sb.from('gz_auctions').select('id').eq('competition_id', cid).maybeSingle();
  if (au) {
    const { data: lots } = await sb.from('gz_auction_lots').select('player_id,foreign_name,skill').eq('auction_id', au.id);
    for (const l of lots || []) {
      if (l.player_id) roles.byPlayer[S(l.player_id)] = roleOf(l.skill);
      if (l.foreign_name) roles.byName[String(l.foreign_name).trim().toLowerCase()] = roleOf(l.skill);
    }
  }
  const roleFor = (p) => (p ? roles.byPlayer[S(p.id)] || roles.byName[String(p.full_name).trim().toLowerCase()] || 'Player' : 'Player');

  const tname = Object.fromEntries(teams.map((t) => [S(t.id), t]));
  const bm = {};
  for (const b of balls) (bm[S(b.match_id)] ||= []).push(b);
  const sums = {};
  for (const m of matches) sums[S(m.id)] = summarize(m, bm[S(m.id)] || []);
  return { comp, tour, teams, tname, matches, balls, bm, sums, squad, pmap, roleFor };
}

// One match -> small summary: both innings, result text.
export function summarize(m, balls) {
  const st = matchState(m, balls);
  const mk = (i) => (i && i.batting_team_id != null ? { team: S(i.batting_team_id), runs: i.runs, wickets: i.wickets, legal: i.legal, overs: i.overs, allOut: i.reason === 'all out' } : null);
  return { st, i1: mk(st.innings1), i2: mk(st.innings2), result: m.status === 'completed' ? st.result : null, has: balls.length > 0 };
}

export const scoreText = (i) => (i ? `${i.runs}/${i.wickets} (${i.overs})` : '—');

export function resultText(m, sum, tname) {
  if (m.status === 'scheduled') return 'Upcoming';
  if (m.status !== 'completed') return 'Live';
  const r = sum.result;
  if (!r) return 'Match completed';
  if (r.by === 'tie') return 'Match tied';
  const w = tname[S(r.winner)]?.name || 'Winner';
  return `${w} won by ${r.margin} ${r.by === 'runs' ? (r.margin === 1 ? 'run' : 'runs') : (r.margin === 1 ? 'wicket' : 'wickets')}`;
}

export const matchTitle = (m) => (m.group_name ? `${m.group_name}${m.round_label && m.round_label !== 'Match' ? ' · ' + m.round_label : ''}` : m.round_label || 'Match');

// ---------- points table ----------
export function pointsTable(T) {
  const { tour, teams, matches, sums, tname } = T;
  const groups = (tour?.groups && tour.groups.length ? tour.groups : ['GROUP A']);
  const tg = tour?.team_groups || {};
  const adj = tour?.adjust || {};
  const row = {};
  for (const t of teams) {
    const a = adj[S(t.id)] || {};
    row[S(t.id)] = { id: S(t.id), name: t.name, logo: t.logo_url, group: groups.includes(tg[S(t.id)]) ? tg[S(t.id)] : groups[0], P: 0, W: 0, L: 0, T: 0, pts: 0, rf: 0, bf: 0, ra: 0, bb: 0, a, rows: [], qualified: !!(tour?.qualified || {})[S(t.id)] };
  }
  for (const m of matches) {
    if (m.status !== 'completed' || !m.group_name) continue;
    const s = sums[S(m.id)];
    if (!s?.i1 || !s?.i2 || !row[s.i1.team] || !row[s.i2.team]) continue;
    const full = (i) => (i.allOut ? (m.cr_overs || 0) * 6 : i.legal);
    for (const [me, op] of [[s.i1, s.i2], [s.i2, s.i1]]) {
      const r = row[me.team];
      r.P += 1; r.rf += me.runs; r.bf += full(me); r.ra += op.runs; r.bb += full(op);
      const won = s.result?.winner != null && S(s.result.winner) === me.team;
      const tie = !s.result || s.result.by === 'tie';
      if (tie) { r.T += 1; r.pts += TIE_PTS; } else if (won) { r.W += 1; r.pts += WIN_PTS; } else r.L += 1;
      r.rows.push({ id: m.id, vs: tname[op.team]?.name || '?', res: tie ? 'T' : won ? 'W' : 'L', rs: me.runs, rc: op.runs, bf: full(me), bb: full(op), pts: tie ? TIE_PTS : won ? WIN_PTS : 0 });
    }
  }
  for (const r of Object.values(row)) {
    const a = r.a;
    r.pts += Number(a.pts || 0); r.rf += Number(a.rf || 0); r.bf += Number(a.bf || 0); r.ra += Number(a.ra || 0); r.bb += Number(a.bb || 0);
    r.nrr = (r.bf ? r.rf / (r.bf / 6) : 0) - (r.bb ? r.ra / (r.bb / 6) : 0);
  }
  return groups.map((g) => ({ name: g, rows: Object.values(row).filter((r) => r.group === g).sort((x, y) => y.pts - x.pts || y.nrr - x.nrr || x.name.localeCompare(y.name)) }));
}

// ---------- player statistics + MVP ----------
export function playerStats(T, onlyTeam = null) {
  const { matches, bm, pmap } = T;
  const P = {};
  const get = (id, team) => (P[id] ||= { id, team: team || null, mats: new Set(), runs: 0, balls: 0, fours: 0, sixes: 0, inns: 0, outs: 0, hs: 0, hsNo: false, w: 0, legal: 0, conc: 0, maid: 0, dots: 0, ct: 0, st: 0, ro: 0, f50: null, f100: null, bb: null, m6: 0, m4: 0, mvp: 0 });
  const partner = [];
  for (const m of matches) {
    const balls = bm[S(m.id)] || [];
    if (!balls.length) continue;
    const mp = {}; // per-match mvp parts
    const mv = (id) => (mp[id] ||= { runs: 0, balls: 0, batted: false, w: 0, legal: 0, conc: 0, f: 0 });
    for (const inn of [1, 2]) {
      const ib = balls.filter((b) => b.innings === inn);
      if (!ib.length) continue;
      const rp = replayInnings(m, ib, inn === 2 ? matchState(m, balls).target : null);
      const batTeam = S(ib[0].batting_team_id);
      const bowlTeam = batTeam === S(m.team_a_id) ? S(m.team_b_id) : S(m.team_a_id);
      for (const b of Object.values(rp.batters)) {
        if (!b.balls && !b.out && !b.runs) continue;
        const p = get(S(b.player_id), batTeam); p.team = p.team || batTeam; p.mats.add(S(m.id));
        p.runs += b.runs; p.balls += b.balls; p.fours += b.fours; p.sixes += b.sixes; p.inns += 1; if (b.out) p.outs += 1;
        if (b.runs > p.hs || (b.runs === p.hs && !b.out)) { p.hs = b.runs; p.hsNo = !b.out; }
        p.m6 = Math.max(p.m6, b.sixes); p.m4 = Math.max(p.m4, b.fours);
        const x = mv(S(b.player_id)); x.runs += b.runs; x.balls += b.balls; x.batted = true;
      }
      for (const b of Object.values(rp.bowlers)) {
        const p = get(S(b.player_id), bowlTeam); p.team = p.team || bowlTeam; p.mats.add(S(m.id));
        p.w += b.wickets; p.legal += b.legal; p.conc += b.runs; p.maid += b.maidens; p.dots += b.dots;
        if (!p.bb || b.wickets > p.bb.w || (b.wickets === p.bb.w && b.runs < p.bb.r)) p.bb = { w: b.wickets, r: b.runs };
        const x = mv(S(b.player_id)); x.w += b.wickets; x.legal += b.legal; x.conc += b.runs;
      }
      // fielding, fastest 50/100, partnerships
      const run = {}; let pr = 0, pb = 0, pair = null;
      for (const b of ib) {
        if (b.is_wicket && b.fielder_id) {
          const f = S(b.fielder_id); const p = get(f, bowlTeam); p.mats.add(S(m.id));
          if (b.wicket_kind === 'caught') { p.ct += 1; mv(f).f += 1; }
          else if (b.wicket_kind === 'stumped') { p.st += 1; mv(f).f += 1; }
          else if (b.wicket_kind === 'run out') { p.ro += 1; mv(f).f += 1; }
        }
        const sid = S(b.striker_id);
        const r = (run[sid] ||= { r: 0, b: 0, d50: false, d100: false });
        if (b.extra_type !== 'wide') r.b += 1;
        r.r += b.runs_bat || 0;
        const p = get(sid, batTeam);
        if (r.r >= 50 && !r.d50) { r.d50 = true; if (p.f50 == null || r.b < p.f50) p.f50 = r.b; }
        if (r.r >= 100 && !r.d100) { r.d100 = true; if (p.f100 == null || r.b < p.f100) p.f100 = r.b; }
        const key = [S(b.striker_id), S(b.non_striker_id)].sort().join('|');
        if (key !== pair) { pair = key; pr = 0; pb = 0; }
        pr += (b.runs_bat || 0) + (b.extra_runs || 0) + (b.extra_type === 'wide' && m.cr_wide_run ? 1 : 0) + (b.extra_type === 'noball' && m.cr_noball_run ? 1 : 0);
        if (b.extra_type !== 'wide' && b.extra_type !== 'noball') pb += 1;
        partner.push({ key, runs: pr, balls: pb, a: S(b.striker_id), b: S(b.non_striker_id), m: S(m.id) });
        if (b.is_wicket) { pair = null; pr = 0; pb = 0; }
      }
    }
    // MVP points (CricHeroes style rules)
    for (const [id, x] of Object.entries(mp)) {
      let pts = 0;
      if (x.batted) {
        pts += Math.floor(x.runs / 10);
        if (x.runs >= 50) pts += 1;
        if (x.runs >= 100) pts += 1;
        if (x.runs >= 10 && x.balls && (x.runs * 100) / x.balls >= 130) pts += 1;
      }
      pts += x.w * 2;
      if (x.w >= 3) pts += 1;
      if (x.w >= 5) pts += 1;
      if (x.legal >= 6 && x.conc / (x.legal / 6) <= 5) pts += 1;
      pts += x.f;
      get(id).mvp += pts;
    }
  }
  // Replacement wale "(Sub)" leaderboard aur awards me nahi ginte
  let list = Object.values(P).filter((p) => !/ \(Sub\)$/.test(String(pmap[String(p.id)]?.full_name || '')));
  if (onlyTeam) list = list.filter((p) => p.team === S(onlyTeam));
  const best = new Map();
  for (const p of partner) { const k = p.key + p.m; const o = best.get(k); if (!o || p.runs > o.runs) best.set(k, p); }
  let parts = [...best.values()].filter((p) => p.runs > 0);
  if (onlyTeam) parts = parts.filter((p) => P[p.a]?.team === S(onlyTeam));
  return { list, partnerships: parts.sort((a, b) => b.runs - a.runs) };
}

const sr = (p) => (p.balls ? (p.runs * 100) / p.balls : 0);
const eco = (p) => (p.legal ? p.conc / (p.legal / 6) : 99);
export function leaderboards(ps) {
  const L = ps.list;
  const top = (arr, key, fmt, n = 20, asc = false) => arr.filter((p) => key(p) != null && Number.isFinite(key(p))).sort((a, b) => (asc ? key(a) - key(b) : key(b) - key(a))).slice(0, n).map((p) => ({ id: p.id, val: fmt(p), sub: '' }));
  const pos = (arr, key) => arr.filter((p) => key(p) > 0);
  const bbText = (p) => `${p.bb.w}/${p.bb.r}`;
  return [
    { k: 'runs', t: 'Most Runs', rows: top(pos(L, (p) => p.runs), (p) => p.runs, (p) => `${p.runs}`) },
    { k: 'wkts', t: 'Most Wickets', rows: top(pos(L, (p) => p.w), (p) => p.w, (p) => `${p.w}`) },
    { k: 'hs', t: 'Highest Score', rows: top(pos(L, (p) => p.hs), (p) => p.hs, (p) => `${p.hs}${p.hsNo ? '*' : ''}`) },
    { k: 'bb', t: 'Best Bowling', rows: L.filter((p) => p.bb && p.bb.w > 0).sort((a, b) => b.bb.w - a.bb.w || a.bb.r - b.bb.r).slice(0, 20).map((p) => ({ id: p.id, val: bbText(p) })) },
    { k: 'six', t: 'Most Sixes', rows: top(pos(L, (p) => p.sixes), (p) => p.sixes, (p) => `${p.sixes}`) },
    { k: 'four', t: 'Most Fours', rows: top(pos(L, (p) => p.fours), (p) => p.fours, (p) => `${p.fours}`) },
    { k: 'st', t: 'Stumpings', rows: top(pos(L, (p) => p.st), (p) => p.st, (p) => `${p.st}`) },
    { k: 'ct', t: 'Catches', rows: top(pos(L, (p) => p.ct), (p) => p.ct, (p) => `${p.ct}`) },
    { k: 'ro', t: 'Run Outs', rows: top(pos(L, (p) => p.ro), (p) => p.ro, (p) => `${p.ro}`) },
    { k: 'f50', t: 'Fastest 50', rows: top(L.filter((p) => p.f50 != null), (p) => p.f50, (p) => `${p.f50} balls`, 20, true) },
    { k: 'f100', t: 'Fastest 100', rows: top(L.filter((p) => p.f100 != null), (p) => p.f100, (p) => `${p.f100} balls`, 20, true) },
    { k: 'part', t: 'Best Partnership', parts: ps.partnerships.slice(0, 20) },
    { k: 'bf', t: 'Most Balls Faced', rows: top(pos(L, (p) => p.balls), (p) => p.balls, (p) => `${p.balls}`) },
    { k: 'm6', t: 'Innings 6s', rows: top(pos(L, (p) => p.m6), (p) => p.m6, (p) => `${p.m6}`) },
    { k: 'm4', t: 'Innings 4s', rows: top(pos(L, (p) => p.m4), (p) => p.m4, (p) => `${p.m4}`) },
    { k: 'avg', t: 'Bat Average', rows: top(pos(L, (p) => p.runs), (p) => (p.outs ? p.runs / p.outs : p.runs), (p) => (p.outs ? (p.runs / p.outs).toFixed(2) : `${p.runs}*`)) },
    { k: 'sr', t: 'Bat Strike Rate', rows: top(L.filter((p) => p.balls >= 20), sr, (p) => sr(p).toFixed(1)) },
    { k: 'eco', t: 'Best Economy', rows: top(L.filter((p) => p.legal >= 12), eco, (p) => eco(p).toFixed(2), 20, true) },
    { k: 'maid', t: 'Most Maidens', rows: top(pos(L, (p) => p.maid), (p) => p.maid, (p) => `${p.maid}`) },
    { k: 'dots', t: 'Bowl Dots', rows: top(pos(L, (p) => p.dots), (p) => p.dots, (p) => `${p.dots}`) },
    { k: 'mvp', t: 'MVP', rows: top(pos(L, (p) => p.mvp), (p) => p.mvp, (p) => `${p.mvp} pts`) },
  ];
}

// ---------- shared UI bits ----------
export const TCSS = `
.tn{max-width:820px;margin:0 auto;padding:0 1rem 5rem}
.tn-banner{margin:0 -1rem 1rem;height:210px;background-size:cover;background-position:center;border-radius:0 0 26px 26px;box-shadow:0 18px 40px -20px #000,0 0 40px -12px var(--a);position:relative}
.tn-banner:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,transparent 40%,#07040f 100%)}
.tn-tabs{display:flex;gap:.4rem;overflow-x:auto;margin:.8rem 0 1rem;scrollbar-width:none;position:sticky;top:0;z-index:5;padding:.4rem 0;background:linear-gradient(#07040f 70%,transparent)}
.tn-tabs a{flex:none;text-decoration:none;font-weight:900;font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;padding:.55rem 1rem;border-radius:999px;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15)}
.tn-tabs a.on{background:linear-gradient(180deg,var(--b),var(--a));color:#07040f;border-color:transparent;box-shadow:0 4px 0 var(--bd)}
.tn-tabs a.off{opacity:.4;pointer-events:none}
.tn-h{font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:1.35rem;margin:1.2rem 0 .5rem;color:#fff;text-shadow:0 3px 0 #000,0 0 16px color-mix(in srgb,var(--a) 60%,transparent);letter-spacing:.04em}
.tn-trio{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem}
.tn-pill{padding:.8rem .5rem;border-radius:16px;text-align:center;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 22%,#0c0818),#0a0613);border:1px solid color-mix(in srgb,var(--a) 50%,transparent)}
.tn-pill small{display:block;opacity:.7;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}
.tn-pill b{display:block;margin-top:.25rem;font-size:.95rem}
.tn-row{display:flex;align-items:center;gap:.7rem;padding:.55rem .2rem;border-top:1px solid rgba(255,255,255,.08)}
.tn-row:first-child{border-top:0}
.tn-row .no{width:1.4rem;opacity:.5;font-weight:900}
.tn-row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tn-row .v{font-weight:900;color:var(--b);font-size:1.05rem}
.tn-two{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.tn-m{display:block;text-decoration:none!important;color:#fff!important;padding:.9rem;border-radius:18px;margin:.6rem 0;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.12)}
.tn-m .t{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--b);font-weight:800}
.tn-m .l{display:flex;justify-content:space-between;gap:.5rem;margin-top:.3rem;font-weight:800}
.tn-m .r{margin-top:.4rem;font-size:.85rem;opacity:.85}
.tn-m .live{color:#ff2d55}
.tn-team{display:flex;align-items:center;gap:.8rem;text-decoration:none!important;color:#fff!important;padding:.8rem;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 20%,#0c0818),#0a0613);border:1px solid color-mix(in srgb,var(--a) 45%,transparent)}
.tn-logo{width:54px;height:54px;border-radius:50%;object-fit:cover;background:#1b1230;display:flex;align-items:center;justify-content:center;font-weight:900;border:2px solid var(--a);flex:none}
.tn-tbl{width:100%;border-collapse:collapse;font-size:.88rem}
.tn-tbl th{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;opacity:.65;text-align:right;padding:.4rem .3rem;font-weight:800}
.tn-tbl td{text-align:right;padding:.55rem .3rem;border-top:1px solid rgba(255,255,255,.08)}
.tn-tbl th:first-child,.tn-tbl td:first-child{text-align:left}
.tn-tbl .pts{font-weight:900;color:var(--b)}
.tn-q{display:inline-block;font-size:.62rem;padding:.1rem .4rem;border-radius:6px;background:#22e58b;color:#04210f;font-weight:900;margin-left:.3rem}
.tn-chip{display:inline-flex;width:28px;height:28px;border-radius:50%;align-items:center;justify-content:center;font-weight:900;font-size:.8rem;margin-right:.3rem}
.tn-chip.W{background:#22e58b;color:#04210f}.tn-chip.L{background:#ff2d55;color:#fff}.tn-chip.T{background:#ffd60a;color:#241c00}
.tn-bar{height:10px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin:.25rem 0 .7rem}
.tn-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--a),var(--b))}
.tn details{border-top:1px solid rgba(255,255,255,.08);padding:.3rem 0}
.tn summary{cursor:pointer;font-weight:800;font-size:.82rem;color:var(--b);padding:.3rem 0}
.tn-tag{font-size:.62rem;padding:.1rem .4rem;border-radius:6px;background:rgba(255,255,255,.14);margin-left:.4rem;font-weight:800;letter-spacing:.06em}
`;

export const initials = (n) => String(n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export function PName({ p }) {
  if (!p) return <span>Player</span>;
  if (p.is_guest) return <span>{p.full_name}<span className="tn-tag">GUEST</span></span>;
  return <Link href={`/players/${p.player_code}`} style={{ color: '#fff', fontWeight: 800 }}>{p.full_name}</Link>;
}

export function MatchCard({ m, T }) {
  const s = T.sums[S(m.id)];
  const a = T.tname[S(m.team_a_id)], b = T.tname[S(m.team_b_id)];
  const sc = (tid) => (s.i1 && s.i1.team === S(tid) ? scoreText(s.i1) : s.i2 && s.i2.team === S(tid) ? scoreText(s.i2) : '—');
  const when = m.scheduled_at ? new Date(m.scheduled_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '';
  return (
    <Link href={`/matches/${m.id}`} className="tn-m">
      <div className="t">{matchTitle(m)}{when ? ` · ${when}` : ''}</div>
      <div className="l"><span>{a?.name}</span><span>{sc(m.team_a_id)}</span></div>
      <div className="l"><span>{b?.name}</span><span>{sc(m.team_b_id)}</span></div>
      <div className={`r ${m.status === 'live' ? 'live' : ''}`}>{m.status === 'live' ? '● LIVE · ' : ''}{resultText(m, s, T.tname)}</div>
    </Link>
  );
}

export function Board({ c, T, n = 5, full = false }) {
  const rows = c.rows || [];
  const show = full ? rows : rows.slice(0, n);
  const parts = c.parts || [];
  return (
    <div className="ax-card">
      <h3>{c.t}</h3>
      {c.parts ? (
        parts.length === 0 ? <p className="muted">Abhi data nahi.</p> : (full ? parts : parts.slice(0, n)).map((p, i) => (
          <div className="tn-row" key={i}><span className="no">{i + 1}</span><span className="nm"><PName p={T.pmap[p.a]} /> &amp; <PName p={T.pmap[p.b]} /></span><span className="v">{p.runs}<small style={{ opacity: .6 }}> ({p.balls})</small></span></div>
        ))
      ) : rows.length === 0 ? <p className="muted">Abhi data nahi.</p> : (
        <>
          {show.map((r, i) => (<div className="tn-row" key={r.id}><span className="no">{i + 1}</span><span className="nm"><PName p={T.pmap[r.id]} /></span><span className="v">{r.val}</span></div>))}
          {!full && rows.length > n && (
            <details><summary>Sab dekho ({rows.length})</summary>
              {rows.slice(n).map((r, i) => (<div className="tn-row" key={r.id}><span className="no">{i + n + 1}</span><span className="nm"><PName p={T.pmap[r.id]} /></span><span className="v">{r.val}</span></div>))}
            </details>
          )}
        </>
      )}
    </div>
  );
}

export const T_ERR = { 1: 'Admin login chahiye.', 2: 'Tournament nahi mila.', 3: 'Dono teams chuno (alag alag).', 4: 'Match save nahi hua, dobara try karo.', 5: 'Overs 1 se 50 ke beech hone chahiye.', 6: 'Players per side 2 se 15 ke beech hone chahiye.', 7: 'Toss jeetne wali team aur Bat/Bowl chuno.', 8: 'Ek team me is match ke liye zyada players chune gaye.', 9: 'Ek player dono teams me nahi ho sakta.', 10: 'Match pehle se shuru ho chuka hai.', 11: 'Photo 3.5 MB se chhoti honi chahiye.', 12: 'Photo upload nahi hui.', 13: 'Save nahi hua, dobara try karo.', 14: 'Dono teams chuno (is competition ki).', 15: 'Sirf shuru na hue (scheduled) match delete ho sakta hai.', 16: 'Impact player ka naam likho ya list se chuno.' };
