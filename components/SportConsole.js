'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { engineFor, validateEvent, minuteNow } from '@/lib/sportEngine';
import { addSportEvent, undoSportEvent } from '@/app/admin/sport-actions';
import SportBoard from './SportBoard';

const CSS = `
.sc-btns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.8rem;margin:.6rem 0}
.sc-pt{--c:#F472B6;position:relative;min-height:112px;border:0;border-radius:22px;cursor:pointer;color:#04121C;font-weight:900;text-transform:uppercase;letter-spacing:.04em;background:linear-gradient(180deg,#fff9,var(--c) 45%);box-shadow:0 0 24px var(--c),0 6px 0 #0007;-webkit-tap-highlight-color:transparent;transition:transform .08s}
.sc-pt.b{--c:#22D3EE}
.sc-pt:active{transform:translateY(4px) scale(.97)}
.sc-pt b{display:block;font:400 2.6rem/1 var(--font-head,Impact),Impact,sans-serif}
.sc-pt span{display:block;margin-top:.2rem;font-size:.95rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 .4rem}
.sc-phase{display:block;width:100%;margin:.6rem 0;padding:1rem;border:0;border-radius:18px;cursor:pointer;font-weight:900;font-size:1.1rem;letter-spacing:.06em;text-transform:uppercase;color:#FDF2F8;background:linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 24px rgba(168,85,247,.55),0 5px 0 #4C1D95}
.sc-phase:active{transform:translateY(3px)}
.sc-h{margin:.9rem 0 .3rem;font-size:.78rem;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#8FB8D0}
.sc-small{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem}
.sc-small.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.sc-chip{--c:#22D3EE;padding:.75rem .3rem;border-radius:14px;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 14%,#0B1020);color:var(--c);font-weight:900;cursor:pointer;font-size:.95rem;-webkit-tap-highlight-color:transparent}
.sc-chip.a{--c:#F472B6}.sc-chip.b{--c:#22D3EE}.sc-chip.g{--c:#4ADE80}.sc-chip.o{--c:#FB923C}.sc-chip.r{--c:#FF2E63}.sc-chip.v{--c:#C084FC}
.sc-chip.on{background:var(--c);color:#04121C}
.sc-chip:active{transform:scale(.95)}
.sc-row{display:flex;gap:.6rem;flex-wrap:wrap;margin:.7rem 0}
.sc-undo{padding:.8rem 1.4rem;border-radius:14px;border:2px solid #FB923C;background:rgba(251,146,60,.12);color:#FB923C;font-weight:900;cursor:pointer}
.sc-undo:disabled{opacity:.4}
.sc-err{margin:.6rem 0;padding:.6rem 1rem;border-radius:12px;border:2px solid #FF2E63;background:rgba(255,46,99,.12);color:#FFB3C4;font-weight:700}
.sc-done{margin:.8rem 0;padding:1rem;border-radius:16px;border:2px solid #4ADE80;background:rgba(74,222,128,.1);text-align:center;font-weight:800}
.sc-back{position:fixed;inset:0;z-index:80;background:rgba(2,6,23,.82);display:flex;align-items:flex-end;justify-content:center}
.sc-sheet{width:100%;max-width:560px;max-height:82vh;overflow:auto;padding:1rem 1rem 1.4rem;border-radius:24px 24px 0 0;background:#0B1020;border:2px solid var(--c,#C084FC);border-bottom:0;box-shadow:0 -10px 40px rgba(168,85,247,.4)}
.sc-sheet h3{margin:.1rem 0 .6rem;font-size:1.2rem}
.sc-players{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.5rem;margin-top:.6rem}
.sc-players button{padding:.8rem .5rem;border-radius:12px;border:1.5px solid #ffffff33;background:#141a2e;color:#E0F2FE;font-weight:800;cursor:pointer;text-align:left}
.sc-players button:active{transform:scale(.96)}
.sc-players .skip{grid-column:1/-1;text-align:center;color:#8FB8D0}
`;

const NEXT = { pre: ['kickoff', '▶ Kick off'], h1: ['halftime', '⏸ Half time'], ht: ['secondhalf', '▶ Start 2nd half'], h2: ['fulltime', '🏁 Full time'] };
const NEXT_KAB = { pre: ['kickoff', '▶ Start match'], h1: ['halftime', '⏸ Half time'], ht: ['secondhalf', '▶ Start 2nd half'], h2: ['fulltime', '🏁 Full time'] };
const other = (s) => (s === 'a' ? 'b' : 'a');

