import { ATTRS, tierOf } from '@/lib/playerRating';

// Two players' OVR rating and skill radar, drawn on top of each other.
const A = '#F472B6';
const B = '#22D3EE';
const CX = 150, CY = 140, R = 95;
const pt = (i, r) => {
  const ang = (-90 + i * 60) * (Math.PI / 180);
  return [CX + r * Math.cos(ang), CY + r * Math.sin(ang)];
};
const str = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
const ring = (r) => str(ATTRS.map((_, i) => pt(i, r)));

const CSS = `
.cr{margin:1.2rem 0;padding:1.1rem;border-radius:24px;border:2px solid rgba(168,85,247,.55);border-bottom-width:6px;background:radial-gradient(circle at 0 0,rgba(244,114,182,.2),transparent 50%),radial-gradient(circle at 100% 100%,rgba(34,211,238,.2),transparent 50%),#061423;box-shadow:0 0 36px rgba(168,85,247,.25)}
.cr-h{font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.5rem;color:#C084FC;text-shadow:0 0 16px rgba(168,85,247,.55);margin:0 0 .8rem}
.cr-top{display:grid;grid-template-columns:1fr auto 1fr;gap:.6rem;align-items:center;text-align:center}
.cr-who{--c:#F472B6}.cr-who.b{--c:#22D3EE}
.cr-who b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:3rem;line-height:1;color:var(--c);text-shadow:0 0 22px var(--c)}
.cr-who span{display:block;margin-top:.2rem;font-weight:800;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--c)}
.cr-who small{display:block;color:#8FB8D0;font-size:.75rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cr-mid{font-weight:900;letter-spacing:.3em;color:#8FB8D0;font-size:.8rem}
.cr svg{display:block;width:100%;max-width:420px;margin:.4rem auto 0;overflow:visible}
.cr .grid{fill:none;stroke:rgba(103,232,249,.18)}
.cr .grid.o{stroke:rgba(103,232,249,.4);stroke-width:1.5}
.cr .axis{stroke:rgba(103,232,249,.14);stroke-dasharray:3 4}
.cr .sh{stroke-width:3;stroke-linejoin:round;transform-origin:150px 140px;animation:cr-grow 1.1s cubic-bezier(.2,.9,.3,1.2) both}
.cr .sh.a{fill:rgba(244,114,182,.32);stroke:#F472B6;filter:drop-shadow(0 0 7px #F472B6)}
.cr .sh.b{fill:rgba(34,211,238,.28);stroke:#22D3EE;filter:drop-shadow(0 0 7px #22D3EE);animation-delay:.25s}
.cr .lbl{font:800 11px var(--font-body),sans-serif;letter-spacing:.1em;fill:#8FB8D0}
@keyframes cr-grow{from{transform:scale(0) rotate(-40deg);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.cr .sh{animation:none}}
`;

export default function CompareRadar({ a, b }) {
  const pa = ATTRS.map(([k], i) => pt(i, (R * a.attrs[k]) / 99));
  const pb = ATTRS.map(([k], i) => pt(i, (R * b.attrs[k]) / 99));
  const [, ta, , ia] = tierOf(a.ovr);
  const [, tb, , ib] = tierOf(b.ovr);
  return (
    <section className="cr">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 className="cr-h">⚡ Rating Clash</h2>
      <div className="cr-top">
        <div className="cr-who"><b>{a.ovr}</b><span>{`${ia} ${ta}`}</span><small>{a.name}</small></div>
        <div className="cr-mid">OVR</div>
        <div className="cr-who b"><b>{b.ovr}</b><span>{`${ib} ${tb}`}</span><small>{b.name}</small></div>
      </div>
      <svg viewBox="-58 -14 416 304" role="img" aria-label={`${a.name} versus ${b.name} skill radar`}>
        {[0.25, 0.5, 0.75].map((f) => <polygon key={f} className="grid" points={ring(R * f)} />)}
        <polygon className="grid o" points={ring(R)} />
        {ATTRS.map(([k], i) => { const [x, y] = pt(i, R); return <line key={k} className="axis" x1={CX} y1={CY} x2={x} y2={y} />; })}
        <polygon className="sh a" points={str(pa)} />
        <polygon className="sh b" points={str(pb)} />
        {ATTRS.map(([k, label], i) => {
          const [x, y] = pt(i, R + 22);
          const anchor = Math.abs(x - CX) < 5 ? 'middle' : x > CX ? 'start' : 'end';
          return <text key={k} className="lbl" x={x} y={y + (i === 0 ? -6 : i === 3 ? 14 : 4)} textAnchor={anchor}>{label.toUpperCase()}</text>;
        })}
      </svg>
      <p style={{ margin: '.6rem 0 0', textAlign: 'center', fontSize: '.75rem', color: '#8FB8D0' }}>Fan rating, compared with every player on Ground Zero Muri.</p>
    </section>
  );
}
