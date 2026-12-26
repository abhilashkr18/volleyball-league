import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { getMe, myTeams, counts, buildBoard, richest, sportOf, NEED, MAXTEAM } from '@/lib/fantasyData';
import { CRICKET_RULES, VOLLEY_RULES } from '@/lib/fantasyPoints';
import { COIN_RATES, COIN_BONUS } from '@/lib/fantasyCoins';
import FantasyStyles, { MSG } from '@/components/FantasyStyles';
import FantasyBar, { Avatar } from '@/components/FantasyBar';
import { fantasyDaily } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Fantasy League | Ground Zero Muri' };

const SEL = 'id,status,scheduled_at,round_label,cr_overs,team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)';
const when = (s) => { if (!s) return 'Date to be announced'; try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function FantasyHub({ searchParams }) {
  const sb = supabaseServer();
  const [me, mine, cnt, open, recent, board, rich] = await Promise.all([
    getMe(sb), myTeams(sb), counts(sb),
    sb.from('matches').select(SEL).in('status', ['scheduled', 'live']).order('scheduled_at', { ascending: true, nullsFirst: false }).limit(30),
    sb.from('matches').select(SEL).eq('status', 'completed').order('scheduled_at', { ascending: false, nullsFirst: false }).limit(6),
    buildBoard(sb, null), richest(sb),
  ]);
  const q = searchParams || {};
  let msg = MSG[q.msg];
  if (q.msg === 'daily') msg = ['ok', `🎁 Daily bonus: +${Number(q.n) || 0} coins! You are on a ${Number(q.s) || 1} day streak 🔥`];
  if (q.msg === 'daily0') msg = ['ok', 'You already took today\'s bonus. Come back tomorrow! 🌅'];
  const have = new Set(mine.map((t) => String(t.match_id)));
  const list = (open.data || []).filter((m) => m.team_a && m.team_b).sort((a, b) => Number(b.status === 'live') - Number(a.status === 'live'));
  const done = (recent.data || []).filter((m) => m.team_a && m.team_b);
  const Card = ({ m }) => {
    const live = m.status === 'live', fin = m.status === 'completed';
    const n = cnt[m.id] || 0;
    return (
      <div className={`fx-mc${live ? ' fx-neon red' : ''}`} style={live ? {} : { border: '2px solid rgba(255,255,255,.12)', borderBottomWidth: 5 }}>
        <div className="fx-vs"><span>{sportOf(m) === 'cricket' ? '🏏' : '🏐'} {m.team_a.name} <em>vs</em> {m.team_b.name}</span><span className={`fx-chip ${live ? 'live' : fin ? 'done' : 'soon'}`}>{live ? 'Live' : fin ? 'Final' : 'Open'}</span></div>
        <div className="muted">{when(m.scheduled_at)}{m.round_label ? ` · ${m.round_label}` : ''} · {n} team{n === 1 ? '' : 's'} entered</div>
        {live || fin
          ? <Link className="fx-btn line" href={`/fantasy/${m.id}`}>{live ? '🔴 Live points & ranking' : '🏆 See the ranking'}</Link>
          : <Link className="fx-btn" href={`/fantasy/${m.id}`}>{me && have.has(String(m.id)) ? '✏️ Edit my team ✓' : '➕ Pick my team · +50 🪙'}</Link>}
      </div>
    );
  };
  return (
    <main className="wrap fx">
      <FantasyStyles />
      <FantasyBar me={me} />
      {msg && <div className={`fx-msg${msg[0] === 'bad' ? ' bad' : ''}`}>{msg[1]}</div>}

      {!me ? (
        <section className="fx-hero fx-neon">
          <h1>Fantasy League</h1>
          <p className="muted" style={{ margin: '.5rem 0 0' }}>Pick your dream team before the match. Score points when your players score. Win coins. Beat the village.</p>
          <div className="fx-feat"><span>🏏 Cricket</span><span>🏐 Volleyball</span><span>🪙 500 free coins</span><span>🎁 Daily bonus</span></div>
          <div className="fx-cta">
            <Link className="fx-btn" href="/fantasy/register">Register free</Link>
            <Link className="fx-btn alt" href="/fantasy/login">Log in</Link>
          </div>
        </section>
      ) : (
        <section className="fx-card fx-neon gold">
          <Avatar u={me} size={92} />
          <div>
            <h2>{me.name}</h2>
            <div>
              {me.kind === 'gzm' && <span className="fx-badge ok">✔ GZM verified · {me.code}</span>}
              {me.kind === 'guest' && me.status === 'approved' && <span className="fx-badge ok">✔ Approved guest</span>}
              {me.kind === 'guest' && me.status === 'pending' && <span className="fx-badge wait">🕒 Approval pending</span>}
              {me.streak > 0 && <span className="fx-badge fire">🔥 {me.streak} day streak</span>}
            </div>
          </div>
          <div className="fx-wal">
            <div><div className="big">🪙 {me.coins}<small>COINS</small></div></div>
            {me.bonusReady
              ? <form action={fantasyDaily}><button className="fx-btn gold fx-daily">🎁 Claim daily bonus</button></form>
              : <span className="muted">🌅 Daily bonus taken. Come back tomorrow!</span>}
          </div>
        </section>
      )}

      {me && me.kind === 'guest' && me.status === 'pending' && (
        <div className="fx-note">🕒 <b>Approval pending.</b> You can play and collect coins right now. The admin will check your details soon. Prizes can be claimed only after approval.</div>
      )}

      <section className="fx-box c">
        <h2>Matches</h2>
        {list.length === 0 && <p className="muted">No match is open right now. Check back when a new match is scheduled.</p>}
        {list.map((m) => <Card key={m.id} m={m} />)}
        {done.length > 0 && <h3 style={{ margin: '1rem 0 .6rem' }}>Recent results</h3>}
        {done.map((m) => <Card key={m.id} m={m} />)}
      </section>

      <section className="fx-box y">
        <h2>🪙 How to earn coins</h2>
        <ul className="fx-earn">
          <li><span>🎁 Welcome bonus</span><b>+500</b></li>
          <li><span>📅 Daily bonus (grows to 7 days)</span><b>+50 to +150</b></li>
          <li><span>✅ Pick a team for a match</span><b>+50</b></li>
          <li><span>🏏 Your players hit sixes and fours, take wickets, catches</span><b>coins per action</b></li>
          <li><span>🔮 Predict the winner</span><b>+30, and +100 if right</b></li>
          <li><span>👑 Captain was the best player of the match</span><b>+100</b></li>
          <li><span>🥇 Top of a match ranking</span><b>+600</b></li>
          <li><span>🥈 2nd and 🥉 3rd</span><b>+400 / +250</b></li>
          <li><span>🏅 4th to 10th</span><b>+100</b></li>
        </ul>
        <h3 style={{ margin: '1rem 0 .5rem' }}>Spend them soon</h3>
        <div className="fx-store">
          <div className="fx-tile"><span>🎟️</span>Event entry<small>LOCKED · SOON</small></div>
          <div className="fx-tile"><span>🏆</span>Competition prizes<small>LOCKED · SOON</small></div>
          <div className="fx-tile"><span>🎁</span>Ground Zero rewards<small>LOCKED · SOON</small></div>
        </div>
        <p className="muted" style={{ margin: '.8rem 0 0' }}>Coins will work in upcoming events and competitions. Save them up!</p>
      </section>

      <section className="fx-box g">
        <h2>👑 Coin kings</h2>
        {rich.top.length === 0 ? <p className="muted">Nobody has coins yet. Be the first to register!</p> : (
          <table className="fx-tbl">
            <thead><tr><th>#</th><th>Player</th><th className="n">Coins</th></tr></thead>
            <tbody>{rich.top.map((r, i) => (
              <tr key={r.name} className={me && me.name === r.name ? 'me' : ''}>
                <td><span className={`fx-rank${i < 3 ? ` r${i + 1}` : ''}`}>{i + 1}</span></td>
                <td><span className="fx-pl"><Avatar u={r} size={34} />{r.name}</span></td>
                <td className="n fx-pts" style={{ color: '#fde047' }}>🪙 {r.coins}</td>
              </tr>))}</tbody>
          </table>
        )}
        <p className="muted" style={{ margin: '.6rem 0 0' }}>{rich.total} player{rich.total === 1 ? '' : 's'} in the game</p>
      </section>

      <section className="fx-box p">
        <h2>🏆 Overall ranking</h2>
        {board.rows.length === 0 ? <p className="muted">No points yet. The ranking starts when the first match begins.</p> : (
          <table className="fx-tbl">
            <thead><tr><th>#</th><th>Player</th><th className="n">Matches</th><th className="n">Points</th></tr></thead>
            <tbody>{board.rows.slice(0, 25).map((r, i) => (
              <tr key={r.name} className={me && me.name === r.name ? 'me' : ''}>
                <td><span className={`fx-rank${i < 3 ? ` r${i + 1}` : ''}`}>{i + 1}</span></td>
                <td><span className="fx-pl"><Avatar u={r} size={34} />{r.name}</span></td><td className="n">{r.matches}</td><td className="n fx-pts">{r.total}</td>
              </tr>))}</tbody>
          </table>
        )}
      </section>

      <details className="fx-box y fx-rules">
        <summary>📖 How to play and how points work</summary>
        <p className="muted" style={{ margin: '.6rem 0 0' }}>Cricket: pick {NEED.cricket} players (max {MAXTEAM.cricket} from one team). Volleyball: pick {NEED.volley} players (max {MAXTEAM.volley} from one team). Choose a <b>Captain (2x points)</b> and a <b>Vice-captain (1.5x points)</b>. You can change your team until the match starts.</p>
        <h3 style={{ margin: '.8rem 0 0' }}>🏏 Cricket points</h3>
        <table><tbody>{CRICKET_RULES.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
        <h3 style={{ margin: '.8rem 0 0' }}>🏐 Volleyball points</h3>
        <table><tbody>{VOLLEY_RULES.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
        <h3 style={{ margin: '.8rem 0 0' }}>🪙 Coins from your players</h3>
        <p className="muted" style={{ margin: '.3rem 0 0' }}>After the match, each of your players earns you coins for what he did. Captain gives 2x and Vice-captain 1.5x.</p>
        <table><tbody>{COIN_RATES.map(([k, v, l]) => <tr key={k}><td>{l}</td><td>+{v}</td></tr>)}{COIN_BONUS.map(([k, v, l]) => <tr key={k}><td>{l} bonus</td><td>+{v}</td></tr>)}</tbody></table>
      </details>
    </main>
  );
}
