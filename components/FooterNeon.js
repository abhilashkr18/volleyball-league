// Footer "neon" look. Pure CSS: styles the existing footer links by their address, so no markup changes.
export default function FooterNeon() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
const CSS = `
@property --ftg{syntax:'<angle>';inherits:false;initial-value:0deg}
.foot{position:relative;margin-top:4rem;padding:2.4rem 0 1.2rem;border-top:0;background:radial-gradient(60% 70% at 8% 0,rgba(255,106,0,.2),transparent),radial-gradient(50% 60% at 95% 15%,rgba(34,211,238,.13),transparent),radial-gradient(60% 55% at 50% 100%,rgba(199,125,255,.16),transparent),#050508}
.foot::before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(90deg,#ff6a00,#ff2e63,#c77dff,#22d3ee,#2bff88,#ff6a00);background-size:300% 100%;animation:ftFlow 7s linear infinite;box-shadow:0 0 18px rgba(255,106,0,.7)}
.foot .cols{gap:1.2rem;grid-template-columns:1.1fr 1fr 1fr 1fr}
.foot .cols>div{--fc:#ff6a00;position:relative;isolation:isolate;padding:1.2rem 1.1rem 1rem;border-radius:20px;border:1px solid #ffffff1a;background:linear-gradient(160deg,#15151d,#08080c);box-shadow:0 10px 28px rgba(0,0,0,.5),0 0 22px -8px var(--fc)}
.foot .cols>div:nth-child(2){--fc:#22d3ee}.foot .cols>div:nth-child(3){--fc:#ff2e63}.foot .cols>div:nth-child(4){--fc:#2bff88}
.foot .cols>div::before{content:"";position:absolute;inset:-2px;border-radius:22px;padding:2px;z-index:-1;background:conic-gradient(from var(--ftg),var(--fc),#c77dff,transparent 30%,transparent 68%,var(--fc));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:ftSpin 6s linear infinite;pointer-events:none}
.foot .logo-img{border-radius:12px;border:2px solid #ff6a00;box-shadow:0 0 20px rgba(255,106,0,.6)}
.foot .script{font-size:1.7rem;text-shadow:0 0 18px rgba(255,106,0,.8)}
.foot h4{display:flex;align-items:center;gap:.6rem;margin:0 0 .8rem;font-size:1.45rem;letter-spacing:.1em;color:#fff;text-shadow:0 0 16px var(--fc)}
.foot h4::before{content:"";width:7px;height:1em;border-radius:4px;background:var(--fc);box-shadow:0 0 12px var(--fc)}
.foot .cols a{display:flex;align-items:center;gap:.65rem;margin:.4rem 0;padding:.6rem .85rem;border-radius:12px;border:1px solid #ffffff12;border-left:4px solid var(--fc);background:rgba(255,255,255,.05);color:#f1f1f7;font-weight:700;font-size:1rem;letter-spacing:.02em;transition:transform .15s,box-shadow .15s,background .15s}
.foot .cols a::before{content:"•";font-size:1.15rem;line-height:1}
.foot .cols a[href="/"]::before{content:"🏠"}.foot .cols a[href="/about"]::before{content:"📖"}.foot .cols a[href="/sports"]::before{content:"🏅"}.foot .cols a[href="/gallery"]::before{content:"🖼️"}
.foot .cols a[href="/videos"]::before{content:"🎬"}.foot .cols a[href="/events"]::before{content:"📅"}.foot .cols a[href="/players"]::before{content:"👥"}.foot .cols a[href="/admin"]::before{content:"⚙️"}
.foot .cols a[href*="youtube"]{--fc:#ff3b3b}.foot .cols a[href*="youtube"]::before{content:"▶️"}
.foot .cols a[href*="instagram"]{--fc:#ff2e9a}.foot .cols a[href*="instagram"]::before{content:"📸"}
.foot .cols a[href*="maps"]{--fc:#2bff88}.foot .cols a[href*="maps"]::before{content:"📍"}
.foot .cols a:hover,.foot .cols a:active{transform:translateX(6px);color:#fff;background:linear-gradient(90deg,rgba(255,255,255,.14),rgba(255,255,255,.03));box-shadow:-6px 0 22px -4px var(--fc)}
.foot .copy{position:relative;margin-top:1.8rem;padding-top:1.2rem;border-top:0;text-align:center;color:#cfcfda;font-weight:600;letter-spacing:.03em}
.foot .copy::before{content:"";display:block;height:3px;margin-bottom:1.1rem;border-radius:3px;background:linear-gradient(90deg,transparent,#ff6a00,#22d3ee,#c77dff,#2bff88,transparent);box-shadow:0 0 14px rgba(34,211,238,.5)}
@keyframes ftFlow{to{background-position:300% 0}}
@keyframes ftSpin{to{--ftg:360deg}}
@media (max-width:760px){.foot .cols{grid-template-columns:1fr 1fr;gap:.9rem}.foot .cols>div:first-child{grid-column:1/-1;text-align:center}.foot .cols>div:first-child .logo-img{display:block;margin:0 auto}.foot .cols>div{padding:1rem .8rem}.foot h4{font-size:1.2rem}.foot .cols a{font-size:.92rem;padding:.55rem .65rem}}
@media (prefers-reduced-motion:reduce){.foot::before,.foot .cols>div::before{animation:none}}
`;
