import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { createMatch, deleteMatch } from '../../../actions';
import { createCricketMatch } from '../../../cricket-actions';
import { createSportMatch } from '../../../sport-actions';
import { sportKeyOf, SPORT_ON } from '@/lib/sportEngine';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Choose both teams.',
  2: 'A team cannot play against itself.',
  3: 'Both teams must belong to this competition.',
  4: 'Could not create the match. Please try again.',
  5: 'Overs must be a whole number from 1 to 50.',
  6: 'Players per side must be a whole number from 2 to 15.',
};
const fmt = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : 'Time not set');
const onOff = (v) => (v ? 'On' : 'Off');
const SPORT_LABEL = 'Live scoring';

export default async function AdminMatches({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const isCricket = String(comp.sports?.name || '').toLowerCase().includes('cricket');
  const sk = sportKeyOf(comp.sports?.name);
  const isNew = !isCricket && SPORT_ON.includes(sk);
  const { data: teams } = await sb.from('teams').select('id,name,team_code').eq('competition_id', comp.id).order('created_at');
  const { data: matches } = await sb.from('matches')
    .select('id,round_label,scheduled_at,venue,best_of,status,cr_overs,cr_players,cr_wide_run,cr_noball_run,team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)')
    .eq('competition_id', comp.id).order('scheduled_at', { ascending: true, nullsFirst: false });
  const opts = (teams || []).map((t) => <option key={t.id} value={t.id}>{t.name} ({t.team_code})</option>);
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href={`/admin/competitions/${comp.id}`}>← {comp.name}</Link></p>
      <h1>Matches</h1>
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">Match created.</div>}
      {(teams || []).length < 2 ? (
        <p className="muted">Add at least two teams to this competition before creating matches.</p>
      ) : (
        <form action={isCricket ? createCricketMatch : isNew ? createSportMatch : createMatch} className="panel">
          <h3>Create match</h3>
          <input type="hidden" name="competition_id" value={comp.id} />
          <div className="row">
            <div><label htmlFor="team_a">Team A</label><select id="team_a" name="team_a" required defaultValue=""><option value="" disabled>Choose</option>{opts}</select></div>
            <div><label htmlFor="team_b">Team B</label><select id="team_b" name="team_b" required defaultValue=""><option value="" disabled>Choose</option>{opts}</select></div>
          </div>
          <div className="row">
            <div><label htmlFor="scheduled_at">Date and time</label><input id="scheduled_at" name="scheduled_at" type="datetime-local" /></div>
            {isCricket ? (
              <div><label htmlFor="cr_overs">Overs per innings</label><input id="cr_overs" name="cr_overs" type="number" min="1" max="50" defaultValue="8" required /></div>
            ) : isNew && sk === 'badminton' ? (
              <div><label htmlFor="games">Format</label>
                <select id="games" name="games" defaultValue="3"><option value="1">Single game</option><option value="3">Best of 3 games</option><option value="5">Best of 5 games</option></select></div>
            ) : isNew ? (
              <div><label htmlFor="half_min">Minutes per half</label><input id="half_min" name="half_min" type="number" min="5" max={sk === 'football' ? 45 : 25} defaultValue="20" required /></div>
            ) : (
              <div><label htmlFor="best_of">Format</label>
                <select id="best_of" name="best_of" defaultValue="3"><option value="1">Single set</option><option value="3">Best of 3 sets</option><option value="5">Best of 5 sets</option></select></div>
            )}
          </div>
          {isNew && sk === 'badminton' && (
            <div className="row">
              <div><label htmlFor="server">Serves first</label><select id="server" name="server" defaultValue="a"><option value="a">Team A</option><option value="b">Team B</option></select></div>
              <div />
            </div>
          )}
          {isNew && sk === 'kabaddi' && (
            <div className="row">
              <div><label htmlFor="first">First raid</label><select id="first" name="first" defaultValue="a"><option value="a">Team A</option><option value="b">Team B</option></select></div>
              <div />
            </div>
          )}
          {isNew && sk === 'football' && <p><label><input type="checkbox" name="knockout" /> Knockout match (if it is a draw, go to a penalty shootout)</label></p>}
          {isCricket && (
            <>
              <div className="row">
                <div><label htmlFor="cr_players">Players per side</label><input id="cr_players" name="cr_players" type="number" min="2" max="15" defaultValue="11" required /></div>
                <div />
              </div>
              <p><label><input type="checkbox" name="cr_wide_run" defaultChecked /> Wide gives 1 run</label></p>
              <p><label><input type="checkbox" name="cr_noball_run" defaultChecked /> No-ball gives 1 run</label></p>
              <p className="muted">Turn these off for local matches where wides or no-balls give no run. The ball is bowled again either way.</p>
            </>
          )}
          <div className="row">
            <div><label htmlFor="round_label">Round (optional)</label><input id="round_label" name="round_label" placeholder="e.g. Semi-final" /></div>
            <div><label htmlFor="venue">Venue (optional)</label><input id="venue" name="venue" placeholder="Muri, Jharkhand" /></div>
          </div>
          <p><button type="submit">Create match</button></p>
        </form>
      )}
      <h3>All matches ({(matches || []).length})</h3>
      {(matches || []).length === 0 && <p className="muted">No matches yet.</p>}
      {(matches || []).map((m) => (
        <form action={deleteMatch} className="panel" key={m.id} style={{ display: 'flex', gap: '.8rem', alignItems: 'center' }}>
          <input type="hidden" name="competition_id" value={comp.id} />
          <input type="hidden" name="id" value={m.id} />
          <span style={{ flex: 1 }}><b>{m.team_a?.name} vs {m.team_b?.name}</b><br /><span className="muted">{m.round_label ? `${m.round_label} · ` : ''}{fmt(m.scheduled_at)} · {isCricket ? `${m.cr_overs} overs · ${m.cr_players} a side · Wide run ${onOff(m.cr_wide_run)} · No-ball run ${onOff(m.cr_noball_run)}` : isNew ? (sk === 'badminton' ? `Best of ${m.best_of} games` : SPORT_LABEL) : `Best of ${m.best_of}`} · {m.status}</span></span>
          {!isCricket && !isNew && <Link className="btn" href={`/admin/matches/${m.id}/setup`} style={{ padding: '.4rem 1rem' }}>Set up</Link>}
          {!isCricket && !isNew && <Link className="btn" href={`/admin/matches/${m.id}/score`} style={{ padding: '.4rem 1rem' }}>Score</Link>}
          {isNew && <Link className="btn" href={`/admin/matches/${m.id}/sport-score`} style={{ padding: '.4rem 1rem' }}>Score</Link>}
          {isCricket && <Link className="btn" href={`/admin/matches/${m.id}/cricket-setup`} style={{ padding: '.4rem 1rem' }}>Set up</Link>}
          {isCricket && <Link className="btn" href={`/admin/matches/${m.id}/cricket-score`} style={{ padding: '.4rem 1rem' }}>Score</Link>}
          <button className="btn-line">Delete</button>
        </form>
      ))}
    </main>
  );
}
