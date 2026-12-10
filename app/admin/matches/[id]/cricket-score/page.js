import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import CricketConsole from '@/components/CricketConsole';
import CricketLive from '@/components/CricketLive';

export const dynamic = 'force-dynamic';

export default async function CricketScore({ params }) {
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches')
    .select('id,status,round_label,scheduled_at,venue,competition_id,team_a_id,team_b_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_xi_a,cr_xi_b,toss_winner_team_id,cr_toss_choice,competitions(id,name),team_a:teams!matches_team_a_id_fkey(id,name,logo_url),team_b:teams!matches_team_b_id_fkey(id,name,logo_url)')
    .eq('id', params.id).maybeSingle();
  if (!m || !m.cr_overs) notFound();
  const { data: balls } = await sb.from('cricket_balls').select('*').eq('match_id', m.id).order('innings').order('seq');
  const ids = [...(m.cr_xi_a || []), ...(m.cr_xi_b || [])];
  const names = {};
  if (ids.length) {
    const { data: ps } = await sb.from('players').select('id,full_name').in('id', ids);
    for (const p of ps || []) names[String(p.id)] = p.full_name;
  }
  const teams = { [String(m.team_a.id)]: m.team_a.name, [String(m.team_b.id)]: m.team_b.name };
  return (
    <main className="wrap" style={{ maxWidth: 820 }}>
      <p>
        <Link href={`/admin/competitions/${m.competition_id}/matches`}>← Matches</Link>
        {' · '}
        <Link href={`/admin/matches/${m.id}/cricket-setup`}>Set up</Link>
        {' · '}
        <Link href={`/matches/${m.id}`}>Public page</Link>
      </p>
      <CricketLive match={m} initialBalls={balls || []} names={names} teamA={m.team_a} teamB={m.team_b}>
        <CricketConsole match={m} balls={balls || []} names={names} teams={teams} compact />
      </CricketLive>
    </main>
  );
}
