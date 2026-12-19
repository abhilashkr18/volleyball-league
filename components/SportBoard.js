'use client';
import { useEffect, useState } from 'react';
import { badminton, football, kabaddi, clockText, fmtMinute, SPORTS } from '@/lib/sportEngine';

// Scoreboard shared by the public match page and the admin console. Neon look.
const CSS = `
.sp{--a:#F472B6;--b:#22D3EE;color:#E0F2FE;margin:.4rem 0 1rem}
.sp-top{display:flex;justify-content:center;gap:.6rem;flex-wrap:wrap;margin-bottom:.8rem}
.sp-chip{padding:.35rem 1rem;border-radius:999px;font-weight:900;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#04121C;background:#C084FC;box-shadow:0 0 16px #C084FC}
.sp-chip.live{background:#FF2E63;color:#fff;box-shadow:0 0 16px #FF2E63;animation:spBlink 1.1s ease-in-out infinite}
.sp-chip.done{background:#4ADE80;box-shadow:0 0 16px #4ADE80}
.sp-chip.amber{background:#FB923C;box-shadow:0 0 16px #FB923C}
.sp-board{position:relative;isolation:isolate;display:grid;grid-template-columns:1fr auto 1fr;gap:.6rem;align-items:center;padding:1.1rem .8rem;border-radius:24px;background:linear-gradient(165deg,#17171f,#08080b 78%);box-shadow:0 0 28px rgba(168,85,247,.3)}
.sp-board::before{content:"";position:absolute;inset:-3px;border-radius:27px;padding:3px;z-index:-1;background:conic-gradient(from var(--spg,0deg),#F472B6,#C084FC,#22D3EE,#4ADE80,#F472B6);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:spSpin 5s linear infinite}
@property --spg{syntax:'<angle>';inherits:false;initial-value:0deg}
.sp-team{--c:var(--a);text-align:center;min-width:0}
.sp-team.b{--c:var(--b)}
.sp-logo{width:62px;height:62px;border-radius:16px;object-fit:cover;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:1.6rem;color:var(--c);border:2px solid var(--c);background:#0B1020;box-shadow:0 0 18px var(--c)}
.sp-name{display:block;margin-top:.35rem;font-weight:900;color:var(--c);text-shadow:0 0 12px var(--c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-serve{display:inline-block;margin-left:.3rem;animation:spBounce .8s ease-in-out infinite}
.sp-score{font:400 clamp(3.6rem,17vw,6rem)/1 var(--font-head,Impact),Impact,sans-serif;color:var(--c);text-shadow:0 0 24px var(--c);margin:.2rem 0}
.sp-games{display:flex;gap:.35rem;justify-content:center}
.sp-games i{width:14px;height:14px;border-radius:50%;border:2px solid var(--c);background:transparent}
.sp-games i.on{background:var(--c);box-shadow:0 0 10px var(--c)}
.sp-mid{text-align:center;font-weight:900;color:#8FB8D0;letter-spacing:.2em;font-size:.8rem}
.sp-clock{display:block;margin-top:.3rem;font:400 1.9rem var(--font-head,Impact),Impact,sans-serif;letter-spacing:.06em;color:#E0F2FE;text-shadow:0 0 14px #C084FC}
.sp-banner{margin:.8rem 0 0;text-align:center;padding:.6rem 1rem;border-radius:14px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;border:2px solid var(--k);color:var(--k);background:rgba(8,8,11,.8);box-shadow:0 0 18px var(--k);animation:spPulse 1.3s ease-in-out infinite}
.sp-hist{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin-top:.8rem}
.sp-hist span{padding:.3rem .8rem;border-radius:10px;font-weight:800;font-size:.85rem;border:1.5px solid #ffffff2a;background:#0B1020;color:#cfd8e6}
.sp-hist b{color:#fff}
.sp-cols{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin-top:.8rem}
.sp-list{margin:0;padding:.6rem .8rem;border-radius:14px;border:1.5px solid color-mix(in srgb,var(--c) 45%,transparent);background:#0B1020;font-size:.88rem;line-height:1.7}
.sp-list.a{--c:var(--a)}.sp-list.b{--c:var(--b)}
.sp-list h4{margin:0 0 .2rem;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:var(--c)}
.sp-list .muted{color:#8FB8D0}
.sp-pso{display:flex;gap:.3rem;justify-content:center;margin-top:.3rem}
.sp-pso i{font-style:normal;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.8rem;border:2px solid #ffffff33}
.sp-pso i.y{border-color:#4ADE80;background:rgba(74,222,128,.18)}.sp-pso i.n{border-color:#FF2E63;background:rgba(255,46,99,.18)}
.sp-stats{display:grid;grid-template-columns:1fr auto 1fr;gap:.4rem .6rem;margin-top:.8rem;padding:.8rem;border-radius:16px;background:#0B1020;border:1.5px solid #ffffff22;font-weight:800;text-align:center}
.sp-stats span:nth-child(3n+1){color:var(--a)}.sp-stats span:nth-child(3n){color:var(--b)}.sp-stats span:nth-child(3n+2){color:#8FB8D0;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase}
.sp-raid{margin-top:.7rem;text-align:center;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:var(--k)}
.sp-log{margin:.7rem 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.3rem}
.sp-log li{display:flex;justify-content:space-between;padding:.35rem .8rem;border-radius:10px;background:#0B1020;border-left:4px solid var(--c);font-size:.88rem}
.sp-log li.a{--c:var(--a)}.sp-log li.b{--c:var(--b)}
@keyframes spSpin{to{--spg:360deg}}
@keyframes spBlink{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes spBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes spPulse{0%,100%{box-shadow:0 0 8px var(--k)}50%{box-shadow:0 0 28px var(--k)}}
@media (prefers-reduced-motion:reduce){.sp *,.sp *::before{animation:none!important}}
`;

