// Player profile look: neon vault. Cyan, pink, lime, violet, orange, blue on deep navy.
// No gold, silver, yellow, white or black accents.
const CSS = `
body:has(.pf){background:radial-gradient(circle at 0 0,rgba(34,211,238,.16),transparent 40%),radial-gradient(circle at 100% 30%,rgba(236,72,153,.14),transparent 40%),radial-gradient(circle at 20% 90%,rgba(168,85,247,.14),transparent 45%),#050B16}
.pf{position:relative;min-width:0;overflow-x:clip;color:#E0F2FE;--g:#22D3EE;--edge:rgba(103,232,249,.45);--txt:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.pf-hero{position:relative;overflow:hidden;border:2px solid rgba(34,211,238,.6);border-bottom:6px solid #0E7490;border-radius:28px;padding:1.8rem 1.2rem;display:flex;flex-wrap:wrap;gap:1.4rem;align-items:center;justify-content:center;background:linear-gradient(115deg,transparent 60%,rgba(236,72,153,.35) 60% 64%,transparent 64% 67%,rgba(34,211,238,.25) 67% 69%,transparent 69%),radial-gradient(circle at 10% 0,rgba(34,211,238,.4),transparent 50%),radial-gradient(circle at 95% 100%,rgba(168,85,247,.4),transparent 55%),repeating-linear-gradient(90deg,rgba(103,232,249,.05) 0 1px,transparent 1px 46px),#061423;box-shadow:0 24px 50px -16px rgba(2,6,23,.9),0 0 44px rgba(34,211,238,.25)}
.pf-photo{width:200px;height:240px;object-fit:cover;object-position:top;border-radius:20px;border:3px solid #22D3EE;box-shadow:0 0 0 4px rgba(236,72,153,.55),0 0 40px rgba(34,211,238,.55),0 0 70px rgba(236,72,153,.35)}
.pf-initial{display:flex;align-items:center;justify-content:center;font-size:5rem;color:#22D3EE;background:linear-gradient(150deg,#0B2236,#1E1037)}
.pf-id{flex:1;min-width:220px;text-align:center}
.pf-id h1{margin:0;font-style:italic;text-transform:uppercase;line-height:1.02;font-size:clamp(2.4rem,10vw,4.6rem);color:#67E8F9;background:none;-webkit-text-fill-color:#67E8F9;text-shadow:1px 1px 0 #22D3EE,2px 2px 0 #0891B2,3px 3px 0 #BE185D,4px 4px 0 #9D174D,5px 5px 0 #4C1D95,6px 12px 20px rgba(2,6,23,.8)}
.pf-code{display:inline-block;margin-top:.7rem;padding:.35rem 1.5rem;background:linear-gradient(90deg,#EC4899,#A855F7);color:#FDF2F8;font-weight:800;letter-spacing:.12em;transform:skewX(-12deg);box-shadow:0 0 22px rgba(236,72,153,.55),0 4px 0 #4C1D95}
.pf-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;width:100%}
.pf-fact{padding:.7rem .5rem;border-radius:16px;text-align:center;border:1.5px solid var(--k);border-bottom:4px solid var(--k);background:linear-gradient(160deg,color-mix(in srgb,var(--k) 22%,transparent),rgba(5,11,22,.7))}
.pf-fact:nth-child(1){--k:#4ADE80}.pf-fact:nth-child(2){--k:#F472B6}.pf-fact:nth-child(3){--k:#60A5FA}
.pf-fact b{color:var(--k)}
.pf-fact small,.pf-card small{display:block;color:var(--soft);font-size:.75rem;text-transform:uppercase;letter-spacing:.06em}
.pf-radio{position:absolute;left:0;width:1px;height:1px;margin:0;opacity:0;pointer-events:none}
.pf-tabs{max-width:100%;padding:.9rem .6rem 1.1rem;display:flex;overflow-x:auto;gap:.6rem;margin:1rem 0 1.1rem}
.pf-tabs label{--t:#22D3EE;position:relative;flex:1 0 auto;text-align:center;padding:.85rem 1.2rem;cursor:pointer;font-weight:900;font-style:italic;letter-spacing:.05em;text-transform:uppercase;color:var(--t);text-shadow:0 0 12px color-mix(in srgb,var(--t) 70%,transparent);border:2px solid var(--t);border-bottom-width:5px;border-radius:12px;background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.4) 50%,transparent 65%) no-repeat -120% 0/60% 100%,color-mix(in srgb,var(--t) 14%,#061423);transform:skewX(-10deg);transition:transform .2s;animation:pf-breathe 2.2s ease-in-out infinite,pf-shine 3.2s ease-in-out infinite}
.pf-tabs label:hover{transform:skewX(-10deg) translateY(-3px) scale(1.05)}
.pf-tabs label:active{transform:skewX(-10deg) scale(.95)}
.pf-tabs label:nth-of-type(6n+2){--t:#F472B6;animation-delay:.3s,.5s}.pf-tabs label:nth-of-type(6n+3){--t:#4ADE80;animation-delay:.6s,1s}.pf-tabs label:nth-of-type(6n+4){--t:#C084FC;animation-delay:.9s,1.5s}.pf-tabs label:nth-of-type(6n+5){--t:#FB923C;animation-delay:1.2s,2s}.pf-tabs label:nth-of-type(6n+6){--t:#60A5FA;animation-delay:1.5s,2.5s}
@keyframes pf-breathe{0%,100%{box-shadow:0 0 0 0 transparent,0 0 8px color-mix(in srgb,var(--t) 35%,transparent)}50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--t) 22%,transparent),0 0 28px color-mix(in srgb,var(--t) 85%,transparent)}}
@keyframes pf-shine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@keyframes pf-bounce{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(5px)}}
@media (prefers-reduced-motion:reduce){.pf-tabs label,.pf-tabs label:after{animation:none!important}}
.pf-pane{display:none}
.pf-title{display:flex;align-items:center;gap:.7rem;margin:0 0 1rem;font-style:italic;text-transform:uppercase;color:#67E8F9;text-shadow:2px 3px 0 #9D174D}
.pf-title:before{content:"";width:8px;height:1.9rem;border-radius:4px;background:linear-gradient(180deg,#22D3EE,#EC4899);box-shadow:0 0 14px rgba(34,211,238,.7)}
.pf-box{position:relative;border:1.5px solid rgba(103,232,249,.45);border-bottom:5px solid #0E7490;border-radius:22px;padding:1.1rem;margin-bottom:1.1rem;background:radial-gradient(circle at 100% 0,rgba(168,85,247,.2),transparent 50%),radial-gradient(circle at 0 100%,rgba(34,211,238,.15),transparent 50%),linear-gradient(160deg,#0A1A2C,#070F1D);box-shadow:0 18px 30px -14px rgba(2,6,23,.9)}
.pf-box:nth-of-type(3n+2){border-color:rgba(244,114,182,.5);border-bottom-color:#9D174D}
.pf-box:nth-of-type(3n+3){border-color:rgba(74,222,128,.45);border-bottom-color:#15803D}
.pf-box[style*="245,184,32"]{border-color:rgba(192,132,252,.6)!important;border-bottom-color:#6D28D9!important}
.pf-box h3{margin:0 0 .8rem;font-style:italic;text-transform:uppercase;color:#F472B6;text-shadow:0 0 16px rgba(236,72,153,.45)}
.pf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.7rem}
.pf-card{--k:#22D3EE;text-align:center;padding:.9rem .4rem;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--k) 55%,transparent);border-bottom:4px solid var(--k);background:linear-gradient(160deg,color-mix(in srgb,var(--k) 20%,transparent),rgba(5,11,22,.6) 70%);transition:transform .2s,box-shadow .2s}
.pf-card:hover{transform:translateY(-4px);box-shadow:0 14px 26px -10px color-mix(in srgb,var(--k) 60%,transparent)}
.pf-card:nth-child(6n+2){--k:#F472B6}.pf-card:nth-child(6n+3){--k:#4ADE80}.pf-card:nth-child(6n+4){--k:#C084FC}.pf-card:nth-child(6n+5){--k:#FB923C}.pf-card:nth-child(6n+6){--k:#60A5FA}
.pf-card b{display:block;font-size:1.6rem;color:var(--k);text-shadow:0 0 18px color-mix(in srgb,var(--k) 55%,transparent)}
.pf-table{width:100%;border-collapse:collapse;text-align:right}
.pf-table th,.pf-table td{padding:.5rem .3rem;border-bottom:1px solid rgba(103,232,249,.12)}
.pf-table th:first-child,.pf-table td:first-child{text-align:left}
.pf-table th{color:#67E8F9;text-transform:uppercase;font-size:.8rem;letter-spacing:.06em}
.pf-table td:first-child{color:#F472B6;font-weight:800}
.pf-table td:nth-child(3){color:#4ADE80}.pf-table td:nth-child(4){color:#C084FC}
.pf-table tbody tr:nth-child(even){background:rgba(34,211,238,.05)}
.pf-recent{display:flex;justify-content:space-between;gap:.5rem;padding:.6rem .4rem;border-bottom:1px solid rgba(103,232,249,.14);color:var(--txt);text-decoration:none;font-size:.9rem;border-radius:8px}
.pf-recent span:last-child{color:#67E8F9;font-weight:700}
.pf-recent:hover{background:rgba(34,211,238,.08)}
.pf-note{color:var(--soft);font-size:.8rem;margin:0 0 .8rem}
.pf .btn{color:#FDF2F8;border:0;border-radius:999px;background:linear-gradient(90deg,#EC4899,#A855F7 55%,#3B82F6);box-shadow:0 0 20px rgba(236,72,153,.45),0 4px 0 #4C1D95}
.pf .btn.btn-line{color:#67E8F9;background:rgba(34,211,238,.1);border:1.5px solid #22D3EE;box-shadow:0 0 14px rgba(34,211,238,.3)}
.pf .ms-box{border:1.5px solid rgba(251,146,60,.55);border-bottom:5px solid #C2410C;border-radius:22px;background:radial-gradient(circle at 100% 0,rgba(236,72,153,.22),transparent 55%),linear-gradient(160deg,rgba(251,146,60,.16),#070F1D 70%)}
.pf .ms-box h2{color:#FB923C;font-style:italic;text-transform:uppercase}
.pf .ms-s{border-radius:16px;background:color-mix(in srgb,var(--c) 12%,#061423);border:1.5px solid color-mix(in srgb,var(--c) 50%,transparent);border-bottom:4px solid var(--c)}
.pf .ms-s small,.pf .muted{color:var(--soft)}

/* ---------- hero action buttons: pulse + rotating neon border ---------- */
@property --pfg{syntax:'<angle>';inherits:false;initial-value:0deg}
.pf-id>div:last-child{display:flex;flex-wrap:wrap;gap:1.1rem .8rem;justify-content:center;margin-top:1.2rem!important}
.pf-id>div:last-child>.btn{--c:#22D3EE;--c2:#F472B6;--c3:#A855F7;position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:.45rem;padding:.85rem 1.4rem;border:0;border-radius:14px;font-weight:900;font-size:1rem;letter-spacing:.05em;text-transform:uppercase;text-decoration:none;color:#fff;text-shadow:0 0 10px var(--c),0 0 3px var(--c);background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.34) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(180deg,#141a2e,#070b16);box-shadow:0 0 16px color-mix(in srgb,var(--c) 55%,transparent);animation:pfBtnPulse 2.2s ease-in-out infinite,pfBtnShine 3s ease-in-out infinite;transition:transform .15s}
.pf-id>div:last-child>.btn::before{content:"";position:absolute;inset:-3px;border-radius:17px;padding:3px;z-index:-1;background:conic-gradient(from var(--pfg),var(--c),var(--c2),var(--c3),var(--c));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:pfSpin 3.5s linear infinite}
.pf-id>div:last-child>.btn:nth-child(2){--c:#C084FC;--c2:#22D3EE;--c3:#F472B6;animation-delay:-.7s,.4s}
.pf-id>div:last-child>.btn:nth-child(3){--c:#4ADE80;--c2:#22D3EE;--c3:#FB923C;animation-delay:-1.4s,.8s}
.pf-id>div:last-child>.btn:hover{transform:translateY(-4px) scale(1.07)}
.pf-id>div:last-child>.btn:hover::before{animation-duration:1.2s}
.pf-id>div:last-child>.btn:active{transform:scale(.94)}
@keyframes pfSpin{to{--pfg:360deg}}
@keyframes pfBtnPulse{0%,100%{box-shadow:0 0 10px color-mix(in srgb,var(--c) 40%,transparent)}50%{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 18%,transparent),0 0 30px color-mix(in srgb,var(--c) 90%,transparent)}}
@keyframes pfBtnShine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@media (max-width:520px){.pf-id>div:last-child{gap:.9rem .6rem}.pf-id>div:last-child>.btn{flex:1 1 auto;justify-content:center;padding:.62rem .9rem;font-size:.8rem;letter-spacing:.03em;border-radius:12px}.pf-id>div:last-child>.btn::before{border-radius:15px}}
@media (prefers-reduced-motion:reduce){.pf-id>div:last-child>.btn,.pf-id>div:last-child>.btn::before{animation:none}}
`;
export default function ProfileStyles({ count }) {
  const tabs = Array.from({ length: count }, (_, i) => `
#pf-tab${i}:checked~.pf-tabs label[for=pf-tab${i}]{background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.5) 50%,transparent 65%) no-repeat -120% 0/60% 100%,var(--t);color:var(--ink);text-shadow:none;transform:skewX(-10deg) translateY(-3px) scale(1.07);z-index:1;animation:pf-breathe 1.3s ease-in-out infinite,pf-shine 2.4s ease-in-out infinite}
#pf-tab${i}:checked~.pf-tabs label[for=pf-tab${i}]:after{content:"";position:absolute;left:50%;bottom:-15px;border:8px solid transparent;border-top:9px solid var(--t);border-bottom:0;transform:translateX(-50%);animation:pf-bounce 1s ease-in-out infinite}
#pf-tab${i}:focus-visible~.pf-tabs label[for=pf-tab${i}]{outline:2px solid #22D3EE}
#pf-tab${i}:checked~.pf-pane${i}{display:block}`).join('');
  return <style dangerouslySetInnerHTML={{ __html: CSS + tabs }} />;
}
