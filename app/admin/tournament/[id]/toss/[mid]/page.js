import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { T_ERR, TCSS } from '@/lib/tournament';
import { startScoring } from '../../../../tournament-actions';
import MatchAddPlayers from '@/components/MatchAddPlayers';

export const dynamic = 'force-dynamic';
const S = (x) => (x == null ? '' : String(x));

export default async function Toss({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches')
    .select('id,status,competition_id,group_name,round_label,cr_overs,cr_players,cr_xi_a,cr_xi_b,toss_winner_team_id,cr_toss_choice,team_a:teams!matches_team_a_id_fkey(id,name,logo_url),team_b:teams!matches_team_b_id_fkey(id,name,logo_url)')
    .eq('id', params.mid).maybeSingle();
  if (!m || !m.team_a || !m.team_b || S(m.competition_id) !== S(params.id)) notFound();
  const cid = m.competition_id;
  const css = <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} />;
  const { data: regs } = await sb.from('competition_players').select('team_id,players(id,full_name,player_code,is_guest)').eq('competition_id', cid).in('team_id', [m.team_a.id, m.team_b.id]).order('created_at');
  const { data: allRegs } = await sb.from('competition_players').select('player_id,team_id').eq('competition_id', cid);
  const taken = new Set((allRegs || []).filter((r) => r.team_id).map((r) => S(r.player_id)));
  const { data: gz } = await sb.from('players').select('id,full_name,player_code').eq('is_guest', false).eq('status', 'active').order('full_name');
  const pool = (gz || []).filter((p) => !taken.has(S(p.id)));
  const added = S(searchParams.added);
  const max = m.cr_players || 11;
  const locked = m.status !== 'scheduled';
  const title = `${m.group_name || m.round_label || 'Match'}`;

  const side = (team, key, xi) => {
    const list = (regs || []).filter((r) => S(r.team_id) === S(team.id) && r.players);
    const had = (xi || []).map(String);
    const isNew = !!added && list.some((r) => S(r.players.id) === added);
    const base = list.filter((r) => S(r.players.id) !== added).slice(0, isNew ? max - 1 : max).map((r) => S(r.players.id));
    const chosen = new Set(had.length ? had.concat(isNew && !had.includes(added) && had.length < max ? [added] : []) : base.concat(isNew ? [added] : []));
    return (
      <div className="ax-card"><h3>{team.name} · Playing XI <span className="muted">(max {max})</span></h3>
        {list.length === 0 && <p className="muted">Is team me abhi koi player nahi.</p>}
        {list.map((r) => (
          <label key={r.players.id} style={{ display: 'flex', gap: '.6rem', alignItems: 'center', padding: '.35rem 0', margin: 0 }}>
            <input type="checkbox" name={key} value={r.players.id} defaultChecked={chosen.has(S(r.players.id))} disabled={locked} style={{ width: 'auto' }} />
            <span>{r.players.full_name}{r.players.is_guest ? <span className="tn-tag">GUEST</span> : <span className="muted"> {r.players.player_code}</span>}</span>
          </label>
        ))}
      </div>
    );
  };

  return (
    <main className="ax" style={{ '--a': '#22E58B', '--b': '#FFD60A', '--bd': '#0a5a37' }}>
      {css}<div className="ax-bg" />
      <div className="ax-top"><Link href={`/admin/tournament/${cid}`}>← Tournament</Link></div>
      <p className="ax-kick">{title.toUpperCase()} · {m.cr_overs} OVERS</p>
      <h1 className="ax-h1">Who won the toss?</h1>
      {searchParams.error && <div className="err">{T_ERR[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.msg && <div className="warn">{searchParams.msg}</div>}
      {!locked && <MatchAddPlayers cid={String(cid)} mid={String(m.id)} teams={[m.team_a, m.team_b]} players={pool} from="toss" cardClass="ax-card" />}
      {locked ? (
        <div className="ax-card"><h3>Match shuru ho chuka hai</h3><p className="muted">Toss aur XI ab badal nahi sakte.</p><Link className="btn" href={`/admin/matches/${m.id}/cricket-score`}>Scoring kholo →</Link></div>
      ) : (
        <form action={startScoring}>
          <input type="hidden" name="competition_id" value={cid} />
          <input type="hidden" name="match_id" value={m.id} />
          <div className="ax-card">
            <h3>Toss winner</h3>
            <div className="row">
              {[m.team_a, m.team_b].map((t) => (
                <label key={t.id} className="tn-team" style={{ cursor: 'pointer', margin: 0 }}>
                  <input type="radio" name="toss_winner" value={t.id} defaultChecked={S(m.toss_winner_team_id) === S(t.id)} required style={{ width: 'auto' }} />
                  <b>{t.name}</b>
                </label>
              ))}
            </div>
            <h3 style={{ marginTop: '1rem' }}>Decided to?</h3>
            <div className="row">
              <label className="tn-team" style={{ cursor: 'pointer', margin: 0 }}><input type="radio" name="toss_choice" value="bat" defaultChecked={m.cr_toss_choice === 'bat'} required style={{ width: 'auto' }} /> <b>🏏 Bat</b></label>
              <label className="tn-team" style={{ cursor: 'pointer', margin: 0 }}><input type="radio" name="toss_choice" value="bowl" defaultChecked={m.cr_toss_choice === 'bowl'} style={{ width: 'auto' }} /> <b>🥎 Bowl</b></label>
            </div>
          </div>
          {side(m.team_a, 'xi_a', m.cr_xi_a)}
          {side(m.team_b, 'xi_b', m.cr_xi_b)}
          <p><button type="submit">▶ START SCORING</button></p>
        </form>
      )}
    </main>
  );
}
