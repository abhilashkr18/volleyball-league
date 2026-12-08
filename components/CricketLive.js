'use client';
import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { matchState, oversText } from '@/lib/cricket';

const S = (x) => (x == null ? '' : String(x));
const th = { padding: '.4rem .3rem', textAlign: 'right', color: 'var(--muted)', fontWeight: 600, fontSize: '.85rem' };
const thl = { ...th, textAlign: 'left' };
const td = { padding: '.45rem .3rem', textAlign: 'right', borderTop: '1px solid var(--line)' };
const tdl = { ...td, textAlign: 'left' };
const chipStyle = (t) => ({
  minWidth: 34, height: 34, padding: '0 .35rem', borderRadius: 999, display: 'inline-grid', placeItems: 'center', fontWeight: 800, fontSize: '.85rem',
  background: t.includes('W') ? '#b3261e' : t === '4' || t === '6' ? 'var(--or)' : 'var(--panel2)',
  color: t.includes('W') ? '#fff' : t === '4' || t === '6' ? '#000' : 'var(--text)', border: '1px solid var(--line)',
});

function Logo({ t, size = 64 }) {
  const s = { width: size, height: size, borderRadius: 14, border: '2px solid var(--or)', flex: 'none', objectFit: 'cover', display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontWeight: 800, fontSize: size / 2.5 };
  return t.logo_url ? <img src={t.logo_url} alt={t.name} style={s} /> : <span style={s}>{t.name[0]}</span>;
}

