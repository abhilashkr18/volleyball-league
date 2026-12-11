import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import TvMatch from '@/components/TvMatch';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Match Centre · Ground Zero Muri', description: 'Full live scorecard, commentary and over-by-over for one match.' };

const T = 'id,name,team_code,logo_url';
const SEL = `id,round_label,scheduled_at,venue,best_of,status,winner_team_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_xi_a,cr_xi_b,toss_winner_team_id,cr_toss_choice,competitions(id,name,sports(name)),team_a:teams!matches_team_a_id_fkey(${T}),team_b:teams!matches_team_b_id_fkey(${T})`;

async function rows(q) { try { const { data } = await q; return data || []; } catch { return []; } }

export default async function TvMatchPage({ params }) {
  const sb = supabaseServer();
  const match = (await rows(sb.from('matches').select(SEL).eq('id', params.id).limit(1)))[0];
  if (!match || !match.team_a || !match.team_b) notFound();
  let balls = []; const names = {}; let sets = [];
  if (match.cr_overs) {
    balls = await rows(sb.from('cricket_balls').select('*').eq('match_id', match.id).order('innings').order('seq'));
    const regs = await rows(sb.from('competition_players').select('team_id,players(id,full_name)').in('team_id', [match.team_a.id, match.team_b.id]));
    regs.forEach((r) => { if (r.players) names[String(r.players.id)] = r.players.full_name; });
    const xi = [...(match.cr_xi_a || []), ...(match.cr_xi_b || [])].map(String).filter((id) => !names[id]);
    if (xi.length) (await rows(sb.from('players').select('id,full_name').in('id', xi))).forEach((p) => { names[String(p.id)] = p.full_name; });
  } else {
    sets = await rows(sb.from('match_sets').select('set_number,points_a,points_b,completed').eq('match_id', match.id).order('set_number'));
  }
  return <TvMatch match={match} initialBalls={balls} names={names} initialSets={sets} />;
}
