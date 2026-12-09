import { supabaseServer } from '@/lib/supabase/server';
import { computeRatings, ATTRS, tierOf, TIERS } from '@/lib/playerRating';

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
.ovr-attrs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:1rem}
.ovr-a{--k:#22D3EE;padding:.55rem .4rem;border-radius:14px;text-align:center;border:1.5px solid color-mix(in srgb,var(--k) 55%,transparent);background:color-mix(in srgb,var(--k) 12%,#061423)}
.ovr-a:nth-child(2){--k:#F472B6}.ovr-a:nth-child(3){--k:#4ADE80}.ovr-a:nth-child(4){--k:#FB923C}.ovr-a:nth-child(5){--k:#60A5FA}.ovr-a:nth-child(6){--k:#C084FC}
.ovr-a b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;font-weight:400;color:var(--k);text-shadow:0 0 12px color-mix(in srgb,var(--k) 60%,transparent)}
.ovr-a small{display:block;font-size:.66rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#8FB8D0}
.ovr-a i{display:block;height:4px;margin-top:.35rem;border-radius:2px;background:linear-gradient(90deg,var(--k) calc(var(--v)*1%),rgba(103,232,249,.12) 0)}
.ovr-note{margin:.9rem 0 0;font-size:.75rem;color:#8FB8D0}
`;

const LADDER = [...TIERS].reverse();

export default async function ProfileRating({ code }) {
  const { data } = await supabaseServer().from('player_career').select('player_code,stats,other,archive');
  const me = computeRatings(data).get(code);
  const ovr = me?.ovr ?? null;
  const [, tier, color, icon] = tierOf(ovr);
  return (
    <section className="ovr" style={{ '--tc': color }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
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
        <div className="ovr-attrs">
          {ATTRS.map(([k, label]) => (
            <div key={k} className="ovr-a"><b>{me.attrs[k]}</b><small>{label}</small><i style={{ '--v': me.attrs[k] }} /></div>
          ))}
        </div>
      )}
      <p className="ovr-note">Fan rating: compares this player with every player on Ground Zero Muri and moves as new stats are added.</p>
    </section>
  );
}