export default function CricketLive({ match, initialBalls, names, teamA, teamB }) {
  const [sb] = useState(() => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
  const [balls, setBalls] = useState(initialBalls);
  const [status, setStatus] = useState(match.status);

  useEffect(() => {
    if (status === 'completed') return undefined;
    let alive = true;
    const load = async () => {
      const [{ data: b }, { data: m }] = await Promise.all([
        sb.from('cricket_balls').select('*').eq('match_id', match.id).order('innings').order('seq'),
        sb.from('matches').select('status').eq('id', match.id).maybeSingle(),
      ]);
      if (!alive) return;
      if (b) setBalls(b);
      if (m) setStatus(m.status);
    };
    let t;
    const soon = () => { clearTimeout(t); t = setTimeout(load, 300); };
    const ch = sb.channel(`cricket-${match.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cricket_balls', filter: `match_id=eq.${match.id}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${match.id}` }, soon)
      .subscribe();
    const poll = setInterval(load, 5000);
    return () => { alive = false; clearTimeout(t); clearInterval(poll); sb.removeChannel(ch); };
  }, [sb, match.id, status]);

  const name = (id) => names[S(id)] || 'Player';
  const teams = { [S(teamA.id)]: teamA, [S(teamB.id)]: teamB };
  const hasToss = match.toss_winner_team_id && match.cr_toss_choice;
  const tw = S(match.toss_winner_team_id);
  const other = tw === S(teamA.id) ? S(teamB.id) : S(teamA.id);
  const first = hasToss ? (match.cr_toss_choice === 'bat' ? tw : other) : S(teamA.id);
  const second = first === S(teamA.id) ? S(teamB.id) : S(teamA.id);

  const st = matchState(match, balls);
  const started = balls.length > 0;
  const inn = st.current;
  const cur = inn === 1 ? st.innings1 : st.innings2;
  const live = status === 'live' && !st.result;

  const scoreOf = (tid) => {
    if (tid === first && started) return st.innings1;
    if (tid === second && st.innings2) return st.innings2;
    return null;
  };

  const howOut = (b) => {
    if (!b.out) return 'not out';
    const bw = name(b.bowler_id), f = b.fielder_id ? name(b.fielder_id) : null;
    switch (b.how) {
      case 'bowled': return `b ${bw}`;
      case 'caught': return f ? (S(b.fielder_id) === S(b.bowler_id) ? `c & b ${bw}` : `c ${f} b ${bw}`) : `c ? b ${bw}`;
      case 'lbw': return `lbw b ${bw}`;
      case 'run out': return f ? `run out (${f})` : 'run out';
      case 'stumped': return `st ${f || '?'} b ${bw}`;
      case 'hit wicket': return `hit wicket b ${bw}`;
      default: return b.how || 'out';
    }
  };

  const Card = ({ s, tid, title }) => {
    const bats = Object.values(s.batters).sort((a, b) => a.order - b.order);
    const bowls = Object.values(s.bowlers).sort((a, b) => a.order - b.order);
    const e = s.extras;
    return (
      <section className="box" style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '.5rem', flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0 }}>{title}: {teams[tid]?.name}</h3>
          <b style={{ fontSize: '1.2rem' }}>{s.runs}/{s.wickets} <span className="muted" style={{ fontSize: '.9rem' }}>({s.overs} ov)</span></b>
        </div>
        <div style={{ overflowX: 'auto', marginTop: '.6rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 420 }}>
            <thead><tr><th style={thl}>Batting</th><th style={th}>R</th><th style={th}>B</th><th style={th}>4s</th><th style={th}>6s</th><th style={th}>SR</th></tr></thead>
            <tbody>
              {bats.map((b) => (
                <tr key={S(b.player_id)}>
                  <td style={tdl}><b>{name(b.player_id)}</b>{live && s === cur && S(b.player_id) === S(cur.striker) ? ' *' : ''}<br /><span className="muted" style={{ fontSize: '.8rem' }}>{howOut(b)}</span></td>
                  <td style={td}><b>{b.runs}</b></td><td style={td}>{b.balls}</td><td style={td}>{b.fours}</td><td style={td}>{b.sixes}</td>
                  <td style={td}>{b.balls ? ((b.runs * 100) / b.balls).toFixed(1) : '0.0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ margin: '.6rem 0' }}>Extras {e.total} (wd {e.wide}, nb {e.noball}, b {e.bye}, lb {e.legbye}) · Run rate {s.runRate}</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 420 }}>
            <thead><tr><th style={thl}>Bowling</th><th style={th}>O</th><th style={th}>M</th><th style={th}>R</th><th style={th}>W</th><th style={th}>Econ</th></tr></thead>
            <tbody>
              {bowls.map((b) => (
                <tr key={S(b.player_id)}>
                  <td style={tdl}><b>{name(b.player_id)}</b></td><td style={td}>{oversText(b.legal)}</td><td style={td}>{b.maidens}</td><td style={td}>{b.runs}</td><td style={td}><b>{b.wickets}</b></td>
                  <td style={td}>{b.legal ? ((b.runs * 6) / b.legal).toFixed(2) : '0.00'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {s.fallOfWickets.length > 0 && (
          <p className="muted" style={{ margin: '.6rem 0 0', fontSize: '.85rem' }}>
            Fall of wickets: {s.fallOfWickets.map((f) => `${f.runs}-${f.wicket} (${name(f.player_id)}, ${f.overs})`).join(' · ')}
          </p>
        )}
      </section>
    );
  };

  const result = st.result
    ? st.result.by === 'tie' ? 'Match tied' : `${teams[S(st.result.winner)]?.name} won by ${st.result.margin} ${st.result.by === 'runs' ? 'run' : 'wicket'}${st.result.margin === 1 ? '' : 's'}`
    : null;
  const bw = cur && cur.bowler ? cur.bowlers[cur.bowler] : null;

  return (
    <div>
      <p style={{ margin: '0 0 .5rem', display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        {live && <span style={{ background: '#d32f2f', color: '#fff', fontWeight: 800, fontSize: '.75rem', padding: '.2rem .6rem', borderRadius: 999 }}>● LIVE</span>}
        <span className="muted">Cricket · {match.cr_overs} overs · {match.cr_players} a side{match.round_label ? ` · ${match.round_label}` : ''}</span>
      </p>

      <div className="box">
        {[teamA, teamB].map((t) => {
          const s = scoreOf(S(t.id));
          return (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '.8rem', padding: '.4rem 0' }}>
              <Logo t={t} size={52} />
              <b style={{ flex: 1, minWidth: 0, fontSize: '1.1rem', overflowWrap: 'anywhere' }}>{t.name}</b>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: '2rem', lineHeight: 1 }}>{s ? `${s.runs}/${s.wickets}` : '–'}</span>
              <span className="muted" style={{ minWidth: 52, textAlign: 'right' }}>{s ? `(${s.overs})` : ''}</span>
            </div>
          );
        })}
        <div style={{ borderTop: '1px solid var(--line)', marginTop: '.5rem', paddingTop: '.6rem', textAlign: 'center' }}>
          {result ? <b style={{ color: 'var(--or)', fontSize: '1.15rem' }}>{result}</b>
            : !started ? <span className="muted">{hasToss ? `${teams[tw]?.name} won the toss and chose to ${match.cr_toss_choice} first.` : 'The match has not started yet.'}</span>
            : inn === 2 ? <b>{teams[second]?.name} need {st.need} run{st.need === 1 ? '' : 's'} from {st.ballsLeft} ball{st.ballsLeft === 1 ? '' : 's'}{st.requiredRate != null ? ` · RRR ${st.requiredRate}` : ''}</b>
            : <span>CRR <b>{cur.runRate}</b>{hasToss ? ` · ${teams[tw]?.name} won the toss` : ''}</span>}
        </div>
      </div>

      {live && cur && started && (
        <section className="box" style={{ marginTop: '1rem' }}>
          <div style={{ display: 'grid', gap: '.3rem' }}>
            {[cur.striker, cur.nonStriker].filter(Boolean).map((id) => {
              const b = cur.batters[id];
              return <div key={S(id)} style={{ display: 'flex', justifyContent: 'space-between' }}><span>🏏 <b>{name(id)}</b>{S(id) === S(cur.striker) ? ' *' : ''}</span><span><b>{b?.runs ?? 0}</b> ({b?.balls ?? 0})</span></div>;
            })}
            {bw && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>⚾ <b>{name(cur.bowler)}</b></span><span>{bw.wickets}-{bw.runs} ({oversText(bw.legal)})</span></div>}
          </div>
          {cur.overBalls.length > 0 && (
            <div style={{ display: 'flex', gap: '.35rem', flexWrap: 'wrap', marginTop: '.7rem', alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: '.85rem' }}>This over</span>
              {cur.overBalls.map((t, i) => <span key={i} style={chipStyle(t)}>{t}</span>)}
            </div>
          )}
        </section>
      )}

      {st.innings2 && st.innings2.legal + Object.keys(st.innings2.batters).length > 0 && <Card s={st.innings2} tid={second} title="2nd innings" />}
      {started && <Card s={st.innings1} tid={first} title="1st innings" />}
    </div>
  );
}
