// A single GZ player card. Pure markup (works in server and client components).
import Avatar from '@/components/Avatar';
export const RAR_LABEL = { bronze: 'BRONZE', silver: 'SILVER', gold: 'GOLD', icon: 'ICON' };

export default function GzCard({ p, s = 1, back = false, locked = false, extra = '', onClick }) {
  if (back) {
    return (
      <div className={`gc gc-back ${extra}`} style={{ '--s': s }} onClick={onClick}>
        <div className="gc-bk"><b>GZ</b><small>ARENA</small><i /></div>
      </div>
    );
  }
  if (locked) {
    return (
      <div className={`gc gc-lock ${extra}`} style={{ '--s': s }}>
        <div className="gc-in"><div className="gc-q">?</div><div className="gc-nm">LOCKED</div></div>
      </div>
    );
  }
  return (
    <div className={`gc r-${p.rar} ${extra}`} style={{ '--s': s }} onClick={onClick}>
      <div className="gc-in">
        <div className="gc-top"><b className="gc-rt">{p.rating}</b><span className="gc-rr">{RAR_LABEL[p.rar]}</span><span className="gc-ic">{p.icons}</span></div>
        <div className="gc-ph">{p.photo ? <Avatar thumb="md" src={p.photo} alt="" loading="lazy" /> : <i>{p.name[0]}</i>}</div>
        <div className="gc-nm">{p.name.replace(/\s*\(.*?\)\s*/g, ' ').trim()}</div>
        <div className="gc-st">{p.stats.map(([k, v]) => <span key={k}><b>{v}</b><small>{k}</small></span>)}</div>
      </div>
      <i className="gc-shine" />
    </div>
  );
}

