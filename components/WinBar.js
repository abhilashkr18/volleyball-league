'use client';
// Live win-probability bar. Shows two teams as a split neon bar, or a projected-score chip in the first innings.
const CSS = `
.wb{margin:.7rem 0 0;padding:.65rem .75rem .7rem;border-radius:16px;background:rgba(5,10,20,.55);border:1px solid rgba(255,255,255,.14);position:relative;overflow:hidden}
.wb:before{content:"";position:absolute;inset:0;border-radius:16px;padding:2px;background:conic-gradient(from var(--wba,0deg),#22d3ee,#a855f7,#ff6a00,#22c55e,#22d3ee);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:wbspin 5s linear infinite;pointer-events:none}
@property --wba{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes wbspin{to{--wba:360deg}}
.wb-t{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin:0 0 .45rem;font-size:.68rem;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#cbd5e1}
.wb-t i{font-style:normal;color:#fff;background:#c62828;border-radius:999px;padding:.05rem .5rem;font-size:.62rem}
.wb-row{display:grid;grid-template-columns:auto 1fr auto;gap:.55rem;align-items:center}
.wb-p{font-size:1.45rem;font-weight:900;line-height:1;min-width:3.1ch}
.wb-p.r{text-align:right}
.wb-bar{display:flex;height:16px;border-radius:999px;overflow:hidden;background:#0b1220;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.wb-bar b{display:block;height:100%;transition:width .9s cubic-bezier(.2,.8,.2,1)}
.wb-bar b.a{box-shadow:0 0 14px var(--c),inset 0 0 8px rgba(255,255,255,.35)}
.wb-bar b.b{box-shadow:0 0 14px var(--c),inset 0 0 8px rgba(255,255,255,.35)}
.wb-n{display:flex;justify-content:space-between;gap:.6rem;margin:.4rem 0 0;font-size:.8rem;font-weight:800}
.wb-n span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wb-note{margin:.35rem 0 0;font-size:.74rem;color:#94a3b8;text-align:center}
.wb-proj{display:flex;align-items:center;gap:.7rem;margin:.7rem 0 0;padding:.6rem .8rem;border-radius:16px;background:rgba(5,10,20,.55);border:1px solid rgba(34,211,238,.45);box-shadow:0 0 16px rgba(34,211,238,.18)}
.wb-proj b{font-size:1.7rem;font-weight:900;color:#22d3ee;line-height:1}
.wb-proj span{font-size:.78rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#cbd5e1}
`;

export default function WinBar({ aName, bName, aPct, aColor = '#22d3ee', bColor = '#ff6a00', note, live = true }) {
  const a = Math.max(0, Math.min(100, Math.round(aPct)));
  const b = 100 - a;
  return (
    <div className="wb" role="img" aria-label={`Win probability: ${aName} ${a} percent, ${bName} ${b} percent`}>
      <style>{CSS}</style>
      <p className="wb-t"><span>Win probability</span>{live && <i>LIVE</i>}</p>
      <div className="wb-row">
        <span className="wb-p" style={{ color: aColor }}>{a}%</span>
        <div className="wb-bar">
          <b className="a" style={{ width: `${a}%`, background: aColor, '--c': aColor }} />
          <b className="b" style={{ width: `${b}%`, background: bColor, '--c': bColor }} />
        </div>
        <span className="wb-p r" style={{ color: bColor }}>{b}%</span>
      </div>
      <div className="wb-n"><span style={{ color: aColor }}>{aName}</span><span style={{ color: bColor, textAlign: 'right' }}>{bName}</span></div>
      {note && <p className="wb-note">{note}</p>}
    </div>
  );
}

export function ProjectedScore({ team, projected, runs }) {
  return (
    <div className="wb-proj">
      <style>{CSS}</style>
      <b>{projected}</b>
      <span>Projected score{team ? ` · ${team}` : ''}<br /><small style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 600, color: '#94a3b8' }}>at this rate (now {runs})</small></span>
    </div>
  );
}
