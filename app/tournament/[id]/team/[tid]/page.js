import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { TCSS, loadTournament, playerStats, leaderboards, pointsTable, Board, MatchCard, PName, ROLE_ORDER, initials } from '@/lib/tournament';

export const dynamic = 'force-dynamic';
const S = (x) => (x == null ? '' : String(x));
const TABS = [['overview', 'Team Overview'], ['players', 'Players'], ['matches', 'Matches'], ['tournaments', 'Tournaments'], ['stats', 'Statistics'], ['compare', 'Compare']];

function teamSummary(T, tid) {
  const done = T.matches.filter((m) => m.status === 'completed' && T.sums[S(m.id)].i1 && T.sums[S(m.id)].i2 && (S(m.team_a_id) === tid || S(m.team_b_id) === tid));
  let w = 0, l = 0, t = 0, rf = 0, ra = 0, hi = 0;
  for (const m of done) {
    const s = T.sums[S(m.id)]; const me = s.i1.team === tid ? s.i1 : s.i2; const op = me === s.i1 ? s.i2 : s.i1;
    rf += me.runs; ra += op.runs; hi = Math.max(hi, me.runs);
    const r = s.result; if (!r || r.by === 'tie') t += 1; else if (S(r.winner) === tid) w += 1; else l += 1;
  }
  const ps = playerStats(T, tid).list;
  const sum = (k) => ps.reduce((n, p) => n + p[k], 0);
  const row = pointsTable(T).flatMap((g) => g.rows).find((r) => r.id === tid);
  const n = done.length;
  return { P: n, W: w, L: l, T: t, pct: n ? Math.round((w * 100) / n) : 0, avgFor: n ? (rf / n).toFixed(1) : '—', avgAg: n ? (ra / n).toFixed(1) : '—', hi, sixes: sum('sixes'), fours: sum('fours'), wkts: sum('w'), catches: sum('ct'), nrr: row ? `${row.nrr >= 0 ? '+' : ''}${row.nrr.toFixed(3)}` : '—' };
}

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
  } else if (tab === 'stats') {
    const bs = leaderboards(playerStats(T, tid)).filter((c) => ['runs', 'wkts', 'hs', 'bb', 'six', 'four', 'ct', 'st', 'ro', 'sr', 'eco', 'mvp'].includes(c.k));
    body = <div className="tn-two">{bs.map((c) => <Board key={c.k} c={c} T={T} n={5} />)}</div>;
  } else if (tab === 'tournaments') {
    const { data: same } = await sb.from('teams').select('id,competition_id').eq('name', team.name);
    const cids = [...new Set((same || []).map((x) => S(x.competition_id)))];
    const { data: tours } = cids.length ? await sb.from('gz_tournaments').select('competition_id,season,winner_team_id,runner_team_id').in('competition_id', cids) : { data: [] };
    const { data: comps } = cids.length ? await sb.from('competitions').select('id,name').in('id', cids) : { data: [] };
    const mineT = (same || []).filter((x) => (tours || []).some((t) => S(t.competition_id) === S(x.competition_id)));
    body = mineT.length ? mineT.map((x) => {
      const t = tours.find((y) => S(y.competition_id) === S(x.competition_id));
      const c = (comps || []).find((y) => S(y.id) === S(x.competition_id));
      const badge = S(t.winner_team_id) === S(x.id) ? '🏆 Champion' : S(t.runner_team_id) === S(x.id) ? '🥈 Runner up' : 'Participated';
      return <Link key={x.id} href={`/tournament/${x.competition_id}/team/${x.id}`} className="tn-m"><div className="t">{t.season || ''}</div><div className="l"><span>{c?.name}</span><span>{badge}</span></div></Link>;
    }) : <p className="muted">Abhi koi tournament nahi.</p>;
  } else {
    const other = T.teams.filter((x) => S(x.id) !== tid);
    const vs = other.find((x) => S(x.id) === S(searchParams.vs));
    const rowsDef = [['Played', 'P'], ['Won', 'W'], ['Lost', 'L'], ['Tied', 'T'], ['Win %', 'pct'], ['Avg runs scored', 'avgFor'], ['Avg runs conceded', 'avgAg'], ['Highest total', 'hi'], ['NRR', 'nrr'], ['Sixes', 'sixes'], ['Fours', 'fours'], ['Wickets', 'wkts'], ['Catches', 'catches']];
    const h2h = vs ? T.matches.filter((m) => [S(m.team_a_id), S(m.team_b_id)].sort().join() === [tid, S(vs.id)].sort().join()) : [];
    body = (
      <>
        <div className="ax-card"><h3>Kiske saath compare karna hai?</h3>
          <div className="ax-steps">{other.map((x) => <Link key={x.id} href={`${base}?tab=compare&vs=${x.id}`} className={S(x.id) === S(searchParams.vs) ? 'on' : ''}>{x.name}</Link>)}</div>
        </div>
        {vs && (() => {
          const a = teamSummary(T, tid), b = teamSummary(T, S(vs.id));
          return (
            <>
              <div className="ax-card" style={{ overflowX: 'auto' }}>
                <table className="tn-tbl"><thead><tr><th></th><th style={{ textAlign: 'center' }}>{team.name}</th><th style={{ textAlign: 'center' }}>{vs.name}</th></tr></thead>
                  <tbody>{rowsDef.map(([l, k]) => <tr key={k}><td>{l}</td><td style={{ textAlign: 'center' }} className="pts">{a[k]}</td><td style={{ textAlign: 'center' }} className="pts">{b[k]}</td></tr>)}</tbody></table>
              </div>
              <h2 className="tn-h">Head to head</h2>
              {h2h.length ? h2h.map((m) => <MatchCard key={m.id} m={m} T={T} />) : <p className="muted">In dono ka abhi aamna-saamna nahi hua.</p>}
            </>
          );
        })()}
      </>
    );
  }

  return (
    <main className="ax" style={{ '--a': '#22E58B', '--b': '#22D3EE', '--bd': '#0a5a37' }}>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} /><div className="ax-bg" />
      <div className="tn">
        <div className="ax-top"><Link href={`/tournament/${T.comp.id}?tab=teams`}>← {T.comp.name}</Link></div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {team.logo_url ? <Avatar thumb="sm" className="tn-logo" style={{ width: 84, height: 84 }} src={team.logo_url} alt="" /> : <span className="tn-logo" style={{ width: 84, height: 84, fontSize: '1.6rem' }}>{initials(team.name)}</span>}
          <h1 className="ax-h1" style={{ margin: 0 }}>{team.name}</h1>
        </div>
        <p style={{ margin: '.8rem 0 0' }}><Link className="btn" href={`${base}/universe`}>🎭 Team Universe (characters)</Link></p>
        <nav className="tn-tabs">
          {TABS.map(([k, l]) => <Link key={k} href={`${base}?tab=${k}`} className={k === tab ? 'on' : ''}>{l}</Link>)}
        </nav>
        {body}
      </div>
    </main>
  );
}
