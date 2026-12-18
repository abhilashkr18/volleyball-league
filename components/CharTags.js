import Link from 'next/link';

const FLAME = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 40'%3E%3Cpath d='M0 40C2 30 10 26 8 14C14 20 17 26 15 32C19 28 20 22 18 16C26 24 29 34 26 40Z'/%3E%3Cpath d='M26 40C26 24 36 20 36 4C44 14 50 24 46 32C50 30 52 26 51 22C58 30 58 38 54 40Z'/%3E%3Cpath d='M54 40C54 32 62 28 62 18C68 24 72 30 70 36C74 34 76 30 75 26C82 32 84 38 82 40Z'/%3E%3C/svg%3E\")";

export const CHAR_CSS = `
.gc-box{--mk:${FLAME};margin-top:1.2rem;padding:1.2rem 1.1rem 1.4rem;border:1px solid #ffffff22;border-radius:20px;position:relative;
 background:radial-gradient(90% 60% at 50% 0%,#3b1d6e55,transparent 70%),linear-gradient(160deg,#0b0b18,#120c24 55%,#090912);
 box-shadow:inset 0 0 0 1px #ffffff0d,0 20px 50px #0008}
.gc-box h3{margin:0;font-size:1.05rem;letter-spacing:.18em;text-transform:uppercase;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}
.gc-rar{font-size:.66rem;letter-spacing:.22em;padding:.25rem .6rem;border:2px solid currentColor;border-radius:6px;font-weight:900;box-shadow:0 0 14px currentColor}
.gc-row{display:grid;gap:1.1rem;grid-template-columns:1fr 1.5fr 1fr;align-items:end;padding:58px 0 40px}
.gc-row .main{order:2}.gc-row .s1{order:1}.gc-row .s2{order:3}
@media(max-width:760px){.gc-row{grid-template-columns:1fr 1fr;padding:62px 0 40px;row-gap:3.2rem}.gc-row .main{grid-column:1/-1;order:1}.gc-row .s1{order:2}.gc-row .s2{order:3}}
/* fire frame */
.fx{--mk:${FLAME};--f1:#ff3d00;--f2:#ffd54a;--c1:#fff;--c2:color-mix(in srgb,var(--c1) 32%,#000);position:relative;border-radius:16px;padding:3px;
 background:linear-gradient(135deg,var(--f1),var(--f2) 50%,var(--f1));animation:fxglow 2.2s ease-in-out infinite alternate}
.fx.sm{--f1:var(--c1);--f2:color-mix(in srgb,var(--c1) 35%,#fff);--fh:30px;--fw:46px}
.fx.lg{--fh:58px;--fw:74px}
@keyframes fxglow{from{box-shadow:0 0 16px color-mix(in srgb,var(--f1) 50%,transparent),0 0 38px color-mix(in srgb,var(--c1) 22%,transparent)}to{box-shadow:0 0 28px color-mix(in srgb,var(--f1) 85%,transparent),0 0 70px color-mix(in srgb,var(--c1) 40%,transparent)}}
.fx-in{position:relative;z-index:2;border-radius:13px;overflow:hidden;
 background:radial-gradient(120% 80% at 50% 0%,color-mix(in srgb,var(--c1) 34%,transparent),transparent 62%),linear-gradient(170deg,var(--c2),#05050c 74%)}
.fx-in:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(125deg,transparent 0 16px,#ffffff07 16px 18px);pointer-events:none}
.fx-in:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 42%,#ffffff26 50%,transparent 58%);transform:translateX(-130%);animation:fxshine 5s ease-in-out infinite;pointer-events:none}
@keyframes fxshine{0%,50%{transform:translateX(-130%)}100%{transform:translateX(130%)}}
.fl{position:absolute;left:-3px;right:-3px;height:var(--fh,44px);pointer-events:none;z-index:1;
 background:linear-gradient(to top,var(--f1) 0%,var(--f2) 62%,transparent 100%);
 -webkit-mask:var(--mk) repeat-x 0 100%/var(--fw,60px) 100%;mask:var(--mk) repeat-x 0 100%/var(--fw,60px) 100%;transform-origin:50% 100%}
.fl.t{bottom:calc(100% - 7px);animation:flk .8s ease-in-out infinite alternate}
.fl.t.o{--fw:calc(var(--fwb,60px) * .7);height:calc(var(--fh,44px) * .8);opacity:.8;bottom:calc(100% - 7px);animation-duration:1.1s;animation-delay:-.4s;-webkit-mask-position:20px 100%;mask-position:20px 100%}
.fl.b{top:calc(100% - 7px);transform:rotate(180deg);animation:flkb .9s ease-in-out infinite alternate;height:calc(var(--fh,44px) * .7)}
@keyframes flk{0%{transform:scaleY(.8) skewX(-3deg)}100%{transform:scaleY(1.1) skewX(3deg)}}
@keyframes flkb{0%{transform:rotate(180deg) scaleY(.8) skewX(3deg)}100%{transform:rotate(180deg) scaleY(1.08) skewX(-3deg)}}
@media(prefers-reduced-motion:reduce){.fx,.fl,.fx-in:after{animation:none}}
.cc{position:relative;z-index:3;padding:1rem 1rem 1.1rem;text-align:center}
.cc .e{font-size:2.4rem;line-height:1;filter:drop-shadow(0 0 12px var(--c1))}
.cc .u{font-size:.66rem;letter-spacing:.26em;text-transform:uppercase;color:var(--c1);margin-top:.35rem;font-weight:900}
.cc .nm{font-size:1.1rem;font-weight:900;letter-spacing:.05em;text-transform:uppercase;margin-top:.15rem;line-height:1.1;
 background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--c1) 55%,#fff));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--c1) 60%,transparent))}
.cc .why{margin-top:.4rem;font-size:.78rem;opacity:.85}
.cc .tag{display:inline-block;font-size:.58rem;letter-spacing:.3em;font-weight:900;padding:.18rem .5rem;margin-bottom:.4rem;border:1px solid #ffffff55;border-radius:4px;background:#0006}
.main .cc{padding:1.3rem 1rem 1.4rem}
.main .cc .e{font-size:4.6rem;margin:.1rem 0 .2rem;filter:drop-shadow(0 0 22px var(--c1)) drop-shadow(0 0 8px #fff6)}
.main .cc .nm{font-size:1.9rem}
.main .cc .u{font-size:.74rem}
.main .cc .why{font-size:.9rem}
.gc-links{margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap}.gc-link{display:inline-block;margin-top:.4rem}
`;

