import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { TCSS, loadTournament, pointsTable, playerStats, leaderboards, MatchCard, Board, PName, initials } from '@/lib/tournament';

export const dynamic = 'force-dynamic';
const S = (x) => (x == null ? '' : String(x));
const TABS = [['home', 'Home'], ['teams', 'Teams'], ['matches', 'Matches'], ['points', 'Points'], ['stats', 'Statistics']];
const PAL = { home: ['#22D3EE', '#7C3AED', '#064a57'], teams: ['#22E58B', '#22D3EE', '#0a5a37'], matches: ['#FF2D95', '#FFD60A', '#5a0a35'], points: ['#FFD60A', '#FF2D55', '#6b4a00'], stats: ['#A78BFA', '#22D3EE', '#2a1a6b'] };
const dt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export async function generateMetadata({ params }) {
  const { data } = await supabaseServer().from('competitions').select('name').eq('id', params.id).maybeSingle();
  return { title: data ? `${data.name} · Tournament` : 'Tournament' };
}

export default async function Tournament({ params, searchParams }) {
  const sb = supabaseServer();
  const T = await loadTournament(sb, params.id);
  if (!T) notFound();
  const { comp, tour, teams } = T;
  const tab = TABS.some(([k]) => k === searchParams.tab) ? searchParams.tab : 'home';
  const [a, b, bd] = PAL[tab];
  const base = `/tournament/${comp.id}`;

  if (!tour) {
    return (
      <main className="ax" style={{ '--a': a, '--b': b, '--bd': bd }}>
        <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} /><div className="ax-bg" />
        <div className="tn"><h1 className="ax-h1">{comp.name}</h1><p className="ax-sub">Tournament abhi shuru nahi hua. Thodi der baad dekho!</p></div>
      </main>
    );
  }

  const ps = ['home', 'stats', 'teams'].includes(tab) ? playerStats(T) : null;
  const boards = ps ? leaderboards(ps) : [];
  const B = (k) => boards.find((x) => x.k === k);
  const tn = (id) => T.tname[S(id)]?.name;
  const sorted = [...T.matches].sort((x, y) => new Date(y.scheduled_at || y.ended_at || 0) - new Date(x.scheduled_at || x.ended_at || 0));

  let body = null;
  if (tab === 'home') {
    const recent = sorted.filter((m) => m.status !== 'scheduled').slice(0, 4);
    body = (
      <>
        <div className="tn-trio">
          <div className="tn-pill"><small>🏆 Winner</small><b>{tn(tour.winner_team_id) || '—'}</b></div>
          <div className="tn-pill"><small>🥈 Runner</small><b>{tn(tour.runner_team_id) || '—'}</b></div>
          <div className="tn-pill"><small>⭐ Player of T.</small><b>{tour.pot_name || '—'}</b></div>
        </div>
        <h2 className="tn-h">Top Players</h2>
        <div className="tn-two"><Board c={B('runs')} T={T} n={3} /><Board c={B('wkts')} T={T} n={3} /></div>
        <h2 className="tn-h">Tournament Boundaries</h2>
        <div className="tn-two"><Board c={B('six')} T={T} n={3} /><Board c={B('four')} T={T} n={3} /></div>
        <h2 className="tn-h">Recent Matches</h2>
        {recent.length === 0 && <p className="muted">Abhi koi match nahi khela gaya.</p>}
        {recent.map((m) => <MatchCard key={m.id} m={m} T={T} />)}
        {recent.length > 0 && <p><Link className="btn ghost" href={`${base}?tab=matches`}>Sab matches →</Link></p>}
      </>
    );
  } else if (tab === 'teams') {
    body = (
      <div className="tn-two">
        {teams.length === 0 && <p className="muted">Abhi koi team nahi.</p>}
        {teams.map((t) => (
          <Link key={t.id} href={`${base}/team/${t.id}`} className="tn-team">
            {t.logo_url ? <Avatar thumb="sm" className="tn-logo" src={t.logo_url} alt="" /> : <span className="tn-logo">{initials(t.name)}</span>}
            <span><b style={{ fontSize: '1.05rem' }}>{t.name}</b><br /><span className="muted">{T.squad.filter((r) => S(r.team_id) === S(t.id)).length} players</span></span>
          </Link>
        ))}
      </div>
    );
  } else if (tab === 'matches') {
    const live = sorted.filter((m) => m.status === 'live');
    const up = T.matches.filter((m) => m.status === 'scheduled');
    const done = sorted.filter((m) => m.status === 'completed');
    body = (
      <>
        {live.length > 0 && <><h2 className="tn-h">Live</h2>{live.map((m) => <MatchCard key={m.id} m={m} T={T} />)}</>}
        {up.length > 0 && <><h2 className="tn-h">Upcoming</h2>{up.map((m) => <MatchCard key={m.id} m={m} T={T} />)}</>}
        <h2 className="tn-h">Completed</h2>
        {done.length === 0 && <p className="muted">Abhi koi match poora nahi hua.</p>}
        {done.map((m) => <MatchCard key={m.id} m={m} T={T} />)}
      </>
    );
  } else if (tab === 'points') {
    const groups = pointsTable(T);
    body = groups.map((g) => (
      <div className="ax-card" key={g.name} style={{ overflowX: 'auto' }}>
        <h3>{g.name}</h3>
        {g.rows.length === 0 ? <p className="muted">Is group me abhi koi team nahi.</p> : (
          <table className="tn-tbl">
            <thead><tr><th>Team</th><th>P</th><th>W</th><th>L</th><th>T</th><th>Pts</th><th>NRR</th></tr></thead>
            <tbody>
              {g.rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.name}</b>{r.qualified && <span className="tn-q">Q</span>}</td>
                  <td>{r.P}</td><td>{r.W}</td><td>{r.L}</td><td>{r.T}</td><td className="pts">{r.pts}</td><td>{r.nrr >= 0 ? '+' : ''}{r.nrr.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {g.rows.map((r) => (
          <details key={r.id}>
            <summary>{r.name} · NRR detail</summary>
            <p className="muted" style={{ margin: '.2rem 0' }}>Runs Scored {r.rf} · Balls Faced {r.bf} · Runs Conceded {r.ra} · Balls Bowled {r.bb}</p>
            {r.rows.map((x, i) => (
              <div className="tn-row" key={i}><span className={`tn-chip ${x.res}`}>{x.res}</span><span className="nm">vs {x.vs}</span><span className="muted">{x.rs} / {x.rc}</span><span className="v">{x.pts}</span></div>
            ))}
            {r.rows.length === 0 && <p className="muted">Abhi koi match nahi.</p>}
          </details>
        ))}
      </div>
    ));
  } else {
    body = (
      <>
        <p className="muted">Har list me top 5 dikhte hain, “Sab dekho” se poori list.</p>
        <div className="tn-two">{boards.map((c) => <Board key={c.k} c={c} T={T} n={5} />)}</div>
      </>
    );
  }

  return (
    <main className="ax" style={{ '--a': a, '--b': b, '--bd': bd }}>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} /><div className="ax-bg" />
      <div className="tn">
        {tour.banner_url && <div className="tn-banner" style={{ backgroundImage: `url(${tour.banner_url})` }} />}
        <p className="ax-kick">{comp.sports?.name}{tour.season ? ` · ${tour.season}` : ''}</p>
        <h1 className="ax-h1">{comp.name}</h1>
        <p className="ax-sub">{[comp.venue, comp.start_date && `${dt(comp.start_date)}${comp.end_date ? ' – ' + dt(comp.end_date) : ''}`].filter(Boolean).join(' · ')}</p>
        <nav className="tn-tabs">
          {TABS.map(([k, l]) => <Link key={k} href={`${base}?tab=${k}`} className={k === tab ? 'on' : ''}>{l}</Link>)}<Link href={`${base}/vasool`}>💰 Vasool meter</Link>
        </nav>
        {body}
      </div>
    </main>
  );
}