const PHASE = { pre: 'Not started', h1: '1st half', ht: 'Half time', h2: '2nd half', ft: 'Full time', pso: 'Penalties' };

function Logo({ t }) {
  return t.logo_url ? <img className="sp-logo" src={t.logo_url} alt="" /> : <span className="sp-logo">{t.name[0]}</span>;
}
function Team({ t, side, score, wins, need, serving }) {
  return (
    <div className={`sp-team ${side}`}>
      <Logo t={t} />
      <span className="sp-name">{t.name}{serving && <span className="sp-serve">🏸</span>}</span>
      {score !== undefined && <div className="sp-score">{score}</div>}
      {need ? <div className="sp-games" aria-label={`${wins} games won`}>{Array.from({ length: need }, (_, i) => <i key={i} className={i < wins ? 'on' : ''} />)}</div> : null}
    </div>
  );
}
function useNow(on) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [on]);
  return now;
}

function Top({ sport, status, s, label }) {
  const info = SPORTS[sport] || { label: sport, icon: '🏅' };
  const live = status === 'live' && !s.done;
  return (
    <div className="sp-top">
      <span className="sp-chip">{info.icon} {info.label}</span>
      {label && <span className="sp-chip amber">{label}</span>}
      {s.done ? <span className="sp-chip done">Final</span> : live ? <span className="sp-chip live">● Live</span> : <span className="sp-chip">Not started</span>}
    </div>
  );
}

function Banner({ k, t }) { return t ? <div className="sp-banner" style={{ '--k': k }}>{t}</div> : null; }

function Badminton({ events, teamA, teamB, status }) {
  const s = badminton(events);
  const live = status === 'live' && !s.winner;
  const names = { a: teamA.name, b: teamB.name };
  let banner = null;
  if (s.winner) banner = { k: '#4ADE80', t: `🏆 ${names[s.winner]} wins ${s.wa}-${s.wb}` };
  else if (s.matchPoint) banner = { k: '#FF2E63', t: `🔥 Match point: ${names[s.matchPoint]}` };
  else if (s.gamePoint) banner = { k: '#FB923C', t: `⚡ Game point: ${names[s.gamePoint]}` };
  else if (s.changeEnds) banner = { k: '#C084FC', t: '↔️ Change ends · 11 points' };
  else if (s.interval) banner = { k: '#22D3EE', t: '⏱️ Interval · 11 points' };
  const shown = s.winner ? s.games[s.games.length - 1] : s.cur;
  return (
    <>
      <Top sport="badminton" status={status} s={s} label={`Game ${s.curNo} of ${s.bestOf}`} />
      <div className="sp-board">
        <Team t={teamA} side="a" score={shown.a} wins={s.wa} need={s.need} serving={live && s.server === 'a'} />
        <div className="sp-mid">VS</div>
        <Team t={teamB} side="b" score={shown.b} wins={s.wb} need={s.need} serving={live && s.server === 'b'} />
      </div>
      {banner && <Banner {...banner} />}
      {s.games.some((g) => g.done) && <div className="sp-hist">{s.games.filter((g) => g.done).map((g, i) => <span key={i}>G{i + 1} <b>{g.a}-{g.b}</b></span>)}</div>}
    </>
  );
}

