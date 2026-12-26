import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getMe, myTeams, loadMatch, loadPool, buildBoard, sportOf, getToken, NEED, MAXTEAM } from '@/lib/fantasyData';
import FantasyStyles, { MSG } from '@/components/FantasyStyles';
import FantasyBar, { Avatar } from '@/components/FantasyBar';
import FantasyPicker from '@/components/FantasyPicker';
import FantasyRefresh from '@/components/FantasyRefresh';
import FantasyPredict from '@/components/FantasyPredict';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Fantasy League | Ground Zero Muri' };

export default async function FantasyMatch({ params, searchParams }) {
  const sb = supabaseServer();
  const m = await loadMatch(sb, params.id);
  if (!m) notFound();
  const sport = sportOf(m);
  const [me, mine, pool] = await Promise.all([getMe(sb), myTeams(sb), loadPool(sb, m)]);
  const teams = [{ id: String(m.team_a.id), name: m.team_a.name }, { id: String(m.team_b.id), name: m.team_b.name }];
  const my = mine.find((t) => String(t.match_id) === String(m.id)) || null;
  const msg = MSG[searchParams?.msg];
  const started = m.status !== 'scheduled';
  const nameOf = Object.fromEntries(pool.map((p) => [p.id, p]));
  const { data: pinfo } = await sb.rpc('gz_fantasy_predict_info', { p_token: getToken() || '', p_match: String(m.id) });
  const myPick = pinfo && pinfo.mine ? String(pinfo.mine) : null;
  const pickTeam = myPick ? teams.find((t) => t.id === myPick) : null;
  const winId = m.winner_team_id != null ? String(m.winner_team_id) : null;
  const board = started ? await buildBoard(sb, String(m.id)) : null;
  const info = board && board.perMatch[String(m.id)];
  const entries = board ? board.entries.filter((e) => String(e.match_id) === String(m.id)).sort((a, b) => b.score.total - a.score.total) : [];
  const mine2 = me ? entries.find((e) => e.name === me.name) : null;
  const top = info ? Object.entries(info.pts).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.total - a.total).slice(0, 8) : [];

  return (
    <main className="wrap fx">
      <FantasyStyles />
      <FantasyBar me={me} />
      {m.status === 'live' && <FantasyRefresh />}
      <p><Link href="/fantasy">← Fantasy League</Link></p>
      <section className="fx-hero">
        <h1>{sport === 'cricket' ? '🏏' : '🏐'} {m.team_a.name} <span style={{ color: '#fff', WebkitTextFillColor: '#fff', textShadow: 'none' }}>vs</span> {m.team_b.name}</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>
          <span className={`fx-chip ${m.status === 'live' ? 'live' : started ? 'done' : 'soon'}`}>{m.status === 'live' ? 'Live' : started ? 'Final' : 'Teams open'}</span>
          {' '}{started ? 'Teams are locked.' : `Pick ${NEED[sport]} players, a Captain and a Vice-captain.`}
        </p>
      </section>
      {msg && <div className={`fx-msg${msg[0] === 'bad' ? ' bad' : ''}`}>{msg[1]}</div>}

      {!started && !me && (
        <div className="fx-box y">
          <b>Join first</b>
          <p className="muted" style={{ margin: '.3rem 0 .8rem' }}>Make a free account (500 coins as a welcome gift), then pick your team.</p>
          <div className="fx-cta" style={{ marginTop: 0 }}>
            <Link className="fx-btn" href={`/fantasy/register?next=/fantasy/${m.id}`}>Register free</Link>
            <Link className="fx-btn alt" href={`/fantasy/login?next=/fantasy/${m.id}`}>Log in</Link>
          </div>
        </div>
      )}
      {!started && me && (
        <div className="fx-box c">
          <h2>🔮 Predict the winner</h2>
          <p className="muted" style={{ margin: '0 0 .7rem' }}>Who will win? +30 coins for predicting, and +100 more if you are right.</p>
          <FantasyPredict matchId={String(m.id)} teams={teams} mine={myPick} counts={(pinfo && pinfo.counts) || {}} />
        </div>
      )}
      {!started && me && (pool.length < NEED[sport] ? (
        <div className="fx-box y"><b>Players not ready yet</b><p className="muted" style={{ margin: '.3rem 0 0' }}>The squads for this match are not set. Come back a little later.</p></div>
      ) : (
        <div className="fx-box g">
          <h2>Pick your team {my ? '✓' : ''}</h2>
          <p className="muted" style={{ margin: '0 0 .7rem' }}>Tap a player to add. Then tap <b>C</b> for Captain (2x) and <b>VC</b> for Vice-captain (1.5x). Max {MAXTEAM[sport]} from one team.</p>
          <FantasyPicker matchId={String(m.id)} need={NEED[sport]} maxTeam={MAXTEAM[sport]} teams={teams} players={pool} initial={my} />
        </div>
      ))}

      {started && (
        <>
          {me && pickTeam && (
            <section className="fx-box c">
              <h2>🔮 Your prediction</h2>
              <p style={{ margin: 0 }}>You picked <b>{pickTeam.name}</b>{m.status === 'completed' && winId ? (winId === myPick ? ' · ✅ Correct! +100 coins when prizes are paid' : ' · ❌ Not this time') : ' · waiting for the result'}</p>
            </section>
          )}
          <section className="fx-box g">
            <h2>Your team</h2>
            {!me ? <p className="muted"><Link href={`/fantasy/login?next=/fantasy/${m.id}`}>Log in</Link> to see your team.</p>
              : !mine2 ? <p className="muted">You did not pick a team for this match. Teams had to be saved before the match started.</p> : (
                <>
                  <p style={{ margin: '0 0 .6rem' }}>Total: <span className="fx-pts" style={{ fontSize: '1.7rem' }}>{mine2.score.total}</span> points · Rank <b>#{entries.findIndex((e) => e.name === me.name) + 1}</b> of {entries.length}</p>
                  <table className="fx-tbl">
                    <thead><tr><th>Player</th><th className="n">Pts</th><th className="n">x</th><th className="n">Total</th></tr></thead>
                    <tbody>{mine2.score.rows.sort((a, b) => b.pts - a.pts).map((r) => {
                      const p = nameOf[r.id]; const lines = info.pts[r.id] ? info.pts[r.id].lines : [];
                      return (
                        <tr key={r.id}>
                          <td><b>{p ? p.name : 'Player'}</b>{r.mult === 2 ? ' 🅲' : r.mult === 1.5 ? ' 🆅' : ''}<div className="muted" style={{ fontSize: '.75rem' }}>{lines.map((l) => `${l[0]} ${l[1] > 0 ? '+' : ''}${l[1]}`).join(' · ') || 'No points yet'}</div></td>
                          <td className="n">{r.base}</td><td className="n">{r.mult}x</td><td className="n fx-pts">{r.pts}</td>
                        </tr>);
                    })}</tbody>
                  </table>
                </>
              )}
          </section>

          <section className="fx-box p">
            <h2>Match ranking</h2>
            {entries.length === 0 ? <p className="muted">Nobody picked a team for this match.</p> : (
              <table className="fx-tbl">
                <thead><tr><th>#</th><th>Player</th><th className="n">Points</th></tr></thead>
                <tbody>{entries.slice(0, 30).map((e, i) => (
                  <tr key={e.name} className={me && me.name === e.name ? 'me' : ''}>
                    <td><span className={`fx-rank${i < 3 ? ` r${i + 1}` : ''}`}>{i + 1}</span></td>
                    <td><span className="fx-pl"><Avatar u={e} size={34} /><span><b>{e.name}</b><div className="muted" style={{ fontSize: '.75rem', fontWeight: 400 }}>C: {nameOf[e.captain] ? nameOf[e.captain].name : '-'}</div></span></span></td>
                    <td className="n fx-pts">{e.score.total}</td>
                  </tr>))}</tbody>
              </table>
            )}
          </section>

          <section className="fx-box y">
            <h2>Top fantasy scorers</h2>
            {top.length === 0 ? <p className="muted">Points will show up as the match goes on.</p> : (
              <table className="fx-tbl"><tbody>{top.map((t, i) => (
                <tr key={t.id}><td><span className={`fx-rank${i < 3 ? ` r${i + 1}` : ''}`}>{i + 1}</span></td><td><b>{nameOf[t.id] ? nameOf[t.id].name : 'Player'}</b></td><td className="n fx-pts">{t.total}</td></tr>))}</tbody></table>
            )}
          </section>
        </>
      )}
    </main>
  );
}
