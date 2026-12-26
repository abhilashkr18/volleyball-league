import Link from 'next/link';
import { notFound } from 'next/navigation';
import TeamRename from '@/components/TeamRename';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { T_ERR, TCSS } from '@/lib/tournament';
import { startTournament, syncTournamentGuests, saveTournament, saveTournamentTeams, setMatchKind, deleteTournamentMatch } from '../../tournament-actions';

export const dynamic = 'force-dynamic';
const S = (x) => (x == null ? '' : String(x));
const TITLES = ['Match', 'Series Match', 'Knockout', 'Qualifier', 'Eliminator', 'Quarter Final', 'Semi Final', 'Final'];
const fmt = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : 'Time set nahi');

export default async function AdminTournament({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const id = comp.id;
  const { data: t } = await sb.from('gz_tournaments').select('*').eq('competition_id', S(id)).maybeSingle();
  const { data: au } = await sb.from('gz_auctions').select('status').eq('competition_id', id).maybeSingle();
  const css = <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} />;
  const top = (
    <>
      {css}<div className="ax-bg" />
      <div className="ax-top">
        <Link href={`/admin/auctions/${id}`}>← Auction</Link>
        <Link href={`/admin/competitions/${id}`}>Competition</Link>
        {t && <Link href={`/tournament/${id}`}>Public page</Link>}
      </div>
      {searchParams.error && <div className="err">{T_ERR[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">{searchParams.ok === 'started' ? `Tournament shuru ho gaya! ${searchParams.guests || 0} guest players squad me add hue.` : searchParams.ok === 'sync' ? `${searchParams.guests || 0} guest players add hue.` : searchParams.ok === 'fixture' ? 'Fixture save ho gaya.' : 'Saved.'}</div>}
    </>
  );

  if (!t) {
    return (
      <main className="ax" style={{ '--a': '#22D3EE', '--b': '#7C3AED', '--bd': '#064a57' }}>
        {top}
        <p className="ax-kick">{comp.sports?.name} · TOURNAMENT</p>
        <h1 className="ax-h1">{comp.name}</h1>
        {au && au.status !== 'completed' && <div className="warn">Auction abhi complete nahi hua ({au.status}). Phir bhi tournament shuru kar sakte ho.</div>}
        <form action={startTournament} className="ax-card">
          <h3>🏆 Start Tournament</h3>
          <p>Auction ki teams aur players is tournament ki squad ban jayengi. Matches ab yahin se banenge.</p>
          <input type="hidden" name="competition_id" value={id} />
          <p><button type="submit">🏆 START TOURNAMENT</button></p>
        </form>
      </main>
    );
  }

  const { data: teams } = await sb.from('teams').select('id,name').eq('competition_id', id).order('created_at');
  const { data: matches } = await sb.from('matches')
    .select('id,status,round_label,group_name,scheduled_at,cr_overs,team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)')
    .eq('competition_id', id).order('scheduled_at', { ascending: false, nullsFirst: true });
  const opt = () => (teams || []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>);

  return (
    <main className="ax" style={{ '--a': '#22D3EE', '--b': '#7C3AED', '--bd': '#064a57' }}>
      {top}
      <p className="ax-kick">TOURNAMENT CONTROL</p>
      <h1 className="ax-h1">{comp.name}</h1>
      <div className="ax-grid">
        <Link href={`/admin/tournament/${id}/new`} className="ax-tile" style={{ '--a': '#FF2D95', '--b': '#FFD60A' }}><span className="i">🏏</span><h4>Start Match</h4><p>Group ya knockout chuno, teams chuno, toss karo, scoring shuru.</p><span className="go">NAYA MATCH →</span></Link>
        <Link href={`/tournament/${id}?tab=points`} className="ax-tile" style={{ '--a': '#FFD60A', '--b': '#FF2D55' }}><span className="i">📊</span><h4>Points Table</h4><p>Public points table dekho (NRR auto).</p><span className="go">DEKHO →</span></Link>
      </div>

      <form action={saveTournament} className="ax-card">
        <h3>Home page & result</h3>
        <input type="hidden" name="competition_id" value={id} />
        <label htmlFor="banner">Banner photo (sabse upar dikhegi, 3.5 MB tak)</label>
        <input id="banner" name="banner" type="file" accept="image/*" />
        {t.banner_url && <p><img src={t.banner_url} alt="" style={{ maxWidth: '100%', borderRadius: 14 }} /></p>}
        <div className="row">
          <div><label htmlFor="season">Season (jaise 2026-27)</label><input id="season" name="season" defaultValue={t.season || ''} /></div>
          <div><label htmlFor="groups">Groups (comma se)</label><input id="groups" name="groups" defaultValue={(t.groups || []).join(', ')} placeholder="GROUP A, GROUP B" /></div>
        </div>
        <div className="row">
          <div><label htmlFor="winner">Winner</label><select id="winner" name="winner" defaultValue={S(t.winner_team_id)}><option value="">—</option>{opt()}</select></div>
          <div><label htmlFor="runner">Runner up</label><select id="runner" name="runner" defaultValue={S(t.runner_team_id)}><option value="">—</option>{opt()}</select></div>
        </div>
        <label htmlFor="pot_name">Player of the tournament (naam)</label>
        <input id="pot_name" name="pot_name" defaultValue={t.pot_name || ''} />
        <p><button type="submit">Save</button></p>
      </form>

      <TeamRename cid={String(id)} teams={teams || []} />

      <form action={saveTournamentTeams} className="ax-card">
        <h3>Teams: group, qualify, points edit</h3>
        <p className="muted">Points table me group, “Q” (qualified) aur extra adjust yahin se. Adjust me jo number daaloge wo auto calculation ke upar jud jayega (minus bhi chalega).</p>
        <input type="hidden" name="competition_id" value={id} />
        {(teams || []).map((x) => {
          const a = (t.adjust || {})[S(x.id)] || {};
          return (
            <div key={x.id} style={{ borderTop: '1px solid rgba(255,255,255,.1)', padding: '.6rem 0' }}>
              <input type="hidden" name="team_ids" value={x.id} />
              <div className="row">
                <div><b>{x.name}</b></div>
                <div><select name={`grp_${x.id}`} defaultValue={(t.team_groups || {})[S(x.id)] || (t.groups || [])[0]}>{(t.groups || []).map((g) => <option key={g} value={g}>{g}</option>)}</select></div>
              </div>
              <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}><input type="checkbox" name={`q_${x.id}`} defaultChecked={!!(t.qualified || {})[S(x.id)]} style={{ width: 'auto' }} /> Qualified</label>
              <details><summary>Points / run data edit</summary>
                <div className="row">
                  <div><label>Points +/-</label><input name={`ap_${x.id}`} type="number" defaultValue={a.pts || 0} /></div>
                  <div><label>Runs scored +/-</label><input name={`arf_${x.id}`} type="number" defaultValue={a.rf || 0} /></div>
                </div>
                <div className="row">
                  <div><label>Balls faced +/-</label><input name={`abf_${x.id}`} type="number" defaultValue={a.bf || 0} /></div>
                  <div><label>Runs conceded +/-</label><input name={`ara_${x.id}`} type="number" defaultValue={a.ra || 0} /></div>
                </div>
                <label>Balls bowled +/-</label><input name={`abb_${x.id}`} type="number" defaultValue={a.bb || 0} />
              </details>
            </div>
          );
        })}
        <p><button type="submit">Save teams</button></p>
      </form>

      <div className="ax-card">
        <h3>Matches ({(matches || []).length})</h3>
        {(matches || []).length === 0 && <p className="muted">Abhi koi match nahi. “Start Match” se banao.</p>}
        {(matches || []).map((m) => (
          <div key={m.id} style={{ borderTop: '1px solid rgba(255,255,255,.1)', padding: '.6rem 0', display: 'flex', gap: '.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ flex: 1, minWidth: 180 }}><b>{m.team_a?.name} vs {m.team_b?.name}</b><br /><span className="muted">{m.group_name || m.round_label} · {fmt(m.scheduled_at)} · {m.cr_overs} ov · {m.status}</span></span>
            {m.status === 'scheduled' && <Link className="btn" href={`/admin/tournament/${id}/toss/${m.id}`} style={{ padding: '.4rem 1rem' }}>Start</Link>}
            {m.status === 'live' && <Link className="btn" href={`/admin/matches/${m.id}/cricket-score`} style={{ padding: '.4rem 1rem' }}>Score</Link>}
            {m.status === 'completed' && <Link className="btn ghost" href={`/admin/matches/${m.id}/cricket-score`} style={{ padding: '.4rem 1rem' }}>Open</Link>}
            {m.status !== 'completed' && <Link className="btn ghost" href={`/admin/tournament/${id}/impact/${m.id}`} style={{ padding: '.4rem 1rem' }}>Impact</Link>}
            {m.status !== 'completed' && <Link className="btn ghost" href={`/admin/tournament/${id}/sub/${m.id}`} style={{ padding: '.4rem 1rem' }}>🔁 Sub</Link>}
            <details style={{ flexBasis: '100%' }}><summary>Group / title badlo</summary>
              <form action={setMatchKind} style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <input type="hidden" name="competition_id" value={id} /><input type="hidden" name="match_id" value={m.id} />
                <select name="kind" defaultValue={m.group_name ? `g:${m.group_name}` : `t:${m.round_label || 'Match'}`} style={{ flex: 1, minWidth: 160 }}>
                  <optgroup label="Points Table">{(t.groups || []).map((g) => <option key={g} value={`g:${g}`}>{g}</option>)}</optgroup>
                  <optgroup label="Other Matches">{TITLES.map((x) => <option key={x} value={`t:${x}`}>{x}</option>)}</optgroup>
                </select>
                <button type="submit" className="btn-line">Save</button>
              </form>
              {m.status === 'scheduled' && <form action={deleteTournamentMatch} style={{ marginTop: '.4rem' }}><input type="hidden" name="competition_id" value={id} /><input type="hidden" name="match_id" value={m.id} /><button type="submit" className="btn-line">Match delete karo</button></form>}
            </details>
          </div>
        ))}
      </div>

      <form action={syncTournamentGuests} className="ax-card">
        <h3>Foreign players sync</h3>
        <p className="muted">Auction me bike outside players ko squad me guest bana deta hai (pehle se hue to dobara nahi). Naye teams/players competition page se bhi add kar sakte ho.</p>
        <input type="hidden" name="competition_id" value={id} />
        <button type="submit" className="btn-line">Sync guests</button>
      </form>
    </main>
  );
}