function Football({ events, teamA, teamB, status, names }) {
  const s = football(events);
  const now = useNow(s.running);
  const who = (id) => (id && names && names[id]) || '';
  const line = (g) => `${who(g.player) || 'Goal'} ${fmtMinute(g.minute, s.halfMin)}${g.kind === 'pen' ? ' (pen)' : g.kind === 'og' ? ' (og)' : ''}`;
  const sides = [['a', teamA], ['b', teamB]];
  let banner = null;
  if (s.done && s.winner === 'draw') banner = { k: '#C084FC', t: `Draw ${s.a}-${s.b}` };
  else if (s.done) banner = { k: '#4ADE80', t: `🏆 ${(s.winner === 'a' ? teamA : teamB).name} wins${s.pso.kicks.length ? ` on penalties ${s.pso.a}-${s.pso.b}` : ` ${s.a}-${s.b}`}` };
  else if (s.phase === 'pso') banner = { k: '#FB923C', t: `Penalty shootout · ${s.pso.a}-${s.pso.b}` };
  else if (s.phase === 'ht') banner = { k: '#22D3EE', t: 'Half time' };
  return (
    <>
      <Top sport="football" status={status} s={s} label={PHASE[s.phase]} />
      <div className="sp-board">
        <Team t={teamA} side="a" />
        <div className="sp-mid"><div className="sp-score" style={{ color: '#E0F2FE', fontSize: 'clamp(2.8rem,13vw,4.6rem)' }}>{s.a} - {s.b}</div><span className="sp-clock">{clockText(s, now)}</span></div>
        <Team t={teamB} side="b" />
      </div>
      {banner && <Banner {...banner} />}
      {(s.goals.length > 0 || s.cards.length > 0) && (
        <div className="sp-cols">
          {sides.map(([k]) => (
            <div key={k} className={`sp-list ${k}`}>
              <h4>⚽ Goals</h4>
              {s.goals.filter((g) => g.side === k).length === 0 && <span className="muted">-</span>}
              {s.goals.filter((g) => g.side === k).map((g) => <div key={g.seq}>{line(g)}</div>)}
              {s.cards.filter((c) => c.side === k).length > 0 && <h4 style={{ marginTop: '.4rem' }}>Cards</h4>}
              {s.cards.filter((c) => c.side === k).map((c) => <div key={c.seq}>{c.kind === 'r' ? '🟥' : '🟨'} {who(c.player) || 'Player'} {fmtMinute(c.minute, s.halfMin)}</div>)}
            </div>
          ))}
        </div>
      )}
      {s.pso.kicks.length > 0 && (
        <div className="sp-cols">
          {sides.map(([k]) => (
            <div key={k} className={`sp-list ${k}`}>
              <h4>Penalties</h4>
              <div className="sp-pso">{s.pso.kicks.filter((x) => x.side === k).map((x) => <i key={x.seq} className={x.value ? 'y' : 'n'}>{x.value ? '✓' : '✕'}</i>)}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Kabaddi({ events, teamA, teamB, status }) {
  const s = kabaddi(events);
  const now = useNow(s.running);
  const raiding = (s.raider === 'a' ? teamA : teamB).name;
  let banner = null;
  if (s.done && s.winner === 'draw') banner = { k: '#C084FC', t: `Draw ${s.a}-${s.b}` };
  else if (s.done) banner = { k: '#4ADE80', t: `🏆 ${(s.winner === 'a' ? teamA : teamB).name} wins ${s.a}-${s.b}` };
  else if (s.phase === 'ht') banner = { k: '#22D3EE', t: 'Half time' };
  const rows = [['Raid points', (x) => x.raid], ['Bonus points', (x) => x.bonus], ['Tackle points', (x) => x.tackle], ['All out points', (x) => x.allout], ['Raids', (x) => x.raids]];
  return (
    <>
      <Top sport="kabaddi" status={status} s={s} label={PHASE[s.phase]} />
      <div className="sp-board">
        <Team t={teamA} side="a" />
        <div className="sp-mid"><div className="sp-score" style={{ color: '#E0F2FE', fontSize: 'clamp(2.8rem,13vw,4.6rem)' }}>{s.a} - {s.b}</div><span className="sp-clock">{clockText(s, now)}</span></div>
        <Team t={teamB} side="b" />
      </div>
      {s.running && <div className="sp-raid" style={{ '--k': s.raider === 'a' ? '#F472B6' : '#22D3EE' }}>🏃 Raiding: {raiding}</div>}
      {banner && <Banner {...banner} />}
      <div className="sp-stats">{rows.map(([label, f]) => [<span key={label + 'a'}>{f(s.stats.a)}</span>, <span key={label}>{label}</span>, <span key={label + 'b'}>{f(s.stats.b)}</span>])}</div>
      {s.log.length > 0 && (
        <ul className="sp-log">
          {s.log.slice(-5).reverse().map((l) => <li key={l.seq} className={l.side}><span>{(l.side === 'a' ? teamA : teamB).name}</span><b>{l.text}</b></li>)}
        </ul>
      )}
    </>
  );
}

export default function SportBoard({ sport, events, teamA, teamB, status, names }) {
  return (
    <section className="sp">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {sport === 'badminton' && <Badminton events={events} teamA={teamA} teamB={teamB} status={status} />}
      {sport === 'football' && <Football events={events} teamA={teamA} teamB={teamB} status={status} names={names} />}
      {sport === 'kabaddi' && <Kabaddi events={events} teamA={teamA} teamB={teamB} status={status} />}
    </section>
  );
}
