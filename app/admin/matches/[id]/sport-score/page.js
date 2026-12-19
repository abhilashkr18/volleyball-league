import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { sportKeyOf, SPORT_ON, SPORTS } from '@/lib/sportEngine';
import SportConsole from '@/components/SportConsole';

export const dynamic = 'force-dynamic';

export default async function SportScore({ params }) {
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches')
    .select('id,status,round_label,scheduled_at,venue,competition_id,competitions(id,name,sports(name)),team_a:teams!matches_team_a_id_fkey(id,name,logo_url),team_b:teams!matches_team_b_id_fkey(id,name,logo_url)')
    .eq('id', params.id).maybeSingle();
  if (!m || !m.team_a || !m.team_b) notFound();
  const sport = sportKeyOf(m.competitions?.sports?.name);
  if (!sport || !SPORT_ON.includes(sport)) notFound();
  const { data: events } = await sb.from('sport_events').select('*').eq('match_id', m.id).order('seq');
  const { data: regs } = await sb.from('competition_players')
    .select('team_id,jersey_number,players(id,full_name)')
    .in('team_id', [m.team_a.id, m.team_b.id]).order('jersey_number', { ascending: true, nullsFirst: false });
  const squad = (tid) => (regs || []).filter((r) => r.team_id === tid && r.players).map((r) => ({ id: r.players.id, name: r.players.full_name }));
  const info = SPORTS[sport];
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p>
        <Link href={`/admin/competitions/${m.competition_id}/matches`}>← Matches</Link>
        {' · '}
        <Link href={`/matches/${m.id}`}>Public page</Link>
      </p>
      <h1>{info.icon} {m.team_a.name} vs {m.team_b.name}</h1>
      {!(events || []).some((e) => e.kind === 'cfg') && <div className="err">This match has no scoring setup. Delete it and create it again from the Matches page.</div>}
      <SportConsole matchId={m.id} sport={sport} initialEvents={events || []} teamA={m.team_a} teamB={m.team_b} squads={{ a: squad(m.team_a.id), b: squad(m.team_b.id) }} />
    </main>
  );
}
