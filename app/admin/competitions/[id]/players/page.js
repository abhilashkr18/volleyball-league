import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { cRegisterPlayer, cUpdateRegistration, cRemoveRegistration } from '../../../competition-actions';
import PlayerPicker from '@/components/PlayerPicker';
import CompSteps, { NextStep } from '@/components/CompSteps';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Search and choose a player first.',
  2: 'No active player found with that Player ID.',
  3: 'This player has not selected this sport in their profile. Edit the player first.',
  4: 'This player is already registered in this competition.',
  5: 'That jersey number is already taken in this team.',
  6: 'Could not save. Please try again.',
};
const OK = { added: 'Player added.', saved: 'Player saved.', removed: 'Player removed.' };

const chip = (on) => ({ textDecoration: 'none', padding: '.45rem .9rem', borderRadius: 999, border: `2px solid ${on ? 'var(--or)' : 'var(--line)'}`, background: on ? 'var(--or)' : 'var(--panel)', color: on ? '#000' : 'var(--text)', fontWeight: 700, whiteSpace: 'nowrap' });
const face = { width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontWeight: 700 };
const logo = { width: 48, height: 48, borderRadius: 12, objectFit: 'cover', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontWeight: 700, border: '2px solid var(--or)' };

export default async function CompetitionPlayers({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sport_id,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const [{ data: teams }, { data: regs }] = await Promise.all([
    sb.from('teams').select('id,name,team_code,logo_url,captain_player_id').eq('competition_id', comp.id).order('created_at'),
    sb.from('competition_players').select('id,team_id,jersey_number,players(id,player_code,full_name,photo_url)').eq('competition_id', comp.id).order('created_at'),
  ]);
  const all = (regs || []).filter((r) => r.players);
  const sel = (teams || []).find((t) => String(t.id) === String(searchParams.team || '')) || null;
  const groups = [
    ...(teams || []).map((t) => ({ team: t, list: all.filter((r) => r.team_id === t.id) })),
    { team: null, list: all.filter((r) => !r.team_id) },
  ].filter((g) => (sel ? g.team && g.team.id === sel.id : g.team || g.list.length));
  const teamOptions = (teams || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>);

  return (
    <main className="wrap" style={{ maxWidth: 960 }}>
      <p><Link href="/admin/competitions">← Competitions</Link></p>
      <h1>{comp.name}</h1>
      <CompSteps cid={comp.id} step={3} />
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">{OK[searchParams.ok] || 'Saved.'}</div>}

      <div style={{ display: 'flex', gap: '.5rem', overflowX: 'auto', paddingBottom: '.4rem', marginBottom: '1rem' }}>
        <Link href={`/admin/competitions/${comp.id}/players`} style={chip(!sel)}>All ({all.length})</Link>
        {(teams || []).map((t) => (
          <Link key={t.id} href={`/admin/competitions/${comp.id}/players?team=${t.id}`} style={chip(sel?.id === t.id)}>{t.name} ({all.filter((r) => r.team_id === t.id).length})</Link>
        ))}
      </div>

      <form action={cRegisterPlayer} className="panel">
        <h3>{sel ? `Add a player to ${sel.name}` : 'Add a player'}</h3>
        <input type="hidden" name="competition_id" value={comp.id} />
        <label>Player</label>
        <PlayerPicker sportId={comp.sport_id} registered={all.map((r) => r.players.player_code)} />
        <div className="row">
          {sel ? <input type="hidden" name="team_id" value={sel.id} /> : (
            <div><label htmlFor="team_id">Team</label>
              <select id="team_id" name="team_id" defaultValue=""><option value="">No team yet</option>{teamOptions}</select></div>
          )}
          <div><label htmlFor="jersey">Jersey number (optional)</label><input id="jersey" name="jersey" type="number" min="0" max="99" /></div>
        </div>
        <p><button type="submit">Add player</button></p>
        {!sel && (teams || []).length > 0 && <p className="muted" style={{ margin: 0 }}>Tip: tap a team above first, then every player you add goes straight into that team.</p>}
      </form>

      {groups.map((g) => (
        <section key={g.team?.id || 'none'} className="panel">
          <div style={{ display: 'flex', gap: '.8rem', alignItems: 'center', marginBottom: '.6rem' }}>
            {g.team ? (g.team.logo_url ? <img src={g.team.logo_url} alt="" style={logo} /> : <span style={logo}>{g.team.name[0]}</span>) : <span style={logo}>?</span>}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{g.team ? g.team.name : 'Without a team'}</h2>
              <span className="muted">{g.list.length} players</span>
            </div>
          </div>
          {g.list.length === 0 && <p className="muted" style={{ margin: 0 }}>No players yet.</p>}
          {g.list.map((r) => (
            <div key={r.id} style={{ borderTop: '1px solid var(--line)', padding: '.6rem 0' }}>
              <div style={{ display: 'flex', gap: '.7rem', alignItems: 'center' }}>
                {r.players.photo_url ? <img src={r.players.photo_url} alt="" style={face} /> : <span style={face}>{r.players.full_name[0]}</span>}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ overflowWrap: 'anywhere' }}>{r.players.full_name}</b>
                  {g.team && String(g.team.captain_player_id) === String(r.players.id) && <span className="muted"> (C)</span>}
                  <br /><span className="code" style={{ fontSize: '.95rem' }}>{r.players.player_code}</span>
                  {r.jersey_number !== null && <span className="muted"> · #{r.jersey_number}</span>}
                </div>
              </div>
              <details style={{ marginTop: '.4rem' }}>
                <summary className="muted">Edit</summary>
                <form action={cUpdateRegistration} style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '.5rem' }}>
                  <input type="hidden" name="competition_id" value={comp.id} />
                  <input type="hidden" name="id" value={r.id} />
                  <select name="team_id" defaultValue={r.team_id || ''} aria-label="Team" style={{ flex: 1, minWidth: 130 }}><option value="">No team</option>{teamOptions}</select>
                  <input name="jersey" type="number" min="0" max="99" defaultValue={r.jersey_number ?? ''} placeholder="Jersey" aria-label="Jersey number" style={{ width: 90 }} />
                  <button type="submit">Save</button>
                </form>
                <form action={cRemoveRegistration} style={{ marginTop: '.5rem' }}>
                  <input type="hidden" name="competition_id" value={comp.id} />
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn-line">Remove from competition</button>
                </form>
              </details>
            </div>
          ))}
        </section>
      ))}

      <NextStep href={`/admin/competitions/${comp.id}/matches`} label="Next: Create match →" />
    </main>
  );
}
