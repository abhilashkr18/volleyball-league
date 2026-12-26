import { cookies } from 'next/headers';
import { cricketPoints, volleyPoints, teamScore } from '@/lib/fantasyPoints';

export const COOKIE = 'gz_fan';
// Cricket: pick 8 now (each team plays 8). Change cricket back to 11 and its max to 8 later.
export const NEED = { cricket: 8, volley: 6 };
export const MAXTEAM = { cricket: 5, volley: 4 };
export const sportOf = (m) => (m.cr_overs ? 'cricket' : 'volley');

const MATCH_SEL = 'id,status,scheduled_at,round_label,best_of,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_xi_a,cr_xi_b,winner_team_id,competition_id,team_a:teams!matches_team_a_id_fkey(id,name,logo_url),team_b:teams!matches_team_b_id_fkey(id,name,logo_url)';

export const getToken = () => cookies().get(COOKIE)?.value || null;

export async function getMe(sb) {
  const t = getToken();
  if (!t) return null;
  const { data } = await sb.rpc('gz_fantasy_me', { p_token: t });
  return data || null;
}
export async function myTeams(sb) {
  const t = getToken();
  if (!t) return [];
  const { data } = await sb.rpc('gz_fantasy_my_teams', { p_token: t });
  return data || [];
}
export async function counts(sb) {
  const { data } = await sb.rpc('gz_fantasy_counts');
  return data || {};
}
export async function wallet(sb) {
  const t = getToken();
  if (!t) return [];
  const { data } = await sb.rpc('gz_fantasy_wallet', { p_token: t });
  return data || [];
}
export async function richest(sb) {
  const { data } = await sb.rpc('gz_fantasy_richest');
  return data || { total: 0, top: [] };
}
// Only allow redirects back into the fantasy pages.
export const safeNext = (v) => { const s = String(v || ''); return /^\/fantasy(\/[A-Za-z0-9-]+)?$/.test(s) ? s : '/fantasy'; };
// Nice names for the coin history.
export function coinLabel(reason, ref) {
  const r = String(reason || '');
  if (r === 'signup') return 'Welcome bonus';
  if (r === 'daily') return 'Daily bonus';
  if (r === 'entry') return 'Team entry bonus';
  if (r === 'perf') return 'Your players\' performance (sixes, wickets, catches...)';
  if (r === 'predict') return 'Winner prediction 🔮';
  if (r === 'predict_win') return 'Correct prediction 🎯';
  if (r === 'captain') return 'Captain masterstroke 👑';
  if (r.startsWith('prize #')) return `Match prize, rank ${r.slice(7)}`;
  if (r.startsWith('admin: ')) return `From admin: ${r.slice(7)}`;
  return r;
}

export async function loadMatch(sb, id) {
  const { data } = await sb.from('matches').select(MATCH_SEL).eq('id', id).maybeSingle();
  return data && data.team_a && data.team_b ? data : null;
}

// Players a fantasy team can pick from: the declared XI (cricket), the match roster (volleyball), else all registered players.
export async function loadPool(sb, m) {
  const A = String(m.team_a.id), Bt = String(m.team_b.id);
  let rows = [];
  if (sportOf(m) === 'cricket') {
    const xa = (m.cr_xi_a || []).map(String), xb = (m.cr_xi_b || []).map(String);
    rows = xa.map((pid) => ({ pid, teamId: A })).concat(xb.map((pid) => ({ pid, teamId: Bt })));
  } else {
    const { data } = await sb.from('match_rosters').select('team_id,player_id,jersey_number').eq('match_id', m.id);
    rows = (data || []).map((r) => ({ pid: String(r.player_id), teamId: String(r.team_id), jersey: r.jersey_number }));
  }
  if (!rows.length) {
    const { data } = await sb.from('competition_players').select('team_id,player_id,jersey_number').in('team_id', [A, Bt]);
    rows = (data || []).map((r) => ({ pid: String(r.player_id), teamId: String(r.team_id), jersey: r.jersey_number }));
  }
  if (!rows.length) return [];
  const { data: pl } = await sb.from('players').select('id,full_name,player_code,photo_url').in('id', rows.map((r) => r.pid));
  const byId = Object.fromEntries((pl || []).map((p) => [String(p.id), p]));
  return rows.filter((r) => byId[r.pid]).map((r) => ({
    id: r.pid, teamId: r.teamId, jersey: r.jersey ?? null,
    name: byId[r.pid].full_name, code: byId[r.pid].player_code, photo: byId[r.pid].photo_url || null,
  })).sort((a, b) => a.name.localeCompare(b.name));
}

export async function loadPoints(sb, m, pool) {
  if (m.status === 'scheduled') return {};
  if (sportOf(m) === 'cricket') {
    const { data: balls } = await sb.from('cricket_balls').select('*').eq('match_id', m.id).order('innings').order('seq').limit(5000);
    const xi = [...(m.cr_xi_a || []), ...(m.cr_xi_b || [])].map(String);
    return cricketPoints(m, balls || [], xi);
  }
  const [{ data: rallies }, { data: lu }, { data: ev }] = await Promise.all([
    sb.from('rallies').select('action,scorer_player_id,error_player_id').eq('match_id', m.id).limit(5000),
    sb.from('set_lineups').select('player_id').eq('match_id', m.id),
    sb.from('match_events').select('player_in_id,kind').eq('match_id', m.id).limit(2000),
  ]);
  const played = [...new Set([...(lu || []).map((x) => String(x.player_id)), ...(ev || []).filter((e) => e.player_in_id).map((e) => String(e.player_in_id))])];
  const teamOf = Object.fromEntries((pool || []).map((p) => [p.id, p.teamId]));
  return volleyPoints({ rallies: rallies || [], played, teamOf, winnerTeamId: m.status === 'completed' ? m.winner_team_id : null });
}

// Leaderboard for one match, or (matchId = null) across every match that has started.
export async function buildBoard(sb, matchId = null) {
  const { data } = await sb.rpc('gz_fantasy_board', { p_match: matchId });
  const teams = data || [];
  const ids = [...new Set(teams.map((t) => t.match_id))].slice(-40);
  const perMatch = {};
  await Promise.all(ids.map(async (id) => {
    const m = await loadMatch(sb, id);
    if (!m) return;
    const pool = await loadPool(sb, m);
    const pts = await loadPoints(sb, m, pool);
    perMatch[id] = { m, pool, pts };
  }));
  const entries = teams.filter((t) => perMatch[t.match_id]).map((t) => ({ ...t, score: teamScore(t, perMatch[t.match_id].pts) }));
  const users = {};
  entries.forEach((e) => {
    const u = users[e.name] || (users[e.name] = { name: e.name, avatar: e.avatar, photo: e.photo, total: 0, matches: 0 });
    u.total = Math.round((u.total + e.score.total) * 10) / 10; u.matches++;
  });
  const rows = Object.values(users).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  return { rows, entries, perMatch };
}
