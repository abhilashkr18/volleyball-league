import { supabaseServer } from '@/lib/supabase/server';
import { computeRatings, ATTRS, tierOf, TIERS } from '@/lib/playerRating';
import ProfileCountUp from '@/components/ProfileCountUp';
import ShareStory from '@/components/ShareStory';

const CSS = `
.ovr{--tc:#22D3EE;position:relative;overflow:hidden;margin:1.1rem 0;padding:1.2rem;border-radius:24px;border:2px solid var(--tc);border-bottom:6px solid color-mix(in srgb,var(--tc) 60%,#050B16);background:radial-gradient(circle at 0 0,color-mix(in srgb,var(--tc) 35%,transparent),transparent 55%),radial-gradient(circle at 100% 100%,rgba(34,211,238,.18),transparent 55%),repeating-linear-gradient(135deg,rgba(103,232,249,.04) 0 2px,transparent 2px 14px),#061423;box-shadow:0 0 40px color-mix(in srgb,var(--tc) 35%,transparent)}
.ovr-main{display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap}
.ovr-num{position:relative;flex:none;width:132px;height:132px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-head),Impact,sans-serif;font-size:3.6rem;line-height:1;color:var(--tc);background:conic-gradient(var(--tc) calc(var(--p)*1%),rgba(103,232,249,.12) 0);box-shadow:0 0 30px color-mix(in srgb,var(--tc) 55%,transparent);text-shadow:0 0 18px var(--tc)}
.ovr-num:before{content:"";position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#0E2A40,#050B16)}
.ovr-num span,.ovr-num small{position:relative}
.ovr-num small{font-family:var(--font-body),sans-serif;font-size:.75rem;font-weight:800;letter-spacing:.25em;color:#8FB8D0;text-shadow:none}
.ovr-info{flex:1;min-width:180px}
.ovr-tier{display:inline-block;padding:.4rem 1.3rem;font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;letter-spacing:.08em;text-transform:uppercase;color:#04121C;background:var(--tc);transform:skewX(-12deg);box-shadow:0 0 24px var(--tc),0 4px 0 rgba(2,6,23,.6)}
.ovr-rank{margin-top:.6rem;font-weight:800;color:#E0F2FE}
.ovr-rank b{color:var(--tc);font-size:1.3rem}
.ovr-ladder{display:flex;gap:.3rem;margin-top:.7rem}
.ovr-ladder i{flex:1;height:8px;border-radius:4px;background:var(--c);opacity:.25}
.ovr-ladder i.on{opacity:1;box-shadow:0 0 10px var(--c)}
.ovr-ladder-l{display:flex;justify-content:space-between;font-size:.62rem;color:#8FB8D0;margin-top:.25rem;text-transform:uppercase;letter-spacing:.08em}
.ovr-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;align-items:center;margin-top:1rem}
.ovr-radar{width:100%;max-width:420px;margin:0 auto;display:block;overflow:visible}
.ovr-radar .grid{fill:none;stroke:rgba(103,232,249,.18);stroke-width:1}
.ovr-radar .grid.outer{stroke:rgba(103,232,249,.4);stroke-width:1.5}
.ovr-radar .axis{stroke:rgba(103,232,249,.14);stroke-dasharray:3 4}
.ovr-radar .shape{fill:url(#ovr-fill);stroke:url(#ovr-line);stroke-width:3;stroke-linejoin:round;filter:url(#ovr-glow);transform-origin:150px 140px;animation:ovr-grow 1.1s cubic-bezier(.2,.9,.3,1.2) both}
.ovr-radar .dot{stroke:#061423;stroke-width:2.5;animation:ovr-pop .5s .8s both;transform-box:fill-box;transform-origin:center}
.ovr-radar .lbl{font:800 11px var(--font-body),sans-serif;letter-spacing:.1em;fill:#8FB8D0}
.ovr-radar .val{font:400 20px var(--font-head),Impact,sans-serif}
@keyframes ovr-grow{from{transform:scale(0) rotate(-40deg);opacity:0}to{transform:none;opacity:1}}
@keyframes ovr-pop{from{transform:scale(0)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.ovr-radar .shape,.ovr-radar .dot{animation:none}}
.ovr-attrs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
.ovr-a{--k:#22D3EE;padding:.55rem .4rem;border-radius:14px;text-align:center;border:1.5px solid color-mix(in srgb,var(--k) 55%,transparent);background:color-mix(in srgb,var(--k) 12%,#061423)}
.ovr-a b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;font-weight:400;color:var(--k);text-shadow:0 0 12px color-mix(in srgb,var(--k) 60%,transparent)}
.ovr-a small{display:block;font-size:.66rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#8FB8D0}
.ovr-a i{display:block;height:4px;margin-top:.35rem;border-radius:2px;background:linear-gradient(90deg,var(--k) calc(var(--v)*1%),rgba(103,232,249,.12) 0)}
.ovr-note{margin:.9rem 0 0;font-size:.75rem;color:#8FB8D0}
`;

