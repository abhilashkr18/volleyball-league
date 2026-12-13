import { useMemo, useState } from 'react';
import { C, Panel, S, Empty } from './ui';
import WagonField, { RUN_COLOR, SLICE_NAMES, sliceTotals } from './WagonField';

const chip = (on) => ({
  padding: '.4rem .9rem', borderRadius: 999, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: 'none', fontSize: '.85rem',
  background: on ? C.cyan : 'transparent', color: on ? '#06202c' : C.text, border: `2px solid ${C.cyan}`,
});

// Wagon wheel tab: where every shot went, for a team or for one batter.
export default function WagonTab({ ctx }) {
  const { balls, name, teams, first, second } = ctx;
  const [inn, setInn] = useState(0);
  const [who, setWho] = useState('');
  const [mode, setMode] = useState('lines');

  const tagged = useMemo(() => balls.filter((b) => b.wagon_x != null && b.wagon_y != null && b.extra_type !== 'wide'), [balls]);
  const innBalls = tagged.filter((b) => !inn || b.innings === inn);
  const batters = useMemo(() => {
    const m = new Map();
    innBalls.forEach((b) => m.set(S(b.striker_id), (m.get(S(b.striker_id)) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [innBalls]);
  const shown = innBalls.filter((b) => !who || S(b.striker_id) === who);
  const shots = shown.map((b) => ({ x: Number(b.wagon_x), y: Number(b.wagon_y), runs: b.runs_bat || 0 }));
  const total = shots.reduce((t, s) => t + s.runs, 0);
  const count = (r) => shots.filter((s) => (r === 3 ? s.runs === 3 || s.runs === 5 : s.runs === r)).length;
  const zones = sliceTotals(shots);
  const best = zones.map((z, k) => ({ ...z, k })).sort((a, b) => b.runs - a.runs)[0];

  if (!tagged.length) {
    return <Panel title="Wagon wheel"><Empty>No shots marked yet. The scorer taps the field in the scoring console after a shot, and the wheel fills up here.</Empty></Panel>;
  }
  return (
    <div>
      <div style={{ display: 'flex', gap: '.4rem', overflowX: 'auto', marginTop: '1rem' }}>
        <button type="button" onClick={() => { setInn(0); setWho(''); }} style={chip(!inn)}>Both innings</button>
        {[1, 2].map((n) => (
          <button key={n} type="button" onClick={() => { setInn(n); setWho(''); }} style={chip(inn === n)}>{teams[S(n === 1 ? first : second)]?.name || `Innings ${n}`}</button>
        ))}
      </div>
      <Panel title="Wagon wheel" right={<span style={{ color: C.muted, fontSize: '.85rem' }}>{shots.length} shots marked</span>}>
        <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginBottom: '.7rem' }}>
          <button type="button" onClick={() => setWho('')} style={chip(!who)}>All batters</button>
          {batters.map(([id, n]) => (<button key={id} type="button" onClick={() => setWho(id)} style={chip(who === id)}>{name(id)} · {n}</button>))}
        </div>
        <div style={{ display: 'flex', gap: '.4rem', justifyContent: 'center', marginBottom: '.5rem' }}>
          <button type="button" onClick={() => setMode('lines')} style={chip(mode === 'lines')}>Shots</button>
          <button type="button" onClick={() => setMode('zones')} style={chip(mode === 'zones')}>Zones</button>
        </div>
        <WagonField shots={shots} mode={mode} size={340} label="Wagon wheel" />
        <div style={{ display: 'flex', gap: '.7rem', flexWrap: 'wrap', justifyContent: 'center', margin: '.7rem 0 0', fontSize: '.82rem', color: C.muted }}>
          {[[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6']].map(([r, l]) => (<span key={r}><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 99, background: RUN_COLOR[r], marginRight: 4 }} />{l}</span>))}
        </div>
        <p style={{ textAlign: 'center', color: C.muted, fontSize: '.8rem', margin: '.3rem 0 0' }}>Straight down the ground is at the top.</p>
      </Panel>
      <Panel title="Scoring areas">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(90px,1fr))', gap: '.5rem' }}>
          {[['Runs', total], ['1s', count(1)], ['2s', count(2)], ['4s', count(4)], ['6s', count(6)]].map(([l, v]) => (
            <div key={l} style={{ background: 'rgba(34,211,238,.07)', border: `1px solid ${C.line}`, borderRadius: 14, padding: '.6rem .3rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: C.cyan, lineHeight: 1.1 }}>{v}</div>
              <div style={{ fontSize: '.75rem', color: C.muted }}>{l}</div>
            </div>
          ))}
        </div>
        {best && best.runs > 0 && <p style={{ margin: '.8rem 0 0' }}>Most runs: <b style={{ color: C.cyan }}>{SLICE_NAMES[best.k]}</b> ({best.runs} runs from {best.n} {best.n === 1 ? 'ball' : 'balls'}).</p>}
      </Panel>
    </div>
  );
}
