'use client';
import { useEffect, useRef, useState } from 'react';
import { runSave } from '@/app/academy-actions';

const LABELS = ['30 m', '50 m', '100 m', '200 m', '400 m', '800 m', '1600 m'];
const show = (s) => { const m = Math.floor(s / 60); const r = s - m * 60; return m ? `${m}:${r.toFixed(2).padStart(5, '0')}` : r.toFixed(2); };

// One stopwatch for the whole group: press START, then tap each kid when they finish.
export default function RunTimer({ kids, back, batchId, today }) {
  const [t0, setT0] = useState(null);
  const [now, setNow] = useState(0);
  const [stopped, setStopped] = useState(0);
  const [rec, setRec] = useState({});
  const [label, setLabel] = useState('100 m');
  const [custom, setCustom] = useState('');
  const raf = useRef(null);

  useEffect(() => {
    if (t0 == null) return undefined;
    const tick = () => { setNow(Date.now()); raf.current = setTimeout(tick, 50); };
    tick();
    return () => clearTimeout(raf.current);
  }, [t0]);

  const running = t0 != null;
  const elapsed = running ? Math.max(0, (now - t0) / 1000) : stopped;
  const start = () => { setRec({}); setStopped(0); setT0(Date.now()); setNow(Date.now()); };
  const stop = () => { if (t0 != null) { setStopped((Date.now() - t0) / 1000); setT0(null); } };
  const reset = () => { setT0(null); setStopped(0); setRec({}); };
  const tap = (k) => {
    if (t0 == null) return;
    setRec((r) => { const c = { ...r }; if (c[k] != null) delete c[k]; else c[k] = Math.round(((Date.now() - t0) / 1000) * 100) / 100; return c; });
  };
  const done = Object.entries(rec).map(([k, s]) => ({ k: Number(k), s }));
  const finalLabel = (custom.trim() || label).slice(0, 20);
  const order = [...done].sort((a, b) => a.s - b.s);
  const nameOf = (id) => (kids.find((k) => k.id === id) || {}).name;

  return (
    <div>
      <div style={{ textAlign: 'center', fontSize: '3.2rem', fontWeight: 900, fontVariantNumeric: 'tabular-nums', letterSpacing: '.02em', margin: '.2rem 0 .6rem', color: running ? '#4ADE80' : '#EAF2FF' }}>{show(elapsed)}<small style={{ fontSize: '1rem' }}> s</small></div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '.5rem', marginBottom: '.8rem' }}>
        <button type="button" className="vl-btn" onClick={start} disabled={running}>▶ Start</button>
        <button type="button" className="vl-btn alt" onClick={stop} disabled={!running}>■ Stop</button>
        <button type="button" className="vl-btn line" onClick={reset}>↺</button>
      </div>
      <p className="muted" style={{ margin: '0 0 .4rem' }}>{running ? 'Tap a name the moment that kid finishes. Tap again to undo.' : 'Press Start when the kids start running.'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem' }}>
        {kids.map((k) => (
          <button key={k.id} type="button" onClick={() => tap(k.id)} disabled={!running && rec[k.id] == null}
            style={{ padding: '.9rem .4rem', borderRadius: 14, border: `2px solid ${rec[k.id] != null ? '#4ADE80' : 'rgba(255,255,255,.25)'}`, background: rec[k.id] != null ? 'rgba(74,222,128,.15)' : '#0b1220', color: '#fff', fontWeight: 800, fontSize: '1rem', fontFamily: 'inherit' }}>
            {k.name}<br /><small style={{ fontWeight: 700, color: '#4ADE80' }}>{rec[k.id] != null ? `${show(rec[k.id])} s` : '\u00a0'}</small>
          </button>
        ))}
      </div>

      {order.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <b>Result</b>
          {order.map((r, i) => <div key={r.k} style={{ display: 'flex', justifyContent: 'space-between', padding: '.3rem 0', borderBottom: '1px solid rgba(255,255,255,.1)' }}><span>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} {nameOf(r.k)}</span><b>{show(r.s)} s</b></div>)}
        </div>
      )}

      <form action={runSave} className="vl-form" style={{ marginTop: '1rem' }}>
        <input type="hidden" name="back" value={back} />
        <input type="hidden" name="batch_id" value={batchId} />
        <input type="hidden" name="payload" value={JSON.stringify(done)} />
        <input type="hidden" name="label" value={finalLabel} />
        <label>Distance</label>
        <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', margin: '.3rem 0 .6rem' }}>
          {LABELS.map((l) => (
            <button key={l} type="button" onClick={() => { setLabel(l); setCustom(''); }}
              style={{ padding: '.5rem .8rem', borderRadius: 999, border: `2px solid ${finalLabel === l ? '#38bdf8' : 'rgba(255,255,255,.25)'}`, background: finalLabel === l ? 'rgba(56,189,248,.2)' : 'transparent', color: '#fff', fontWeight: 800, fontFamily: 'inherit' }}>{l}</button>
          ))}
        </div>
        <label>Or write your own (example: 2 laps)</label>
        <input type="text" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={20} placeholder="2 laps" />
        <label>Date</label>
        <input type="date" name="run_date" defaultValue={today} style={{ width: '100%', boxSizing: 'border-box', padding: '.7rem', borderRadius: 12, border: '2px solid rgba(255,255,255,.2)', background: '#0b1220', color: '#fff', fontSize: '1rem', margin: '.2rem 0 .8rem' }} />
        <button className="vl-btn alt" disabled={running || done.length === 0}>Save {done.length} time{done.length === 1 ? '' : 's'}</button>
        {running ? <p className="muted" style={{ margin: '.4rem 0 0' }}>Press Stop before saving.</p> : null}
      </form>
    </div>
  );
}