const LADDER = [...TIERS].reverse();
const COLORS = ['#22D3EE', '#F472B6', '#4ADE80', '#FB923C', '#60A5FA', '#C084FC'];
const CX = 150, CY = 140, R = 95;
const pt = (i, r) => {
  const a = (-90 + i * 60) * (Math.PI / 180);
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};
const poly = (r) => ATTRS.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');

function Radar({ attrs }) {
  const pts = ATTRS.map(([k], i) => pt(i, (R * attrs[k]) / 99));
  return (
    <svg className="ovr-radar" viewBox="-58 -14 416 304" role="img" aria-label={ATTRS.map(([k, l]) => `${l} ${attrs[k]}`).join(', ')}>
      <defs>
        <linearGradient id="ovr-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22D3EE" stopOpacity=".55" />
          <stop offset=".5" stopColor="#A855F7" stopOpacity=".45" />
          <stop offset="1" stopColor="#EC4899" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="ovr-line" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67E8F9" />
          <stop offset="1" stopColor="#F472B6" />
        </linearGradient>
        <filter id="ovr-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => <polygon key={f} className="grid" points={poly(R * f)} />)}
      <polygon className="grid outer" points={poly(R)} />
      {ATTRS.map(([k], i) => { const [x, y] = pt(i, R); return <line key={k} className="axis" x1={CX} y1={CY} x2={x} y2={y} />; })}
      <polygon className="shape" points={pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')} />
      {pts.map(([x, y], i) => <circle key={i} className="dot" cx={x} cy={y} r="5" fill={COLORS[i]} />)}
      {ATTRS.map(([k, label], i) => {
        const [x, y] = pt(i, R + 26);
        const anchor = Math.abs(x - CX) < 5 ? 'middle' : x > CX ? 'start' : 'end';
        const dy = i === 0 ? -10 : i === 3 ? 14 : 0;
        return (
          <text key={k} x={x} y={y + dy} textAnchor={anchor}>
            <tspan className="val" fill={COLORS[i]}>{attrs[k]}</tspan>
            <tspan className="lbl" dx="4">{label.toUpperCase()}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

export default async function ProfileRating({ code }) {
  const { data } = await supabaseServer().from('player_career').select('player_code,stats,other,archive');
  const me = computeRatings(data).get(code);
  const ovr = me?.ovr ?? null;
  const [, tier, color, icon] = tierOf(ovr);
  return (
    <section className="ovr" style={{ '--tc': color }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <ProfileCountUp />
      <div className="ovr-main">
        <div className="ovr-num" style={{ '--p': ovr ?? 0 }}>
          <span>{ovr ?? '--'}</span><small>OVR</small>
        </div>
        <div className="ovr-info">
          <div className="ovr-tier">{icon} {tier}</div>
          <div className="ovr-rank">
            {ovr != null ? <>Rank <b>#{me.rank}</b> of {me.total} players</> : 'Rating unlocks after the first recorded stats'}
          </div>
          <div className="ovr-ladder">
            {LADDER.map(([, name, c]) => <i key={name} className={name === tier ? 'on' : ''} style={{ '--c': c }} />)}
          </div>
          <div className="ovr-ladder-l">{LADDER.map(([, name]) => <span key={name}>{name}</span>)}</div>
        </div>
      </div>
      {ovr != null && (
        <div className="ovr-body">
          <Radar attrs={me.attrs} />
          <div className="ovr-attrs">
            {ATTRS.map(([k, label], i) => (
              <div key={k} className="ovr-a" style={{ '--k': COLORS[i] }}><b>{me.attrs[k]}</b><small>{label}</small><i style={{ '--v': me.attrs[k] }} /></div>
            ))}
          </div>
        </div>
      )}
      <ShareStory code={code} />
      <p className="ovr-note">Fan rating: compares this player with every player on Ground Zero Muri and moves as new stats are added.</p>
    </section>
  );
}
