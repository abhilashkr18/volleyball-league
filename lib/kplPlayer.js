import { computeStats } from '@/lib/kplStats';

// KPL record of one player across all seasons (null when the player never appeared in KPL)
export async function getPlayerKpl(sb, code) {
  const [{ data: matches }, { data: squad }, { data: teams }, { data: seasons }] = await Promise.all([
    sb.from('kpl_matches').select('season,no,team_a,team_b,pom,pom_code,innings').order('season').order('no'),
    sb.from('kpl_squad').select('season,team,player_name,player_code,price_k,is_owner'),
    sb.from('kpl_teams').select('season,name,short,color,result'),
    sb.from('kpl_seasons').select('season,champion'),
  ]);
  const out = [];
  const nums = [...new Set((matches || []).map((m) => m.season))].sort();
  for (const sn of nums) {
    const ms = matches.filter((m) => m.season === sn);
    const teamOf = {};
    (squad || []).filter((s) => s.season === sn).forEach((s) => { teamOf[s.player_name] = s.team; });
    const me = computeStats(ms, teamOf).players.find((p) => p.c === code);
    if (!me) continue;
    const sq = (squad || []).find((s) => s.season === sn && s.player_code === code);
    const tm = (teams || []).find((t) => t.season === sn && t.name === (sq?.team || me.team));
    out.push({ season: sn, me, sq, team: tm, champion: (seasons || []).find((x) => x.season === sn)?.champion === tm?.name });
  }
  return out.length ? out : null;
}