export const CARD_CSS = `
.gc{--s:1;--c1:#fff;--c2:#ccc;--c3:#888;--tx:#111;--ac:#fff;position:relative;width:calc(200px*var(--s));height:calc(290px*var(--s));font-size:calc(16px*var(--s));flex:none;border-radius:1.1em;padding:.18em;background:linear-gradient(150deg,var(--c1),var(--c2) 50%,var(--c3));box-shadow:0 .9em 1.6em -.5em rgba(0,0,0,.8),0 0 1.4em -.2em var(--ac);color:var(--tx);user-select:none;-webkit-user-select:none}
.gc-in{position:relative;height:100%;border-radius:.95em;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--c1) 70%,#fff),color-mix(in srgb,var(--c2) 80%,#000 0%) 55%,color-mix(in srgb,var(--c3) 90%,#000));box-shadow:inset 0 0 0 .1em rgba(255,255,255,.45),inset 0 -2.4em 3em -1.4em rgba(0,0,0,.45)}
.gc-in:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 80% 8%,rgba(255,255,255,.55),transparent 45%),repeating-linear-gradient(115deg,transparent 0 .6em,rgba(255,255,255,.07) .6em .7em);pointer-events:none}
.gc-top{position:absolute;left:.7em;top:.55em;z-index:3;display:flex;flex-direction:column;align-items:flex-start;line-height:1}
.gc-rt{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:2.6em;text-shadow:0 .04em 0 rgba(255,255,255,.35)}
.gc-rr{font-weight:800;font-size:.58em;letter-spacing:.18em;margin-top:.15em}
.gc-ic{font-size:.85em;margin-top:.5em;letter-spacing:.1em}
.gc-ph{position:absolute;right:.1em;top:.5em;width:78%;height:60%;z-index:2;-webkit-mask-image:linear-gradient(180deg,#000 70%,transparent);mask-image:linear-gradient(180deg,#000 70%,transparent)}
.gc-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block;filter:drop-shadow(0 .3em .5em rgba(0,0,0,.5))}
.gc-ph i{display:grid;place-items:center;width:100%;height:100%;font:400 6em var(--font-head),Impact,sans-serif;font-style:normal;opacity:.35}
.gc-nm{position:absolute;left:.4em;right:.4em;top:62%;z-index:3;text-align:center;font-family:var(--font-head),Impact,sans-serif;font-size:1.35em;line-height:1.05;text-transform:uppercase;letter-spacing:.04em;padding-bottom:.25em;border-bottom:.1em solid color-mix(in srgb,var(--tx) 45%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gc-st{position:absolute;left:.5em;right:.5em;bottom:.7em;z-index:3;display:flex;justify-content:space-around;gap:.2em}
.gc-st span{display:flex;flex-direction:column;align-items:center;min-width:0}
.gc-st b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.25em;line-height:1}
.gc-st small{font-weight:800;font-size:.5em;letter-spacing:.12em;opacity:.8;margin-top:.15em}
.gc-shine{position:absolute;inset:0;border-radius:1.1em;pointer-events:none;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.55) 48%,transparent 60%);background-size:250% 100%;background-position:150% 0;mix-blend-mode:overlay;animation:gcsh 4.5s ease-in-out infinite}
@keyframes gcsh{0%,55%{background-position:150% 0}100%{background-position:-60% 0}}
.r-bronze{--c1:#e0a36b;--c2:#b56f35;--c3:#6b3a15;--tx:#2a1405;--ac:rgba(205,127,50,.55)}
.r-silver{--c1:#f7f9fc;--c2:#b4bccb;--c3:#6f7889;--tx:#141a26;--ac:rgba(200,210,230,.6)}
.r-gold{--c1:#fff0a6;--c2:#F5B820;--c3:#a86b00;--tx:#2e1d00;--ac:rgba(245,184,32,.8)}
.r-icon{--c1:#2b1a55;--c2:#0c0a1c;--c3:#000;--tx:#fff;--ac:rgba(168,85,247,.95);background:linear-gradient(150deg,#FFE27A,#c77dff 30%,#38BDF8 55%,#22E58B 75%,#FFE27A);background-size:300% 300%;animation:gcholo 6s linear infinite}
.r-icon .gc-in{background:linear-gradient(160deg,#241448,#0a0818 60%,#000)}
.r-icon .gc-in:before{background:radial-gradient(circle at 80% 8%,rgba(199,125,255,.5),transparent 45%),repeating-linear-gradient(115deg,transparent 0 .6em,rgba(255,255,255,.05) .6em .7em)}
.r-icon .gc-rt,.r-icon .gc-nm,.r-icon .gc-st b{background:linear-gradient(180deg,#fff,#FFE27A 60%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 .05em 0 rgba(0,0,0,.6))}
@keyframes gcholo{to{background-position:300% 300%}}
.gc-back{background:linear-gradient(150deg,#FFE27A,#c77dff 40%,#38BDF8);cursor:pointer}
.gc-bk{height:100%;border-radius:.95em;display:grid;place-content:center;text-align:center;background:radial-gradient(circle at 50% 35%,#3a1f78,#0a0818 70%);position:relative;overflow:hidden}
.gc-bk b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:5em;line-height:.9;background:linear-gradient(180deg,#fff,#FFE27A 60%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .06em 0 #000)}
.gc-bk small{letter-spacing:.5em;font-weight:800;color:#c9b8ff;font-size:.8em}
.gc-bk i{position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 .7em,rgba(255,255,255,.05) .7em .8em)}
.gc-lock{background:linear-gradient(150deg,#2a2a34,#15151b);box-shadow:0 .5em 1em -.5em #000;opacity:.8}
.gc-lock .gc-in{background:linear-gradient(160deg,#1b1b22,#0c0c10);box-shadow:inset 0 0 0 .1em rgba(255,255,255,.08);display:grid;place-content:center;text-align:center}
.gc-q{font:400 6em var(--font-head),Impact,sans-serif;color:#3a3a46;line-height:1}
.gc-lock .gc-nm{position:static;border:0;color:#4a4a58;font-size:1em;letter-spacing:.3em}
`;
