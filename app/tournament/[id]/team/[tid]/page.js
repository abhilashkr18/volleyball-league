import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { TCSS, loadTournament, playerStats, MatchCard, PName, ROLE_ORDER, initials } from '@/lib/tournament';

export const dynamic = 'force-dynamic';
const S = (x) => (x == null ? '' : String(x));
const TABS = [['overview', 'Team Overview'], ['players', 'Players'], ['matches', 'Matches'], ['tournaments', 'Tournaments'], ['stats', 'Statistics'], ['compare', 'Compare']];
const SOON = ['tournaments', 'stats', 'compare'];

export default async function TeamPage({ params, searchParams }) {
  const sb = supabaseServer();
  const T = await loadTournament(sb, params.id);
  if (!T || !T.tour) notFound();
  const team = T.tname[S(params.tid)];
  if (!team) notFound();
  const tid = S(team.id);
  const tab = TABS.some(([k]) => k === searchParams.tab) ? searchParams.tab : 'overview';
  const base = `/tournament/${T.comp.id}/team/${tid}`;
  const mine = T.matches.filter((m) => S(m.team_a_id) === tid || S(m.team_b_id) === tid);
  const done = mine.filter((m) => m.status === 'completed' && T.sums[S(m.id)].i1 && T.sums[S(m.id)].i2);

  const outcome = (m) => { const r = T.sums[S(m.id)].result; return !r || r.by === 'tie' ? 'T' : S(r.winner) === tid ? 'W' : 'L'; };
  const form = done.slice(-5).map(outcome).reverse();
  const split = { both: { w: 0, n: 0 }, bat: { w: 0, n: 0 }, bowl: { w: 0, n: 0 } };
  for (const m of done) {
    const o = outcome(m); const batFirst = T.sums[S(m.id)].i1.team === tid;
    for (const k of ['both', batFirst ? 'bat' : 'bowl']) { split[k].n += 1; if (o === 'W') split[k].w += 1; }
  }

  let body = null;
  if (tab === 'overview') {
    const ps = playerStats(T, tid);
    const runner = [...ps.list].sort((a, b) => b.runs - a.runs)[0];
    const taker = [...ps.list].sort((a, b) => b.w - a.w)[0];
    const bar = (lbl, x) => (
      <div key={lbl}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{lbl}</span><b>{x.w}/{x.n} {x.n ? `· ${Math.round((x.w * 100) / x.n)}%` : ''}</b></div><div className="tn-bar"><i style={{ width: `${x.n ? (x.w * 100) / x.n : 0}%` }} /></div></div>
    );
    body = (
      <>
        <div className="ax-card"><h3>Form</h3>
          {form.length ? form.map((f, i) => <span key={i} className={`tn-chip ${f}`}>{f}</span>) : <p className="muted">Abhi koi match nahi khela.</p>}
        </div>
        <div className="ax-card"><h3>Win / Loss</h3>
          {bar('Both', split.both)}{bar('Bat First', split.bat)}{bar('Bowl First', split.bowl)}
        </div>
        <div className="ax-card"><h3>Top Performers</h3>
          {runner && runner.runs > 0 ? <div className="tn-row"><span className="nm"><PName p={T.pmap[runner.id]} /><br /><span className="muted">Most runs</span></span><span className="v">{runner.runs}</span></div> : <p className="muted">Batting data abhi nahi.</p>}
          {taker && taker.w > 0 && <div className="tn-row"><span className="nm"><PName p={T.pmap[taker.id]} /><br /><span className="muted">Most wickets</span></span><span className="v">{taker.w}</span></div>}
        </div>
      </>
    );
  } else if (tab === 'players') {
    const sq = T.squad.filter((r) => S(r.team_id) === tid && r.players).map((r) => ({ p: r.players, role: T.roleFor(r.players) }));
    body = ROLE_ORDER.map((role) => {
      const list = sq.filter((x) => x.role === role);
      if (!list.length) return null;
      return (
        <div className="ax-card" key={role}><h3>{role}s</h3>
          {list.map(({ p }) => (
            <div className="tn-row" key={p.id}>
              <span className="nm"><PName p={p} /></span>
              {!p.is_guest && <span className="muted">{p.player_code}</span>}
            </div>
          ))}
        </div>
      );
    });
    if (!sq.length) body = <p className="muted">Is team me abhi koi player nahi.</p>;
  } else if (tab === 'matches') {
    body = mine.length ? [...mine].reverse().map((m) => <MatchCard key={m.id} m={m} T={T} />) : <p className="muted">Abhi koi match nahi.</p>;
  } else {
    body = <div className="ax-card"><h3>Jald aa raha hai</h3><p className="muted">Ye tab agle update me aayega.</p></div>;
  }

  return (
    <main className="ax" style={{ '--a': '#22E58B', '--b': '#22D3EE', '--bd': '#0a5a37' }}>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} /><div className="ax-bg" />
      <div className="tn">
        <div className="ax-top"><Link href={`/tournament/${T.comp.id}?tab=teams`}>← {T.comp.name}</Link></div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {team.logo_url ? <img className="tn-logo" style={{ width: 84, height: 84 }} src={team.logo_url} alt="" /> : <span className="tn-logo" style={{ width: 84, height: 84, fontSize: '1.6rem' }}>{initials(team.name)}</span>}
          <h1 className="ax-h1" style={{ margin: 0 }}>{team.name}</h1>
        </div>
        <nav className="tn-tabs">
          {TABS.map(([k, l]) => <Link key={k} href={`${base}?tab=${k}`} className={k === tab ? 'on' : SOON.includes(k) ? 'off' : ''}>{l}</Link>)}
        </nav>
        {body}
      </div>
    </main>
  );
}
