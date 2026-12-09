import { useMemo, useState } from 'react';
import { commentary } from '@/lib/cricketStats';
import { C, Panel, ballChip, S, Empty } from './ui';

const FILTERS = [['all', 'All'], ['wicket', 'Wickets'], ['boundary', '4s & 6s'], ['extra', 'Extras']];

export default function BallsTab({ ctx }) {
  const { match, balls, name, teams, first, second } = ctx;
  const [f, setF] = useState('all');
  const [limit, setLimit] = useState(40);
  const all = useMemo(() => commentary(match, balls, name), [match, balls, name]);
  const list = all.filter((c) => f === 'all' || (f === 'wicket' && c.wicket) || (f === 'boundary' && (c.four || c.six)) || (f === 'extra' && c.extra));
  const shown = list.slice(0, limit);
  if (!balls.length) return <Panel><Empty>Ball-by-ball commentary starts with the first ball.</Empty></Panel>;
  return (
    <div>
      <div style={{ display: 'flex', gap: '.4rem', overflowX: 'auto', marginTop: '1rem' }}>
        {FILTERS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => { setF(k); setLimit(40); }} style={{
            padding: '.4rem .9rem', borderRadius: 999, whiteSpace: 'nowrap', fontWeight: 700, boxShadow: 'none',
            background: f === k ? C.cyan : 'transparent', color: f === k ? '#06202c' : C.text, border: `2px solid ${C.cyan}`,
          }}>{l}</button>
        ))}
      </div>
      <Panel>
        {shown.length === 0 && <Empty>Nothing here yet.</Empty>}
        {shown.map((c, i) => (
          <div key={`${c.innings}-${c.seq}`}>
            {(i === 0 || shown[i - 1].innings !== c.innings) && <div style={{ color: C.cyan, fontWeight: 800, padding: '.4rem 0' }}>{teams[S(c.innings === 1 ? first : second)]?.name} innings</div>}
            <div style={{ display: 'flex', gap: '.7rem', alignItems: 'flex-start', padding: '.55rem 0', borderTop: `1px solid ${C.line}55` }}>
              <div style={{ width: 44, flex: 'none' }}>
                <div style={{ color: C.muted, fontSize: '.8rem' }}>{c.over}</div>
                <span style={{ ...ballChip(c.label), marginTop: '.2rem' }}>{c.label}</span>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ color: C.muted, fontSize: '.85rem', overflowWrap: 'anywhere' }}>{c.who}</div>
                <div style={{ fontWeight: c.wicket || c.four || c.six ? 800 : 500, color: c.wicket ? C.red : c.six || c.four ? C.cyan : C.text, overflowWrap: 'anywhere' }}>{c.text}</div>
              </div>
            </div>
          </div>
        ))}
        {list.length > limit && <p style={{ textAlign: 'center', margin: '.8rem 0 0' }}><button type="button" className="btn-line" onClick={() => setLimit(limit + 40)}>Show more</button></p>}
      </Panel>
    </div>
  );
}