// Admin scoring console. Taps show instantly and are saved in order in the background.
export default function SportConsole({ matchId, sport, initialEvents, teamA, teamB, squads }) {
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);
  const [msg, setMsg] = useState('');
  const [sheet, setSheet] = useState(null); // { kind: 'goal' | 'card', side, type }
  const [bonus, setBonus] = useState(false);
  const [swap, setSwap] = useState(false);
  const chain = useRef(Promise.resolve());
  const engine = engineFor(sport);
  if (!engine) return <p className="muted">This sport is not available yet.</p>;
  const st = engine(events);
  const started = events.some((e) => e.kind !== 'cfg');
  const status = st.done ? 'completed' : started ? 'live' : 'scheduled';
  const names = Object.fromEntries([...(squads?.a || []), ...(squads?.b || [])].map((p) => [p.id, p.name]));
  const team = (s) => (s === 'a' ? teamA : teamB);

  function send(ev) {
    const bad = validateEvent(sport, st, ev);
    if (bad) { setMsg(bad); return; }
    navigator.vibrate?.(15);
    setMsg('');
    const nowIso = new Date().toISOString();
    const temp = { seq: Math.max(0, ...events.map((e) => e.seq)) + 1, created_at: nowIso, kind: ev.kind, side: ev.side || null, player_id: ev.playerId || null, note: ev.note || null, value: ev.value ?? 0 };
    if (sport === 'badminton') { temp.kind = 'point'; temp.value = 1; }
    if (sport === 'football' && (ev.kind === 'goal' || ev.kind === 'card')) temp.value = minuteNow(st, Date.now());
    if (sport === 'kabaddi' && ev.kind === 'allout') temp.value = 2;
    if (sport === 'kabaddi' && ev.kind === 'tech') temp.value = 1;
    setEvents((e) => [...e, temp]);
    setSwap(false);
    chain.current = chain.current.then(async () => {
      const r = await addSportEvent({ matchId, ...ev });
      if (r?.error) { setEvents((e) => e.filter((x) => x !== temp)); setMsg(r.error); router.refresh(); }
    });
  }

  function undo() {
    const last = [...events].filter((e) => e.kind !== 'cfg').sort((a, b) => b.seq - a.seq)[0];
    if (!last) return;
    navigator.vibrate?.(30);
    setMsg('');
    setEvents((e) => e.filter((x) => x !== last));
    chain.current = chain.current.then(async () => {
      const r = await undoSportEvent({ matchId });
      if (r?.error) { setMsg(r.error); router.refresh(); }
    });
  }

  const nextStep = (sport === 'kabaddi' ? NEXT_KAB : NEXT)[st.phase];
  const phaseBtn = !st.done && nextStep && (
    <button type="button" className="sc-phase" onClick={() => send({ kind: 'clock', note: nextStep[0] })}>{nextStep[1]}</button>
  );

  function pick(playerId) {
    send({ kind: sheet.kind, side: sheet.side, playerId: playerId || null, note: sheet.kind === 'card' ? sheet.type : sheet.type === 'normal' ? null : sheet.type });
    setSheet(null);
  }

  let controls = null;
  if (sport === 'badminton') {
    controls = !st.winner && (
      <div className="sc-btns">
        <button type="button" className="sc-pt" onClick={() => send({ kind: 'point', side: 'a' })}><b>+1</b><span>{teamA.name}</span></button>
        <button type="button" className="sc-pt b" onClick={() => send({ kind: 'point', side: 'b' })}><b>+1</b><span>{teamB.name}</span></button>
      </div>
    );
  }
  if (sport === 'football' && !st.done) {
    const play = st.phase === 'h1' || st.phase === 'h2';
    controls = (
      <>
        {phaseBtn}
        {play && (
          <div className="sc-btns">
            <button type="button" className="sc-pt" onClick={() => setSheet({ kind: 'goal', side: 'a', type: 'normal' })}><b>⚽</b><span>Goal {teamA.name}</span></button>
            <button type="button" className="sc-pt b" onClick={() => setSheet({ kind: 'goal', side: 'b', type: 'normal' })}><b>⚽</b><span>Goal {teamB.name}</span></button>
          </div>
        )}
        {(play || st.phase === 'ht') && (
          <>
            <div className="sc-h">Cards</div>
            <div className="sc-small">
              <button type="button" className="sc-chip a" onClick={() => setSheet({ kind: 'card', side: 'a', type: 'y' })}>🟨 {teamA.name}</button>
              <button type="button" className="sc-chip a" onClick={() => setSheet({ kind: 'card', side: 'a', type: 'r' })}>🟥 {teamA.name}</button>
              <button type="button" className="sc-chip b" onClick={() => setSheet({ kind: 'card', side: 'b', type: 'y' })}>🟨 {teamB.name}</button>
              <button type="button" className="sc-chip b" onClick={() => setSheet({ kind: 'card', side: 'b', type: 'r' })}>🟥 {teamB.name}</button>
            </div>
          </>
        )}
        {st.phase === 'pso' && (
          <>
            <div className="sc-h">Penalty shootout: {team(st.pso.next).name} to kick</div>
            <div className="sc-small two">
              <button type="button" className="sc-chip g" onClick={() => send({ kind: 'pso', side: st.pso.next, value: 1 })}>✅ Scored</button>
              <button type="button" className="sc-chip r" onClick={() => send({ kind: 'pso', side: st.pso.next, value: 0 })}>❌ Missed</button>
            </div>
          </>
        )}
      </>
    );
  }
  if (sport === 'kabaddi' && !st.done) {
    const play = st.phase === 'h1' || st.phase === 'h2';
    const raider = swap ? other(st.raider) : st.raider;
    const def = other(raider);
    controls = (
      <>
        {phaseBtn}
        {play && (
          <>
            <div className="sc-h">🏃 Raiding: {team(raider).name}</div>
            <div className="sc-row" style={{ margin: '.2rem 0' }}>
              <button type="button" className="sc-chip v" onClick={() => setSwap((x) => !x)}>⇄ Change raider</button>
              <button type="button" className={`sc-chip o${bonus ? ' on' : ''}`} onClick={() => setBonus((x) => !x)}>🎁 Bonus point {bonus ? 'ON' : 'off'}</button>
            </div>
            <div className="sc-small">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button key={n} type="button" className={`sc-chip ${raider}`} onClick={() => { send({ kind: 'raid', side: raider, value: n, note: bonus ? 'bonus' : null }); setBonus(false); }}>{n === 0 ? 'Empty' : `+${n}`}</button>
              ))}
            </div>
            <div className="sc-h">Defence: {team(def).name}</div>
            <div className="sc-small two">
              <button type="button" className={`sc-chip ${def}`} onClick={() => send({ kind: 'tackle', side: def, value: 1 })}>🛡️ Tackle +1</button>
              <button type="button" className={`sc-chip ${def}`} onClick={() => send({ kind: 'tackle', side: def, value: 2 })}>💪 Super tackle +2</button>
            </div>
            <div className="sc-h">All out and technical</div>
            <div className="sc-small two">
              <button type="button" className="sc-chip a" onClick={() => send({ kind: 'allout', side: 'a' })}>🔥 All out: {teamA.name} +2</button>
              <button type="button" className="sc-chip b" onClick={() => send({ kind: 'allout', side: 'b' })}>🔥 All out: {teamB.name} +2</button>
              <button type="button" className="sc-chip a" onClick={() => send({ kind: 'tech', side: 'a' })}>Technical +1 {teamA.name}</button>
              <button type="button" className="sc-chip b" onClick={() => send({ kind: 'tech', side: 'b' })}>Technical +1 {teamB.name}</button>
            </div>
          </>
        )}
      </>
    );
  }

  const squadFor = sheet && (sheet.type === 'og' ? other(sheet.side) : sheet.side);
  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <SportBoard sport={sport} events={events} teamA={teamA} teamB={teamB} status={status} names={names} />
      {msg && <div className="sc-err">{msg}</div>}
      {st.done && <div className="sc-done">🏁 Match finished. Use Undo if the last entry was a mistake.</div>}
      {controls}
      <div className="sc-row"><button type="button" className="sc-undo" onClick={undo} disabled={!started}>↩ Undo last</button></div>
      {sheet && (
        <div className="sc-back" onClick={() => setSheet(null)}>
          <div className="sc-sheet" style={{ '--c': sheet.side === 'a' ? '#F472B6' : '#22D3EE' }} onClick={(e) => e.stopPropagation()}>
            <h3>{sheet.kind === 'goal' ? '⚽ Goal' : sheet.type === 'r' ? '🟥 Red card' : '🟨 Yellow card'}: {team(sheet.side).name}</h3>
            {sheet.kind === 'goal' && (
              <div className="sc-small">
                {[['normal', 'Normal', 'g'], ['pen', 'Penalty', 'o'], ['og', 'Own goal', 'r']].map(([k, label, c]) => (
                  <button key={k} type="button" className={`sc-chip ${c}${sheet.type === k ? ' on' : ''}`} onClick={() => setSheet({ ...sheet, type: k })}>{label}</button>
                ))}
              </div>
            )}
            <div className="sc-h">{sheet.type === 'og' ? `Own goal by (${team(other(sheet.side)).name})` : 'Who?'}</div>
            <div className="sc-players">
              {(squads?.[squadFor] || []).map((p) => <button key={p.id} type="button" onClick={() => pick(p.id)}>{p.name}</button>)}
              <button type="button" className="skip" onClick={() => pick(null)}>Skip (not sure)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
