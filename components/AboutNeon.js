// Neon tabs for the About page: thick, bold, glowing, with a light running round the border.
export default function AboutNeon() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
const CSS = `
@property --abg{syntax:'<angle>';inherits:false;initial-value:0deg}
.ab .ab-bar{margin:.2rem 0 .4rem;gap:.8rem}
.ab .ab-tabs{flex:1 1 100%;flex-wrap:wrap;overflow:visible;gap:.9rem .8rem;padding:.9rem .4rem .6rem;margin:0}
.ab .ab-tab{--gc:#ff6a00;position:relative;display:inline-flex;align-items:center;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.15rem;letter-spacing:.1em;text-transform:uppercase;color:#fff;padding:.85rem 1.6rem;border:0;border-radius:14px;background:linear-gradient(180deg,#1a1a26,#08080d);box-shadow:0 0 10px var(--gc),inset 0 0 14px rgba(255,255,255,.06);text-shadow:0 0 8px var(--gc);animation:abPulse 2.2s ease-in-out infinite;transition:transform .15s}
.ab .ab-tab::before{content:"";position:absolute;inset:-3px;border-radius:17px;padding:3px;background:conic-gradient(from var(--abg),#ff6a00,#ffd000,#ff2e63,#c77dff,#22d3ee,#2bff88,#ff6a00);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:abSpin 2.6s linear infinite;pointer-events:none}
.ab .ab-tab:nth-child(7n+1){--gc:#ff6a00}.ab .ab-tab:nth-child(7n+2){--gc:#ff2e63;animation-delay:-.4s}.ab .ab-tab:nth-child(7n+3){--gc:#22d3ee;animation-delay:-.8s}
.ab .ab-tab:nth-child(7n+4){--gc:#ffd000;animation-delay:-1.2s}.ab .ab-tab:nth-child(7n+5){--gc:#2bff88;animation-delay:-1.6s}.ab .ab-tab:nth-child(7n+6){--gc:#c77dff;animation-delay:-2s}.ab .ab-tab:nth-child(7n+7){--gc:#ff4d4d;animation-delay:-.6s}
.ab .ab-tab:hover,.ab .ab-tab:active{transform:translateY(-3px) scale(1.05)}
.ab .ab-tab.on{color:#1a0900;background:linear-gradient(180deg,#ffb15c,#ff6a00 55%,#c24a00);text-shadow:0 1px 0 rgba(255,255,255,.45);transform:translateY(-2px) scale(1.06);box-shadow:0 0 22px #ff6a00,0 0 48px rgba(255,106,0,.75)}
.ab .ab-tab.on::before{animation-duration:1.4s}
.ab.ab-hi .ab-tab{font-family:var(--font-body),system-ui,sans-serif;font-weight:900;letter-spacing:.02em;font-size:1.1rem}
.ab .ab-lang{border:2px solid #22d3ee;border-radius:12px;box-shadow:0 0 14px rgba(34,211,238,.6),inset 0 0 10px rgba(34,211,238,.15);animation:abPulse 2.4s ease-in-out infinite;--gc:#22d3ee}
.ab .ab-lang a{padding:.6rem 1.1rem;font-weight:800;font-size:.95rem;color:#bfeffa}
.ab .ab-lang a.on{background:#22d3ee;color:#001318}
.ab .ab-jump{gap:.7rem;margin:.2rem 0 1rem}
.ab .ab-jump a{--gc:#ff6a00;color:#fff;font-weight:700;font-size:.92rem;padding:.5rem 1.1rem;border-radius:10px;border:2px solid var(--gc);background:#0b0b12;box-shadow:0 0 10px var(--gc);text-shadow:0 0 6px var(--gc);animation:abPulse 2.8s ease-in-out infinite}
.ab .ab-jump a:nth-child(5n+2){--gc:#ff2e63;animation-delay:-.5s}.ab .ab-jump a:nth-child(5n+3){--gc:#22d3ee;animation-delay:-1s}.ab .ab-jump a:nth-child(5n+4){--gc:#ffd000;animation-delay:-1.5s}.ab .ab-jump a:nth-child(5n+5){--gc:#2bff88;animation-delay:-2s}
.ab .ab-jump a:hover{background:var(--gc);color:#000;text-shadow:none;border-color:var(--gc)}
@keyframes abSpin{to{--abg:360deg}}
@keyframes abPulse{0%,100%{box-shadow:0 0 8px var(--gc),inset 0 0 12px rgba(255,255,255,.05);text-shadow:0 0 6px var(--gc)}50%{box-shadow:0 0 24px var(--gc),0 0 42px var(--gc),inset 0 0 14px rgba(255,255,255,.08);text-shadow:0 0 16px var(--gc),0 0 26px var(--gc)}}
@media (max-width:640px){.ab .ab-tab{font-size:1rem;padding:.75rem 1.3rem}}
@media (prefers-reduced-motion:reduce){.ab .ab-tab,.ab .ab-tab::before,.ab .ab-lang,.ab .ab-jump a{animation:none}}
`;
