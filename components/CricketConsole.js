'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { matchState, oversText, WICKET_KINDS } from '@/lib/cricket';
import { addCricketBall, undoCricketBall } from '@/app/admin/cricket-actions';
import WagonField from '@/components/cricket/WagonField';

const S = (x) => (x == null ? '' : String(x));
const EXTRAS = [['wide', 'Wd'], ['noball', 'NB'], ['bye', 'Bye'], ['legbye', 'LB']];

const btn = { padding: '1rem 0', fontSize: '1.3rem', fontWeight: 700, borderRadius: 10, width: '100%' };
const tbl = { width: '100%', borderCollapse: 'collapse', fontSize: '.95rem' };
const td = { padding: '.3rem .25rem', textAlign: 'right' };
const tdl = { ...td, textAlign: 'left' };

export default function CricketConsole({ match: m, balls, names, teams, compact = false }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState('');
  const [extra, setExtra] = useState(null);
  const [sel, setSel] = useState({ striker: '', non: '', bowler: '' });
  const [swap, setSwap] = useState(false);
  const [wk, setWk] = useState(null);
  const [shot, setShot] = useState(null);
  const [showField, setShowField] = useState(false);

  const name = (id) => names[S(id)] || 'Player';
  const ready = m.toss_winner_team_id && m.cr_toss_choice && (m.cr_xi_a || []).length && (m.cr_xi_b || []).length;
  if (!ready) {
    return <div className="panel"><h2>Not ready yet</h2><p className="muted">Save the toss and pick the playing XI for both teams in Set up, then come back here.</p></div>;
  }

  const tw = S(m.toss_winner_team_id);
  const other = tw === S(m.team_a_id) ? S(m.team_b_id) : S(m.team_a_id);
  const first = m.cr_toss_choice === 'bat' ? tw : other;
  const second = first === S(m.team_a_id) ? S(m.team_b_id) : S(m.team_a_id);
  const xi = (tid) => ((tid === S(m.team_a_id) ? m.cr_xi_a : m.cr_xi_b) || []).map(String);

  const st = matchState(m, balls);
  const inn = st.current;
  const batTeam = inn === 1 ? first : second;
  const bowlTeam = inn === 1 ? second : first;
  const cur = inn === 1 ? st.innings1 : st.innings2;

  const outSet = new Set(cur ? Object.values(cur.batters).filter((b) => b.out).map((b) => S(b.player_id)) : []);
  let striker = S(cur?.striker) || sel.striker;
  let non = S(cur?.nonStriker) || sel.non;
  const bowler = S(cur?.bowler) || sel.bowler;
  if (swap) [striker, non] = [non, striker];
  const lastBowler = S(cur?.lastBowler);

  const freeBat = xi(batTeam).filter((id) => !outSet.has(id) && id !== striker && id !== non);
  const bowlers = xi(bowlTeam).filter((id) => id !== lastBowler);

  const reset = () => { setExtra(null); setWk(null); setSwap(false); setShot(null); setSel({ striker: '', non: '', bowler: '' }); };
  const run = (fn) => {
    setErr('');
    start(async () => {
      const r = await fn();
      if (r?.error) setErr(r.error);
      else { reset(); router.refresh(); }
    });
  };
  const send = (runs, w = null) => {
    if (!striker || !non || !bowler) { setErr('Choose both batsmen and the bowler first.'); return; }
    const onBat = extra == null || extra === 'noball';
    run(() => addCricketBall({
      matchId: m.id, striker, nonStriker: non, bowler, extra_type: extra,
      runs_bat: onBat ? runs : 0, extra_runs: onBat ? 0 : runs,
      ...(w ? { is_wicket: true, wicket_kind: w.kind, out_player_id: w.out, fielder_id: w.fielder || null } : {}),
      ...(shot && onBat ? { wagon_x: shot.x, wagon_y: shot.y } : {}),
    }));
  };
  const undo = () => { if (window.confirm('Undo the last ball?')) run(() => undoCricketBall({ matchId: m.id })); };

  const pick = (label, key, list, value) => (
    <div><label>{label}</label>
      <select value={value} onChange={(e) => setSel({ ...sel, [key]: e.target.value })}>
        <option value="">Choose</option>
        {list.map((id) => <option key={id} value={id}>{name(id)}</option>)}
      </select></div>
  );

  const i1 = st.innings1;
  const bt = (id) => cur?.batters[id] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const bw = bowler ? cur?.bowlers[bowler] : null;
  const sr = (b) => (b.balls ? ((b.runs * 100) / b.balls).toFixed(1) : '0.0');

  return (
    <div>
      {!compact && (
      <section className="panel" style={{ textAlign: 'center' }}>
        {inn === 2 && <p className="muted" style={{ margin: 0 }}>{teams[first]} {i1.runs}/{i1.wickets} ({i1.overs})</p>}
        <h2 style={{ margin: '.3rem 0' }}>{teams[batTeam]} {cur ? `${cur.runs}/${cur.wickets}` : '0/0'} <span className="muted" style={{ fontSize: '1rem' }}>({cur ? cur.overs : '0.0'} / {m.cr_overs})</span></h2>
        <p className="muted" style={{ margin: 0 }}>
          CRR {cur ? cur.runRate : 0}
          {inn === 2 && !st.result && ` · Target ${st.target} · Need ${st.need ?? st.target} from ${st.ballsLeft ?? m.cr_overs * 6} balls`}
          {cur && ` · Extras ${cur.extras.total}`}
        </p>
        {cur?.overBalls?.length > 0 && <p style={{ margin: '.4rem 0 0' }}>This over: {cur.overBalls.join('  ')}</p>}
      </section>
      )}

      {st.result ? (
        <section className="panel" style={{ textAlign: 'center' }}>
          <h2>{st.result.by === 'tie' ? 'Match tied' : `${teams[S(st.result.winner)]} won by ${st.result.margin} ${st.result.by === 'runs' ? 'run' : 'wicket'}${st.result.margin === 1 ? '' : 's'}`}</h2>
          <button className="btn-line" disabled={pending} onClick={undo}>Undo last ball</button>
        </section>
      ) : (
        <>
          {inn === 2 && !st.innings2 && <div className="warn">Innings break. {teams[second]} need {st.target} runs to win. Choose the openers and bowler.</div>}

          {(!striker || !non || !bowler) && (
            <section className="panel">
              <div className="row">
                {!striker && pick('Striker', 'striker', freeBat.filter((id) => id !== sel.non), sel.striker)}
                {!non && pick('Non-striker', 'non', freeBat.filter((id) => id !== sel.striker), sel.non)}
              </div>
              {!bowler && <div className="row">{pick(lastBowler ? 'New over: bowler' : 'Bowler', 'bowler', bowlers, sel.bowler)}<div /></div>}
            </section>
          )}

          {striker && non && (
            <section className="panel">
              <table style={tbl}><thead><tr><th style={tdl}>Batsman</th><th style={td}>R</th><th style={td}>B</th><th style={td}>4s</th><th style={td}>6s</th><th style={td}>SR</th></tr></thead>
                <tbody>{[striker, non].map((id, i) => { const b = bt(id); return (
                  <tr key={id}><td style={tdl}>{name(id)}{i === 0 ? ' *' : ''}</td><td style={td}><b>{b.runs}</b></td><td style={td}>{b.balls}</td><td style={td}>{b.fours}</td><td style={td}>{b.sixes}</td><td style={td}>{sr(b)}</td></tr>); })}</tbody></table>
              {bowler && (
                <table style={{ ...tbl, marginTop: '.6rem' }}><thead><tr><th style={tdl}>Bowler</th><th style={td}>O</th><th style={td}>M</th><th style={td}>R</th><th style={td}>W</th></tr></thead>
                  <tbody><tr><td style={tdl}>{name(bowler)}</td><td style={td}>{oversText(bw?.legal || 0)}</td><td style={td}>{bw?.maidens || 0}</td><td style={td}>{bw?.runs || 0}</td><td style={td}><b>{bw?.wickets || 0}</b></td></tr></tbody></table>
              )}
              <p style={{ margin: '.6rem 0 0' }}><button className="btn-line" type="button" onClick={() => setSwap(!swap)}>Swap strike</button></p>
            </section>
          )}

          {err && <div className="err">{err}</div>}

          {wk ? (
            <section className="panel">
              <h3>Wicket{extra ? ` (on ${EXTRAS.find((e) => e[0] === extra)[1]})` : ''}</h3>
              <div className="row">
                <div><label>How out</label>
                  <select value={wk.kind} onChange={(e) => setWk({ ...wk, kind: e.target.value })}>{WICKET_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select></div>
                <div><label>Who is out</label>
                  <select value={wk.out} onChange={(e) => setWk({ ...wk, out: e.target.value })}>
                    <option value={striker}>{name(striker)} (striker)</option>
                    <option value={non}>{name(non)}</option>
                  </select></div>
              </div>
              <div className="row">
                <div><label>Fielder (optional)</label>
                  <select value={wk.fielder} onChange={(e) => setWk({ ...wk, fielder: e.target.value })}>
                    <option value="">None</option>
                    {xi(bowlTeam).map((id) => <option key={id} value={id}>{name(id)}</option>)}
                  </select></div>
                <div><label>Runs completed</label>
                  <select value={wk.runs} onChange={(e) => setWk({ ...wk, runs: Number(e.target.value) })}>{[0, 1, 2, 3].map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
              </div>
              <p style={{ display: 'flex', gap: '.6rem' }}>
                <button disabled={pending} onClick={() => send(wk.runs, wk)}>Confirm wicket</button>
                <button className="btn-line" type="button" onClick={() => setWk(null)}>Cancel</button>
              </p>
            </section>
          ) : (
            <section className="panel">
              {extra && <p className="warn" style={{ margin: '0 0 .6rem' }}>{EXTRAS.find((e) => e[0] === extra)[1]} selected. Now tap the runs taken (0 if none).</p>}
              <p style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap', margin: '0 0 .6rem' }}>
                <button className="btn-line" type="button" onClick={() => setShowField(!showField)}>📍 {showField ? 'Hide field' : 'Mark shot'}</button>
                {shot && <span className="muted">Shot marked <button className="btn-line" type="button" onClick={() => setShot(null)}>Clear</button></span>}
                {!shot && showField && <span className="muted">Tap where the ball went (optional), then tap the runs.</span>}
              </p>
              {showField && <div style={{ margin: '0 0 .7rem' }}><WagonField shots={[]} size={200} pick={shot} onPick={setShot} label="Tap where the shot went" /></div>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '.5rem' }}>
                {[0, 1, 2, 3, 4, 6].map((r) => (
                  <button key={r} style={btn} disabled={pending} onClick={() => send(r)}>{r}</button>
                ))}
                {EXTRAS.map(([k, l]) => (
                  <button key={k} style={{ ...btn, opacity: extra && extra !== k ? 0.5 : 1 }} className={extra === k ? '' : 'btn-line'} disabled={pending} onClick={() => setExtra(extra === k ? null : k)}>{l}</button>
                ))}
                <button style={{ ...btn, background: '#b3261e', color: '#fff' }} disabled={pending} onClick={() => setWk({ kind: 'bowled', out: striker, fielder: '', runs: 0 })}>Out</button>
                <button style={btn} className="btn-line" disabled={pending || !balls.length} onClick={undo}>Undo</button>
              </div>
              {pending && <p className="muted" style={{ margin: '.6rem 0 0' }}>Saving…</p>}
            </section>
          )}
        </>
      )}
    </div>
  );
}
