import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { getMe, myTeams, counts, buildBoard, sportOf } from '@/lib/fantasyData';
import { CRICKET_RULES, VOLLEY_RULES } from '@/lib/fantasyPoints';
import FantasyStyles, { MSG } from '@/components/FantasyStyles';
import FantasyJoin from '@/components/FantasyJoin';
import { fantasyLogout } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Fantasy League | Ground Zero Muri' };

const SEL = 'id,status,scheduled_at,round_label,cr_overs,team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)';
const when = (s) => { if (!s) return 'Date to be announced'; try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function FantasyHub({ searchParams }) {
  const sb = supabaseServer();
  const [me, mine, cnt, open, recent, board] = await Promise.all([
    getMe(sb), myTeams(sb), counts(sb),
    sb.from('matches').select(SEL).in('status', ['scheduled', 'live']).order('scheduled_at', { ascending: true, nullsFirst: false }).limit(30),
    sb.from('matches').select(SEL).eq('status', 'completed').order('scheduled_at', { ascending: false, nullsFirst: false }).limit(6),
    buildBoard(sb, null),
  ]);
  const msg = MSG[searchParams?.msg];
  const have = new Set(mine.map((t) => String(t.match_id)));
  const list = (open.data || []).filter((m) => m.team_a && m.team_b).sort((a, b) => Number(b.status === 'live') - Number(a.status === 'live'));
  const done = (recent.data || []).filter((m) => m.team_a && m.team_b);
  const Card = ({ m }) => {
    const live = m.status === 'live', fin = m.status === 'completed';
    const n = cnt[m.id] || 0;
    return (
      <div className="fx-m">
        <div className="fx-vs"><span>{sportOf(m) === 'cricket' ? '🏏' : '🏐'} {m.team_a.name} <em>vs</em> {m.team_b.name}</span><span className={`fx-chip ${live ? 'live' : fin ? 'done' : 'soon'}`}>{live ? 'Live' : fin ? 'Final' : 'Open'}</span></div>
        <div className="muted">{when(m.scheduled_at)}{m.round_label ? ` · ${m.round_label}` : ''} · {n} team{n === 1 ? '' : 's'} entered</div>
        {live || fin
          ? <Link className="fx-btn line" href={`/fantasy/${m.id}`}>{live ? '🔴 Live points & ranking' : '🏆 See the ranking'}</Link>
          : me
            ? <Link className="fx-btn" href={`/fantasy/${m.id}`}>{have.has(String(m.id)) ? '✏️ Edit my team ✓' : '➕ Pick my team'}</Link>
            : <Link className="fx-btn" href={`/fantasy/${m.id}`}>➕ Pick my team</Link>}
      </div>
    );
  };
  return (
    <main className="wrap fx">
      <FantasyStyles />
      <section className="fx-hero">
        <h1>Fantasy League</h1>
        <p className="muted" style={{ margin: '.4rem 0 0' }}>Pick your dream team before the match. Score points when your players score. Beat the village.</p>
      </section>
      {msg && <div className={`fx-msg${msg[0] === 'bad' ? ' bad' : ''}`}>{msg[1]}</div>}
      {me ? (
        <div className="fx-box g" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span>👋 Playing as <b>{me.name}</b></span>
          <form action={fantasyLogout}><button className="fx-btn line" style={{ width: 'auto', padding: '.5rem 1rem' }}>Log out</button></form>
        </div>
      ) : <FantasyJoin next="/fantasy" />}

      <details className="fx-box y fx-rules">
        <summary>📖 How to play and how points work</summary>
        <p className="muted" style={{ margin: '.6rem 0 0' }}>Cricket: pick 11 players (max 7 from one team). Volleyball: pick 6 players (max 4 from one team). Choose a <b>Captain (2x points)</b> and a <b>Vice-captain (1.5x points)</b>. You can change your team until the match starts.</p>
        <h3 style={{ margin: '.8rem 0 0' }}>🏏 Cricket points</h3>
        <table><tbody>{CRICKET_RULES.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
        <h3 style={{ margin: '.8rem 0 0' }}>🏐 Volleyball points</h3>
        <table><tbody>{VOLLEY_RULES.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
      </details>

      <section className="fx-box c">
        <h2>Matches</h2>
        {list.length === 0 && <p className="muted">No match is open right now. Check back when a new match is scheduled.</p>}
        {list.map((m) => <Card key={m.id} m={m} />)}
        {done.length > 0 && <h3 style={{ margin: '1rem 0 0' }}>Recent results</h3>}
        {done.map((m) => <Card key={m.id} m={m} />)}
      </section>

      <section className="fx-box p">
        <h2>🏆 Overall ranking</h2>
        {board.rows.length === 0 ? <p className="muted">No points yet. The ranking starts when the first match begins.</p> : (
          <table className="fx-tbl">
            <thead><tr><th>#</th><th>Player</th><th className="n">Matches</th><th className="n">Points</th></tr></thead>
            <tbody>{board.rows.slice(0, 25).map((r, i) => (
              <tr key={r.name} className={me && me.name === r.name ? 'me' : ''}>
                <td><span className={`fx-rank${i < 3 ? ` r${i + 1}` : ''}`}>{i + 1}</span></td>
                <td><b>{r.name}</b></td><td className="n">{r.matches}</td><td className="n fx-pts">{r.total}</td>
              </tr>))}</tbody>
          </table>
        )}
      </section>
    </main>
  );
}
