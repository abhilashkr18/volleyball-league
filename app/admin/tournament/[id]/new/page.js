import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { T_ERR, TCSS } from '@/lib/tournament';
import { createTournamentMatch } from '../../../tournament-actions';

export const dynamic = 'force-dynamic';
const TITLES = ['Match', 'Series Match', 'Knockout', 'Qualifier', 'Eliminator', 'Quarter Final', 'Semi Final', 'Final'];

export default async function NewMatch({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,venue').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const id = comp.id;
  const { data: t } = await sb.from('gz_tournaments').select('groups,season').eq('competition_id', String(id)).maybeSingle();
  if (!t) notFound();
  const kind = searchParams.kind || '';
  const css = <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} />;
  const back = (href, label) => <div className="ax-top"><Link href={href}>{label}</Link></div>;

  // ---- step 1: choose match type ----
  if (!kind) {
    const type = searchParams.type;
    return (
      <main className="ax" style={{ '--a': '#FF2D95', '--b': '#FFD60A', '--bd': '#5a0a35' }}>
        {css}<div className="ax-bg" />
        {back(type ? `/admin/tournament/${id}/new` : `/admin/tournament/${id}`, '← Back')}
        <p className="ax-kick">START MATCH</p>
        <h1 className="ax-h1">Select Match Type</h1>
        {!type && (
          <div className="ax-grid">
            <Link href={`/admin/tournament/${id}/new?type=points`} className="ax-tile" style={{ '--a': '#FFD60A', '--b': '#FF2D55' }}><span className="i">📊</span><h4>Points Table</h4><p>Group match, points table me jayega.</p><span className="go">CHUNO →</span></Link>
            <Link href={`/admin/tournament/${id}/new?type=other`} className="ax-tile" style={{ '--a': '#22D3EE', '--b': '#7C3AED' }}><span className="i">🏆</span><h4>Other Matches</h4><p>Knockout, semi final, final etc.</p><span className="go">CHUNO →</span></Link>
          </div>
        )}
        {type === 'points' && (
          <div className="ax-card"><h3>Groups (Points Table)</h3>
            {(t.groups || ['GROUP A']).map((g) => <p key={g}><Link className="btn" href={`/admin/tournament/${id}/new?kind=${encodeURIComponent('g:' + g)}`}>{g}</Link></p>)}
          </div>
        )}
        {type === 'other' && (
          <div className="ax-card"><h3>Match Titles / Knockouts</h3>
            {TITLES.map((x) => <p key={x}><Link className="btn" href={`/admin/tournament/${id}/new?kind=${encodeURIComponent('t:' + x)}`}>{x}</Link></p>)}
          </div>
        )}
      </main>
    );
  }

  // ---- step 2: fixture form ----
  const label = kind.slice(2);
  const { data: teams } = await sb.from('teams').select('id,name').eq('competition_id', id).order('created_at');
  const opts = (teams || []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>);
  return (
    <main className="ax" style={{ '--a': '#FF2D95', '--b': '#FFD60A', '--bd': '#5a0a35' }}>
      {css}<div className="ax-bg" />
      {back(`/admin/tournament/${id}/new?type=${kind.startsWith('g:') ? 'points' : 'other'}`, '← Back')}
      <p className="ax-kick">{comp.name}</p>
      <h1 className="ax-h1">{label} Match</h1>
      {searchParams.error && <div className="err">{T_ERR[searchParams.error] || 'Something went wrong.'}</div>}
      <form action={createTournamentMatch} className="ax-card">
        <input type="hidden" name="competition_id" value={id} />
        <input type="hidden" name="kind" value={kind} />
        <div className="row">
          <div><label htmlFor="team_a">Team A</label><select id="team_a" name="team_a" required defaultValue=""><option value="" disabled>Select Team A</option>{opts}</select></div>
          <div><label htmlFor="team_b">Team B</label><select id="team_b" name="team_b" required defaultValue=""><option value="" disabled>Select Team B</option>{opts}</select></div>
        </div>
        <label htmlFor="venue">Venue</label><input id="venue" name="venue" defaultValue={comp.venue || ''} placeholder="Muri, Jharkhand" />
        <div className="row">
          <div><label htmlFor="date">Date</label><input id="date" name="date" type="date" /></div>
          <div><label htmlFor="time">Time</label><input id="time" name="time" type="time" /></div>
        </div>
        <div className="row">
          <div><label htmlFor="cr_overs">Overs per innings</label><input id="cr_overs" name="cr_overs" type="number" min="1" max="50" defaultValue="8" required /></div>
          <div><label htmlFor="cr_players">Players per side</label><input id="cr_players" name="cr_players" type="number" min="2" max="15" defaultValue="11" required /></div>
        </div>
        <div className="row">
          <div><label htmlFor="scorer">Scorer (optional)</label><input id="scorer" name="scorer" /></div>
          <div><label htmlFor="season">Club season / year</label><input id="season" name="season" defaultValue={t.season || ''} placeholder="2026-27" /></div>
        </div>
        <p><label><input type="checkbox" name="cr_wide_run" defaultChecked style={{ width: 'auto' }} /> Wide par 1 run</label></p>
        <p><label><input type="checkbox" name="cr_noball_run" defaultChecked style={{ width: 'auto' }} /> No-ball par 1 run</label></p>
        <div className="row">
          <button type="submit" name="go" value="save" className="btn-line">SAVE FIXTURE</button>
          <button type="submit" name="go" value="start">START MATCH</button>
        </div>
      </form>
    </main>
  );
}
