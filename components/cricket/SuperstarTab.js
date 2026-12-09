import { useMemo } from 'react';
import { overByOver, partnerships, runBreakdown } from '@/lib/cricketStats';
import { C, Panel, S, TEAM_COLORS, Empty } from './ui';

function Versus({ label, a, b }) {
  const na = Number(a) || 0, nb = Number(b) || 0, tot = na + nb || 1;
  return (
    <div style={{ padding: '.45rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span style={{ color: TEAM_COLORS[0] }}>{a}</span><span style={{ color: C.muted, fontWeight: 600, fontSize: '.85rem' }}>{label}</span><span style={{ color: TEAM_COLORS[1] }}>{b}</span></div>
      <div style={{ display: 'flex', height: 6, borderRadius: 6, overflow: 'hidden', marginTop: '.25rem', background: C.deep }}>
        <div style={{ width: `${(na / tot) * 100}%`, background: TEAM_COLORS[0] }} />
        <div style={{ width: `${(nb / tot) * 100}%`, background: TEAM_COLORS[1] }} />
      </div>
    </div>
  );
}

function Bars({ rows, color }) {
  const max = Math.max(6, ...rows.map((r) => r.runs));
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120, overflowX: 'auto', paddingTop: 16 }}>
      {rows.map((r) => (
        <div key={r.over} style={{ flex: '1 0 26px', maxWidth: 48, textAlign: 'center' }}>
          <div style={{ fontSize: '.7rem', color: C.muted }}>{r.runs}</div>
          <div style={{ height: Math.max(4, (r.runs / max) * 80), background: color, borderRadius: '6px 6px 0 0', position: 'relative' }}>
            {r.wickets > 0 && <span style={{ position: 'absolute', top: -14, left: 0, right: 0, color: C.red, fontSize: '.7rem', fontWeight: 800 }}>{'W'.repeat(r.wickets)}</span>}
          </div>
          <div style={{ fontSize: '.7rem', color: C.muted }}>{r.over}</div>
        </div>
      ))}
    </div>
  );
}

export default function StatsTab({ ctx }) {
  const { match, balls, st, name, teams, first, second } = ctx;
  const data = useMemo(() => [1, 2].map((n) => ({
    n, rb: runBreakdown(match, balls, n), ov: overByOver(match, balls, n), pt: partnerships(match, balls, n),
  })), [match, balls]);
  if (!balls.length) return <Panel><Empty>Stats appear after the first ball.</Empty></Panel>;
  const [d1, d2] = data;
  const s1 = st.innings1, s2 = st.innings2;
  const tn = (tid) => teams[S(tid)]?.name;
  return (
    <div>
      <Panel title="Team vs team">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span style={{ color: TEAM_COLORS[0] }}>{tn(first)}</span><span style={{ color: TEAM_COLORS[1] }}>{tn(second)}</span></div>
        <Versus label="Runs" a={s1.runs} b={s2?.runs ?? 0} />
        <Versus label="Run rate" a={s1.runRate} b={s2?.runRate ?? 0} />
        <Versus label="Fours" a={d1.rb.fours} b={d2.rb.fours} />
        <Versus label="Sixes" a={d1.rb.sixes} b={d2.rb.sixes} />
        <Versus label="Boundary runs" a={d1.rb.boundaryRuns} b={d2.rb.boundaryRuns} />
        <Versus label="Dot balls" a={d1.rb.dots} b={d2.rb.dots} />
        <Versus label="Extras" a={s1.extras.total} b={s2?.extras.total ?? 0} />
      </Panel>

      {data.map((d, i) => d.ov.length > 0 && (
        <Panel key={d.n} title={`${tn(i === 0 ? first : second)}: runs per over`}>
          <Bars rows={d.ov} color={TEAM_COLORS[i]} />
          <p style={{ color: C.muted, margin: '.6rem 0 0', fontSize: '.85rem' }}>
            1s {d.rb.ones} · 2s {d.rb.twos} · 3s {d.rb.threes} · 4s {d.rb.fours} · 6s {d.rb.sixes} · dots {d.rb.dots} · {d.rb.boundaryPct}% runs from boundaries
          </p>
        </Panel>
      ))}

      {data.map((d, i) => d.pt.length > 0 && (
        <Panel key={`p${d.n}`} title={`${tn(i === 0 ? first : second)}: partnerships`}>
          {d.pt.map((p) => {
            const max = Math.max(...d.pt.map((x) => x.runs), 1);
            return (
              <div key={p.wicket} style={{ padding: '.5rem 0', borderTop: `1px solid ${C.line}55` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem' }}>
                  <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{name(p.a)} <span style={{ color: C.muted }}>{p.byA}({p.ballsA})</span> + {name(p.b)} <span style={{ color: C.muted }}>{p.byB}({p.ballsB})</span></span>
                  <b style={{ color: C.cyan, whiteSpace: 'nowrap' }}>{p.runs} ({p.balls}b){p.ended ? '' : ' *'}</b>
                </div>
                <div style={{ height: 5, borderRadius: 5, background: C.deep, marginTop: '.3rem' }}><div style={{ width: `${(p.runs / max) * 100}%`, height: 5, borderRadius: 5, background: TEAM_COLORS[i] }} /></div>
              </div>
            );
          })}
        </Panel>
      ))}
    </div>
  );
}