export function Fx({ c, kind = 'sm', children, className = '', f }) {
  return (
    <div className={`fx ${kind} ${className}`} style={{ '--c1': c.c1, ...(f ? { '--f1': f[0], '--f2': f[1] } : {}) }}>
      <i className="fl t" /><i className="fl t o" /><i className="fl b" />
      <div className="fx-in">{children}</div>
    </div>
  );
}

export function CharCard({ c, main, role }) {
  return (
    <div className="cc">
      {main && <div className="tag">👑 MAIN CHARACTER</div>}
      <div className="e">{c.e}</div>
      <div className="u">{c.uni}</div>
      <div className="nm">{c.name}</div>
      <div className="why">{c.reason}{c.manual ? ' ★' : ''}</div>
    </div>
  );
}

export default function CharTags({ code, data, name }) {
  const { chars, rarity } = data;
  const [m, a, b] = chars;
  return (
    <section className="gc-box">
      <style>{CHAR_CSS}</style>
      <h3>🎭 GZ Characters <span className="gc-rar" style={{ color: rarity.c }}>{rarity.name}</span></h3>
      <div className="gc-row">
        <div className="s1"><Fx c={a} kind="sm"><CharCard c={a} /></Fx></div>
        <div className="main"><Fx c={m} kind="lg"><CharCard c={m} main /></Fx></div>
        <div className="s2"><Fx c={b} kind="sm"><CharCard c={b} /></Fx></div>
      </div>
      <div className="gc-links">
        <Link className="btn gc-link" href={`/players/${code}/character`}>📤 Character Card & Share</Link>{' '}
        <Link className="btn gc-link" href={`/battle?a=${code}`}>⚔️ Battle karo</Link>{' '}
        <Link className="btn gc-link" href="/characters">🧬 Character Wall</Link>
      </div>
    </section>
  );
}
