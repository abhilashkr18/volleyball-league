import { useState } from 'react';
import { oversText } from '@/lib/cricket';
import { C, Panel, th, thl, td, tdl, S, Empty } from './ui';

function Card({ ctx, s, tid, n }) {
  const { name, teams, live, st } = ctx;
  const bats = Object.values(s.batters).sort((a, b) => a.order - b.order);
  const bowls = Object.values(s.bowlers).sort((a, b) => a.order - b.order);
  const e = s.extras;
  const cur = st.current === n && live;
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
  return (
    <>
      <Panel title={`${teams[S(tid)]?.name} batting`} right={<b style={{ fontSize: '1.2rem' }}>{s.runs}/{s.wickets} <span style={{ color: C.muted, fontSize: '.9rem' }}>({s.overs} ov)</span></b>}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 400 }}>
            <thead><tr><th style={thl}>Batter</th><th style={th}>R</th><th style={th}>B</th><th style={th}>4s</th><th style={th}>6s</th><th style={th}>SR</th></tr></thead>
            <tbody>
              {bats.map((b) => (
                <tr key={S(b.player_id)}>
                  <td style={tdl}><b>{name(b.player_id)}</b>{cur && S(b.player_id) === S(s.striker) ? ' *' : ''}<br /><span style={{ color: C.muted, fontSize: '.8rem' }}>{howOut(b)}</span></td>
                  <td style={td}><b style={{ color: C.cyan }}>{b.runs}</b></td><td style={td}>{b.balls}</td><td style={td}>{b.fours}</td><td style={td}>{b.sixes}</td>
                  <td style={td}>{b.balls ? ((b.runs * 100) / b.balls).toFixed(1) : '0.0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ color: C.muted, margin: '.7rem 0 0', fontSize: '.9rem' }}>Extras {e.total} (wd {e.wide}, nb {e.noball}, b {e.bye}, lb {e.legbye}) · Run rate {s.runRate}</p>
        {s.fallOfWickets.length > 0 && (
          <p style={{ color: C.muted, margin: '.5rem 0 0', fontSize: '.85rem' }}>Fall of wickets: {s.fallOfWickets.map((f) => `${f.runs}-${f.wicket} (${name(f.player_id)}, ${f.overs})`).join(' · ')}</p>
        )}
      </Panel>
      <Panel title="Bowling">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 400 }}>
            <thead><tr><th style={thl}>Bowler</th><th style={th}>O</th><th style={th}>M</th><th style={th}>R</th><th style={th}>W</th><th style={th}>Econ</th></tr></thead>
            <tbody>
              {bowls.map((b) => (
                <tr key={S(b.player_id)}>
                  <td style={tdl}><b>{name(b.player_id)}</b></td><td style={td}>{oversText(b.legal)}</td><td style={td}>{b.maidens}</td><td style={td}>{b.runs}</td><td style={td}><b style={{ color: C.cyan }}>{b.wickets}</b></td>
                  <td style={td}>{b.legal ? ((b.runs * 6) / b.legal).toFixed(2) : '0.00'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

export default function ScorecardTab({ ctx }) {
  const { st, first, second, teams } = ctx;
  const list = [st.innings1 && { n: 1, tid: first, s: st.innings1 }, st.innings2 && st.innings2.legal + Object.keys(st.innings2.batters).length > 0 && { n: 2, tid: second, s: st.innings2 }].filter(Boolean);
  const [open, setOpen] = useState(list.length ? list[list.length - 1].n : 1);
  if (!list.length) return <Panel><Empty>The scorecard appears after the first ball.</Empty></Panel>;
  const pick = list.find((i) => i.n === open) || list[0];
  return (
    <div>
      {list.length > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem', marginTop: '1rem' }}>
          {list.map((i) => (
            <button key={i.n} type="button" onClick={() => setOpen(i.n)} style={{
              padding: '.6rem .3rem', borderRadius: 12, fontWeight: 700, boxShadow: 'none',
              background: pick.n === i.n ? C.cyan : 'transparent', color: pick.n === i.n ? '#06202c' : C.text, border: `2px solid ${C.cyan}`,
            }}>{teams[S(i.tid)]?.name} {i.s.runs}/{i.s.wickets}</button>
          ))}
        </div>
      )}
      <Card ctx={ctx} s={pick.s} tid={pick.tid} n={pick.n} />
    </div>
  );
}
