'use client';
import { useEffect, useRef, useState } from 'react';

const CSS = `
.wm{--ca:#22D3EE;--cb:#F472B6;position:relative;padding:1rem 1rem 1.1rem;border-radius:22px;border:2px solid #2b4c8a;color:#fff;overflow:hidden;
 background:radial-gradient(500px 220px at 0 0,rgba(34,211,238,.22),transparent 60%),radial-gradient(500px 220px at 100% 100%,rgba(244,114,182,.24),transparent 60%),#070b1c;
 box-shadow:0 6px 0 #0a1230,0 14px 34px rgba(34,211,238,.18)}
.wm-h{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.7rem}
.wm-h b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.1em;font-size:.95rem;color:#E0F2FE;text-shadow:0 0 14px var(--ca)}
.wm-live{font-size:.68rem;font-weight:900;letter-spacing:.14em;padding:.2rem .6rem;border-radius:99px;background:#7f1d1d;color:#fff;display:inline-flex;align-items:center;gap:.35rem}
.wm-live i{width:7px;height:7px;border-radius:50%;background:#ff4d4d;animation:wmBl 1s infinite}
.wm-live.off{background:#1e2a44;color:#9FB4D0}.wm-live.off i{display:none}
@keyframes wmBl{50%{opacity:.25}}
.wm-pc{display:flex;justify-content:space-between;align-items:flex-end;gap:.6rem}
.wm-t{min-width:0;flex:1}
.wm-t.r{text-align:right}
.wm-n{font-weight:800;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:#C7D4E6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wm-p{font-family:var(--font-head),Impact,sans-serif;font-size:clamp(3rem,15vw,5.2rem);line-height:.95;transform:skewX(-8deg);display:inline-block}
.wm-p sup{font-size:.4em;vertical-align:top;margin-left:2px}
.wm-p.a{color:#fff;text-shadow:0 0 22px var(--ca),3px 4px 0 #0e7490,6px 8px 0 #082f49}
.wm-p.b{color:#fff;text-shadow:0 0 22px var(--cb),3px 4px 0 #9d174d,6px 8px 0 #500724}
.wm-bar{position:relative;height:26px;border-radius:14px;background:#0b1128;border:2px solid #25407a;overflow:hidden;margin:.55rem 0 .2rem;transform:skewX(-8deg)}
.wm-fa{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#0891b2,var(--ca));transition:width 1.1s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 18px var(--ca)}
.wm-fb{position:absolute;right:0;top:0;bottom:0;background:linear-gradient(270deg,#be185d,var(--cb));transition:width 1.1s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 18px var(--cb)}
.wm-mk{position:absolute;top:-4px;bottom:-4px;width:6px;background:#fff;box-shadow:0 0 14px #fff;transition:left 1.1s cubic-bezier(.2,.8,.2,1);transform:translateX(-3px)}
.wm-line{margin:.55rem 0 0;font-size:.92rem;font-weight:700;color:#E6F1FF;text-align:center}
.wm-d{display:inline-block;margin-left:.4rem;font-size:.78rem;font-weight:900;padding:.05rem .5rem;border-radius:99px}
.wm-d.up{background:rgba(34,211,238,.18);color:#67E8F9}.wm-d.dn{background:rgba(244,114,182,.2);color:#F9A8D4}
.wm-g{margin-top:.7rem;border-radius:12px;background:rgba(8,14,36,.7);border:1.5px solid #1e3a6e;padding:.35rem .4rem .1rem}
.wm-g small{display:block;font-size:.6rem;font-weight:900;letter-spacing:.16em;color:#7e96bd;margin:0 0 .1rem .3rem}
.wm-g svg{display:block;width:100%;height:84px}
.wm.compact{padding:.7rem .8rem .8rem;border-radius:16px}.wm.compact .wm-p{font-size:2.3rem}.wm.compact .wm-bar{height:18px}.wm.compact .wm-line{font-size:.8rem;margin-top:.4rem}
.wm-err{font-size:.85rem;color:#9FB4D0;text-align:center;padding:.6rem}
@media (prefers-reduced-motion:reduce){.wm-fa,.wm-fb,.wm-mk{transition:none}.wm-live i{animation:none}}
`;

function Graph({ hist }) {
  if (!hist || hist.length < 2) return null;
  const W = 300, H = 84, last = hist[hist.length - 1].i || 1;
  const pts = hist.map((h) => [(h.i / last) * W, H - (h.a / 100) * H]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${W},${H / 2} L0,${H / 2} Z`;
  const lp = pts[pts.length - 1];
  return (
    <div className="wm-g">
      <small>WIN % GRAPH (upar = pehli team, neeche = doosri)</small>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="wmga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D3EE" stopOpacity=".55" /><stop offset="1" stopColor="#22D3EE" stopOpacity="0" /></linearGradient>
        </defs>
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#3b5a98" strokeDasharray="4 4" strokeWidth="1" />
        <path d={area} fill="url(#wmga)" />
        <path d={line} fill="none" stroke="#67E8F9" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx={lp[0]} cy={lp[1]} r="4" fill="#fff" />
      </svg>
    </div>
  );
}

export default function GzWinMeter({ id, compact = false, graph = true, every = 7000 }) {
  const [d, setD] = useState(null);
  const [bad, setBad] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    let timer;
    const pull = async () => {
      try {
        const r = await fetch(`/api/gzwin/${id}`, { cache: 'no-store' });
        const j = await r.json();
        if (!alive.current) return;
        if (j && j.ok) { setD(j); setBad(false); } else setBad(true);
      } catch (e) { if (alive.current) setBad(true); }
      if (alive.current && !document.hidden) timer = setTimeout(pull, every);
      else if (alive.current) timer = setTimeout(pull, every * 3);
    };
    pull();
    return () => { alive.current = false; clearTimeout(timer); };
  }, [id, every]);

  if (!d) return <div className="wm"><style dangerouslySetInnerHTML={{ __html: CSS }} /><p className="wm-err">{bad ? 'Win % abhi nahi mil paya.' : 'Win % load ho raha hai…'}</p></div>;
  if (d.na) return null;
  const live = d.status === 'live';
  const dl = Math.round(d.delta || 0);
  return (
    <div className={`wm${compact ? ' compact' : ''}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="wm-h">
        <b>🎯 WIN PROBABILITY</b>
        <span className={`wm-live${live ? '' : ' off'}`}><i />{live ? 'LIVE' : d.phase === 'done' ? 'FINAL' : 'UPDATED'}</span>
      </div>
      <div className="wm-pc">
        <div className="wm-t"><div className="wm-n">{d.an}</div><span className="wm-p a">{d.a}<sup>%</sup></span></div>
        <div className="wm-t r"><div className="wm-n">{d.bn}</div><span className="wm-p b">{d.b}<sup>%</sup></span></div>
      </div>
      <div className="wm-bar" aria-hidden="true">
        <div className="wm-fa" style={{ width: `${d.a}%` }} />
        <div className="wm-fb" style={{ width: `${d.b}%` }} />
        <div className="wm-mk" style={{ left: `${d.a}%` }} />
      </div>
      <p className="wm-line">{d.line}{Math.abs(dl) >= 3 && live && <span className={`wm-d ${dl > 0 ? 'up' : 'dn'}`}>{dl > 0 ? `▲ ${d.an}` : `▲ ${d.bn}`} {Math.abs(dl)}%</span>}</p>
      {graph && !compact && <Graph hist={d.hist} />}
    </div>
  );
}
