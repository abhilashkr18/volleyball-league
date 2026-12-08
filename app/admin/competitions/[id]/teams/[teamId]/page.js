import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { cAddGuest, cRemoveFromTeam } from '../../../../competition-actions';
import TeamPlayerGrid from '@/components/TeamPlayerGrid';
import CompSteps from '@/components/CompSteps';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Tap at least one player first.',
  2: 'This team does not belong to this competition.',
  3: 'Those players are already in a team of this competition.',
  4: 'Could not save. Please try again.',
  5: 'Type the guest player’s name.',
};

const face = { width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontWeight: 700 };
const tag = { fontSize: '.7rem', fontWeight: 800, padding: '.1rem .45rem', borderRadius: 6, background: 'var(--or)', color: '#000', marginLeft: '.35rem' };

export default async function TeamSquad({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sport_id').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: team } = await sb.from('teams').select('id,name,team_code,logo_url,captain_player_id').eq('id', params.teamId).eq('competition_id', comp.id).maybeSingle();
  if (!team) notFound();
  const [{ data: regs }, { data: teams }, { data: pool }] = await Promise.all([
    sb.from('competition_players').select('id,team_id,player_id,players(id,player_code,full_name,photo_url,is_guest)').eq('competition_id', comp.id).order('created_at'),
    sb.from('teams').select('id,name').eq('competition_id', comp.id),
    sb.from('players').select('id,player_code,full_name,photo_url,player_sports!inner(sport_id)').eq('player_sports.sport_id', comp.sport_id).eq('status', 'active').eq('is_guest', false).order('full_name'),
  ]);
  const teamName = Object.fromEntries((teams || []).map((t) => [String(t.id), t.name]));
  const where = Object.fromEntries((regs || []).map((r) => [String(r.player_id), r.team_id ? teamName[String(r.team_id)] || 'a team' : 'no team']));
  const squad = (regs || []).filter((r) => r.team_id === team.id && r.players);
  const grid = (pool || []).map((p) => ({ id: String(p.id), player_code: p.player_code, full_name: p.full_name, photo_url: p.photo_url, takenBy: where[String(p.id)] || null }));
  const msg = searchParams.added ? `${searchParams.added} player(s) added to ${team.name}.` : searchParams.guest ? 'Guest player added.' : searchParams.removed ? 'Player removed.' : null;

  return (
    <main className="wrap" style={{ maxWidth: 960 }}>
      <p><Link href={`/admin/competitions/${comp.id}/teams`}>← All teams</Link></p>
      <CompSteps cid={comp.id} step={2} />
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
        {team.logo_url
          ? <img src={team.logo_url} alt="" style={{ width: 80, height: 80, borderRadius: 18, objectFit: 'cover', border: '2px solid var(--or)' }} />
          : <span style={{ width: 80, height: 80, borderRadius: 18, display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontSize: '2rem', fontWeight: 800, border: '2px solid var(--or)' }}>{team.name[0]}</span>}
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, overflowWrap: 'anywhere' }}>{team.name}</h1>
          <span className="code">{team.team_code}</span> <span className="muted">· {squad.length} players</span>
        </div>
      </div>
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {msg && <div className="warn">{msg}</div>}

      <section className="panel">
        <h3>Squad</h3>
        {squad.length === 0 && <p className="muted">No players yet. Add them below.</p>}
        {squad.map((r) => (
          <div key={r.id} style={{ display: 'flex', gap: '.7rem', alignItems: 'center', borderTop: '1px solid var(--line)', padding: '.55rem 0' }}>
            {r.players.photo_url ? <img src={r.players.photo_url} alt="" style={face} /> : <span style={face}>{r.players.full_name[0]}</span>}
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ overflowWrap: 'anywhere' }}>{r.players.full_name}</b>
              {r.players.is_guest && <span style={tag}>Guest</span>}
              {String(team.captain_player_id) === String(r.players.id) && <span className="muted"> (C)</span>}
              {!r.players.is_guest && <><br /><span className="code" style={{ fontSize: '.9rem' }}>{r.players.player_code}</span></>}
            </div>
            <details>
              <summary className="muted">Remove</summary>
              <form action={cRemoveFromTeam} style={{ marginTop: '.4rem' }}>
                <input type="hidden" name="competition_id" value={comp.id} />
                <input type="hidden" name="team_id" value={team.id} />
                <input type="hidden" name="id" value={r.id} />
                <button className="btn-line" style={{ padding: '.3rem .8rem' }}>Yes, remove</button>
              </form>
            </details>
          </div>
        ))}
      </section>

      <details className="panel" open={squad.length === 0}>
        <summary style={{ fontSize: '1.2rem', fontWeight: 800, cursor: 'pointer' }}>➕ Add players</summary>
        <p className="muted">Tap the players to select them, then press Save. Greyed-out players are already in a team.</p>
        <TeamPlayerGrid competitionId={comp.id} teamId={String(team.id)} players={grid} />
      </details>

      <details className="panel">
        <summary style={{ fontSize: '1.2rem', fontWeight: 800, cursor: 'pointer' }}>➕ Add foreign player (guest)</summary>
        <p className="muted">For a player from outside who has no GZM ID. Only the name is needed. The player shows as “Guest” and gets no GZM ID.</p>
        <form action={cAddGuest} style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
          <input type="hidden" name="competition_id" value={comp.id} />
          <input type="hidden" name="team_id" value={team.id} />
          <input name="name" placeholder="Guest player’s name" aria-label="Guest player name" required style={{ flex: 1 }} />
          <button type="submit">Save</button>
        </form>
      </details>
    </main>
  );
}
