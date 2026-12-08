import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { saveCricketSetup } from '../../../cricket-actions';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Match not found.',
  2: 'This match has already started, so the setup is locked.',
  3: 'Too many players picked for one team.',
  4: 'A player cannot play for both teams.',
  5: 'Could not save. Please try again.',
};

export default async function CricketSetup({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches')
    .select('id,status,competition_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_toss_choice,cr_xi_a,cr_xi_b,toss_winner_team_id,team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)')
    .eq('id', params.id).maybeSingle();
  if (!m || !m.cr_overs) notFound();
  const { data: regs } = await sb.from('competition_players')
    .select('team_id,players(id,player_code,full_name)')
    .eq('competition_id', m.competition_id).in('team_id', [m.team_a.id, m.team_b.id]).order('created_at');
  const locked = m.status !== 'scheduled';
  const max = m.cr_players || 11;
  const side = (team, key, xi) => {
    const list = (regs || []).filter((r) => r.team_id === team.id && r.players);
    const chosen = new Set((xi || []).map(String));
    return (
      <section className="panel">
        <h3>{team.name} <span className="muted">({chosen.size}/{max} picked)</span></h3>
        {list.length === 0 && <p className="muted">No players in this team yet. Add them in the competition page or through the auction.</p>}
        {list.map((r) => (
          <p key={r.players.id} style={{ margin: '.35rem 0' }}>
            <label><input type="checkbox" name={key} value={r.players.id} defaultChecked={chosen.has(String(r.players.id))} disabled={locked} /> {r.players.full_name} <span className="muted">{r.players.player_code}</span></label>
          </p>
        ))}
      </section>
    );
  };
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href={`/admin/competitions/${m.competition_id}/matches`}>← Matches</Link></p>
      <h1>{m.team_a.name} vs {m.team_b.name}</h1>
      <p className="muted">{m.cr_overs} overs · {max} a side · Wide run {m.cr_wide_run ? 'On' : 'Off'} · No-ball run {m.cr_noball_run ? 'On' : 'Off'}</p>
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">Setup saved.</div>}
      {locked && <div className="warn">The match has started. The playing XI and toss can no longer be changed.</div>}
      <form action={saveCricketSetup}>
        <input type="hidden" name="match_id" value={m.id} />
        <section className="panel">
          <h3>Toss</h3>
          <div className="row">
            <div><label htmlFor="toss_winner">Won by</label>
              <select id="toss_winner" name="toss_winner" defaultValue={m.toss_winner_team_id ?? ''} disabled={locked}>
                <option value="">Not decided</option>
                <option value={m.team_a.id}>{m.team_a.name}</option>
                <option value={m.team_b.id}>{m.team_b.name}</option>
              </select></div>
            <div><label htmlFor="toss_choice">Chose to</label>
              <select id="toss_choice" name="toss_choice" defaultValue={m.cr_toss_choice ?? ''} disabled={locked}>
                <option value="">Not decided</option>
                <option value="bat">Bat first</option>
                <option value="bowl">Bowl first</option>
              </select></div>
          </div>
        </section>
        {side(m.team_a, 'xi_a', m.cr_xi_a)}
        {side(m.team_b, 'xi_b', m.cr_xi_b)}
        {!locked && <p><button type="submit">Save setup</button></p>}
      </form>
    </main>
  );
}
