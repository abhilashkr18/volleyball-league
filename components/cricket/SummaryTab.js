import { useMemo } from 'react';
import { oversText } from '@/lib/cricket';
import { overByOver, superstar } from '@/lib/cricketStats';
import { C, Panel, Stat, ballChip, S, TEAM_COLORS, Empty } from './ui';

function Worm({ lines }) {
  const W = 320, H = 130, pad = 22;
  const maxO = Math.max(1, ...lines.map((l) => l.pts.length));
  const maxR = Math.max(10, ...lines.map((l) => l.pts.at(-1)?.y || 0));
  const x = (i) => pad + (i * (W - pad * 2)) / maxO;
  const y = (v) => H - pad - (v * (H - pad * 2)) / maxR;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Runs by over">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke={C.line} />
      <line x1={pad} y1={pad} x2={pad} y2={H - pad} stroke={C.line} />
      <text x={pad - 4} y={pad + 4} fontSize="9" fill={C.muted} textAnchor="end">{maxR}</text>
      <text x={W - pad} y={H - 6} fontSize="9" fill={C.muted} textAnchor="end">{maxO} ov</text>
      {lines.map((l) => {
        const pts = [[0, 0], ...l.pts.map((p, i) => [i + 1, p.y])];
        return (
          <g key={l.label}>
            <polyline fill="none" stroke={l.color} strokeWidth="3" strokeLinejoin="round" points={pts.map(([i, v]) => `${x(i)},${y(v)}`).join(' ')} />
            {l.pts.map((p, i) => p.w > 0 && <circle key={i} cx={x(i + 1)} cy={y(p.y)} r="4" fill={C.red} stroke="#fff" strokeWidth="1" />)}
          </g>
        );
      })}
    </svg>
  );
}

export default function SummaryTab({ ctx }) {
  const { match, balls, st, name, teams, first, second, live } = ctx;
  const cur = st.current === 1 ? st.innings1 : st.innings2;
  const lines = useMemo(() => [
    { label: 1, tid: first, n: 1 }, { label: 2, tid: second, n: 2 },
  ].map((l, i) => ({ ...l, color: TEAM_COLORS[i], pts: overByOver(match, balls, l.n).map((o) => ({ y: o.total, w: o.wickets })) })).filter((l) => l.pts.length), [match, balls, first, second]);
  const star = useMemo(() => (st.result ? superstar(match, balls, name) : null), [match, balls, st.result, name]);
  const top = (s) => {
    if (!s) return null;
    const b = Object.values(s.batters).sort((a, c) => c.runs - a.runs)[0];
    const w = Object.values(s.bowlers).sort((a, c) => c.wickets - a.wickets || a.runs - c.runs)[0];
    return { b, w };
  };
  const t1 = top(st.innings1), t2 = top(st.innings2);
  const bw = live && cur?.bowler ? cur.bowlers[cur.bowler] : null;

  return (
    <div>
      {live && cur && balls.length > 0 && (
        <Panel title="Right now">
          <div style={{ display: 'grid', gap: '.4rem' }}>
            {[cur.striker, cur.nonStriker].filter(Boolean).map((id) => {
              const b = cur.batters[id];
              return <div key={S(id)} style={{ display: 'flex', justifyContent: 'space-between' }}><span>🏏 <b>{name(id)}</b>{S(id) === S(cur.striker) ? ' *' : ''}</span><span><b style={{ color: C.cyan }}>{b?.runs ?? 0}</b> ({b?.balls ?? 0})</span></div>;
            })}
            {bw && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>⚾ <b>{name(cur.bowler)}</b></span><span>{bw.wickets}-{bw.runs} ({oversText(bw.legal)})</span></div>}
          </div>
          {cur.overBalls.length > 0 && (
            <div style={{ display: 'flex', gap: '.35rem', flexWrap: 'wrap', marginTop: '.8rem', alignItems: 'center' }}>
              <span style={{ color: C.muted, fontSize: '.85rem' }}>This over</span>
              {cur.overBalls.map((t, i) => <span key={i} style={ballChip(t)}>{t}</span>)}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '.5rem', marginTop: '.8rem' }}>
            <Stat value={cur.runRate} label="Run rate" />
            <Stat value={`${cur.partnership.runs}`} label={`Partnership (${cur.partnership.balls}b)`} color={C.violet} />
            <Stat value={st.innings2 && st.requiredRate != null ? st.requiredRate : cur.extras.total} label={st.innings2 && st.requiredRate != null ? 'Required rate' : 'Extras'} color={C.pink} />
          </div>
        </Panel>
      )}

      {star?.playerOfMatch && (
        <Panel title="🏆 Player of the Match">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.6rem' }}>
            <b style={{ fontSize: '1.3rem', overflowWrap: 'anywhere' }}>{star.playerOfMatch.name}</b>
            <b style={{ color: C.cyan, fontSize: '1.3rem' }}>{star.playerOfMatch.total} pts</b>
          </div>
          <p style={{ color: C.muted, margin: '.3rem 0 0' }}>
            {star.playerOfMatch.runs > 0 && `${star.playerOfMatch.runs} runs (${star.playerOfMatch.balls})`}
            {star.playerOfMatch.runs > 0 && star.playerOfMatch.wickets > 0 && ' · '}
            {star.playerOfMatch.wickets > 0 && `${star.playerOfMatch.wickets} wicket${star.playerOfMatch.wickets === 1 ? '' : 's'}`}
            {star.playerOfMatch.catches + star.playerOfMatch.runouts + star.playerOfMatch.stumpings > 0 && ` · ${star.playerOfMatch.catches + star.playerOfMatch.runouts + star.playerOfMatch.stumpings} in the field`}
          </p>
        </Panel>
      )}

      <Panel title="Runs by over" right={<span style={{ color: C.muted, fontSize: '.8rem' }}>● wicket</span>}>
        {lines.length ? (
          <>
            <Worm lines={lines} />
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '.4rem' }}>
              {lines.map((l) => <span key={l.label} style={{ color: l.color, fontWeight: 700 }}>━ {teams[S(l.tid)]?.name}</span>)}
            </div>
          </>
        ) : <Empty>The chart appears after the first over.</Empty>}
      </Panel>

      {(t1?.b || t2?.b) && (
        <Panel title="Top performers">
          {[[first, t1], [second, t2]].map(([tid, t]) => t?.b && (
            <div key={S(tid)} style={{ borderTop: `1px solid ${C.line}55`, padding: '.6rem 0' }}>
              <b style={{ color: C.cyan }}>{teams[S(tid)]?.name}</b>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '.3rem' }}><span>🏏 {name(t.b.player_id)}</span><b>{t.b.runs} ({t.b.balls})</b></div>
              {t.w && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: C.muted }}>⚾ Best bowler: {name(t.w.player_id)}</span><b>{t.w.wickets}-{t.w.runs}</b></div>}
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}
