import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { cAddTeam, cDeleteTeam, cSetCaptain } from '../../../competition-actions';
import TeamLogoUpload from '@/components/TeamLogoUpload';
import CompSteps, { NextStep } from '@/components/CompSteps';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Enter the team name.',
  2: 'Could not add the team. The name may already exist in this competition.',
  3: 'Could not save. Please try again.',
  4: 'Choose a logo first.',
  5: 'Logo must be 3.5 MB or smaller.',
  6: 'Logo upload failed. Try a smaller image.',
  7: 'The captain must be a registered player of this team.',
};
const OK = { details: 'Details saved. Now add the teams.', added: 'Team added.', deleted: 'Team deleted.', logo: 'Logo updated.', captain: 'Captain saved.' };

const card = { background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 16, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '.7rem' };
const logo = { width: 64, height: 64, borderRadius: 14, objectFit: 'cover', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontSize: '1.6rem', fontWeight: 700, border: '2px solid var(--or)' };
const fold = { borderTop: '1px solid var(--line)', paddingTop: '.6rem' };

export default async function CompetitionTeams({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const [{ data: teams }, { data: regs }] = await Promise.all([
    sb.from('teams').select('id,name,team_code,logo_url,captain_player_id').eq('competition_id', comp.id).order('created_at'),
    sb.from('competition_players').select('id,team_id,jersey_number,players(id,full_name)').eq('competition_id', comp.id).order('created_at'),
  ]);
  const squad = (tid) => (regs || []).filter((r) => r.team_id === tid && r.players);

  return (
    <main className="wrap" style={{ maxWidth: 960 }}>
      <p><Link href="/admin/competitions">← Competitions</Link></p>
      <h1>{comp.name}</h1>
      <CompSteps cid={comp.id} step={2} />
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">{OK[searchParams.ok] || 'Saved.'}</div>}

      <form action={cAddTeam} className="panel" style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
        <input type="hidden" name="competition_id" value={comp.id} />
        <input name="name" placeholder="New team name" aria-label="Team name" required style={{ flex: 1 }} />
        <button type="submit">Add team</button>
      </form>

      {(teams || []).length === 0 && <p className="muted">No teams yet. Add the first one above.</p>}

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {(teams || []).map((t) => {
          const list = squad(t.id);
          const cap = list.find((r) => String(r.players.id) === String(t.captain_player_id));
          return (
            <section key={t.id} style={card}>
              <div style={{ display: 'flex', gap: '.8rem', alignItems: 'center' }}>
                {t.logo_url ? <img src={t.logo_url} alt="" style={logo} /> : <span style={logo}>{t.name[0]}</span>}
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ margin: 0, fontSize: '1.4rem', overflowWrap: 'anywhere' }}>{t.name}</h2>
                  <span className="code">{t.team_code}</span>
                </div>
              </div>
              <p className="muted" style={{ margin: 0 }}>{list.length} players · Captain: {cap ? cap.players.full_name : 'not set'}</p>
              <Link className="btn" href={`/admin/competitions/${comp.id}/teams/${t.id}`} style={{ textAlign: 'center' }}>Open team · Add players →</Link>

              <details style={fold}>
                <summary>Captain</summary>
                <form action={cSetCaptain} style={{ display: 'flex', gap: '.5rem', alignItems: 'center', marginTop: '.5rem' }}>
                  <input type="hidden" name="competition_id" value={comp.id} />
                  <input type="hidden" name="team_id" value={t.id} />
                  <select name="captain" defaultValue={t.captain_player_id || ''} aria-label="Captain" style={{ flex: 1 }}>
                    <option value="">No captain</option>
                    {list.map((r) => <option key={r.id} value={r.players.id}>{r.players.full_name}{r.jersey_number !== null ? ` (#${r.jersey_number})` : ''}</option>)}
                  </select>
                  <button type="submit" className="btn-line" style={{ padding: '.4rem 1rem' }}>Save</button>
                </form>
              </details>

              <details style={fold}>
                <summary>Logo</summary>
                <div style={{ marginTop: '.5rem' }}><TeamLogoUpload competitionId={comp.id} teamId={t.id} /></div>
              </details>

              <details style={fold}>
                <summary>Delete team</summary>
                <form action={cDeleteTeam} style={{ marginTop: '.5rem' }}>
                  <input type="hidden" name="competition_id" value={comp.id} />
                  <input type="hidden" name="id" value={t.id} />
                  <p className="muted" style={{ margin: '0 0 .5rem' }}>This deletes the team from the competition. It cannot be undone.</p>
                  <button className="btn-line">Yes, delete {t.name}</button>
                </form>
              </details>
            </section>
          );
        })}
      </div>

      {(teams || []).length >= 2
        ? <NextStep href={`/admin/competitions/${comp.id}/players`} label="Next: Players →" />
        : <NextStep href={`/admin/competitions/${comp.id}/players`} label="Next: Players →" note="Add at least two teams to play a match." />}
    </main>
  );
}
