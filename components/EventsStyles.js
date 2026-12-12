// Neon "rotating border" look for the Events list and Event detail pages (same family as the Sports page).
const CSS = `
@property --evg{syntax:'<angle>';inherits:false;initial-value:0deg}
.evx{color:#E8EEF8}
.ev-hero{position:relative;isolation:isolate;text-align:center;padding:2.4rem 1rem 2rem;border-radius:24px;margin:.6rem 0 1.4rem;border:1px solid #ffffff22;background:linear-gradient(115deg,transparent 62%,rgba(244,114,182,.22) 62% 66%,transparent 66% 69%,rgba(34,211,238,.14) 69% 71%,transparent 71%),radial-gradient(circle at 20% 0,#2A2A30,#08080A 72%);box-shadow:0 0 30px rgba(255,46,99,.2)}
.ev-hero::before,.ev-frame::before,.ev-facts::before{content:"";position:absolute;inset:-3px;border-radius:27px;padding:3px;z-index:-1;background:conic-gradient(from var(--evg),#ff6a00,#ffd000,#2bff88,#22d3ee,#c77dff,#ff2e63,#ff6a00);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:evSpin 5s linear infinite}
.ev-hero h1{font-size:clamp(2.4rem,9vw,4.8rem);letter-spacing:.05em;margin:0;line-height:1.02;font-style:italic;text-transform:uppercase}
.ev-hero h1 em{background:linear-gradient(90deg,#ff6a00,#ffd000,#2bff88,#22d3ee,#c77dff,#ff2e63,#ff6a00);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:evFlow 6s linear infinite}
.ev-hero p{margin:.5rem 0 0;letter-spacing:.12em;text-transform:uppercase;font-weight:700;font-size:.9rem;color:#9fb3c8}
.ev-stats{display:flex;justify-content:center;gap:1rem;flex-wrap:wrap;margin-top:1.4rem}
.ev-stats>div{--c:#ffd000;min-width:8.2rem;padding:.8rem 1.2rem;border-radius:16px;border:2px solid var(--c);background:#0a0a0f;box-shadow:0 0 14px var(--c);animation:evPulse 2.6s ease-in-out infinite}
.ev-stats>div:nth-child(2){--c:#22d3ee;animation-delay:-.9s}.ev-stats>div:nth-child(3){--c:#ff2e63;animation-delay:-1.7s}
.ev-stats b{display:block;font:400 2.4rem var(--font-head),Impact,sans-serif;color:var(--c);text-shadow:0 0 16px var(--c);line-height:1}
.ev-stats small{color:#cfcfd8;text-transform:uppercase;letter-spacing:.14em;font-weight:700;font-size:.72rem}

.ev-label{display:flex;align-items:center;gap:.7rem;margin:1.2rem 0 .3rem;font:400 1.5rem var(--font-head),Impact,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff}
.ev-label::before{content:"";width:7px;height:1.1em;border-radius:4px;background:linear-gradient(#ff6a00,#ff2e63);box-shadow:0 0 12px #ff6a00}
.ev-label em{font-style:normal;color:#ff6a00;text-shadow:0 0 14px #ff6a00}
.ev-chips{display:flex;flex-wrap:wrap;gap:.9rem .6rem;justify-content:center;padding:.5rem .3rem .8rem}
.ev-chip{--c:#ff6a00;position:relative;display:inline-flex;align-items:center;gap:.4rem;text-decoration:none;color:#fff;font:400 .98rem var(--font-head),Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:.65rem 1.1rem;border-radius:13px;background:linear-gradient(180deg,#1a1a26,#08080d);box-shadow:0 0 10px var(--c);text-shadow:0 0 8px var(--c);animation:evPulse 2.4s ease-in-out infinite;transition:transform .15s}
.ev-chip::before{content:"";position:absolute;inset:-3px;border-radius:16px;padding:3px;background:conic-gradient(from var(--evg),#ff6a00,#ffd000,#ff2e63,#c77dff,#22d3ee,#2bff88,#ff6a00);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:evSpin 4s linear infinite}
.ev-chip:nth-child(7n+2){--c:#ffd000;animation-delay:-.4s}.ev-chip:nth-child(7n+3){--c:#2bff88;animation-delay:-.8s}.ev-chip:nth-child(7n+4){--c:#22d3ee;animation-delay:-1.2s}.ev-chip:nth-child(7n+5){--c:#c77dff;animation-delay:-1.6s}.ev-chip:nth-child(7n+6){--c:#ff2e63;animation-delay:-2s}.ev-chip:nth-child(7n+7){--c:#ff9a3d;animation-delay:-.6s}
.ev-chip:hover{transform:translateY(-3px) scale(1.05)}
.ev-chip.on{background:linear-gradient(180deg,#fffa,var(--c) 55%);color:#0a0a0f;text-shadow:none;transform:translateY(-2px) scale(1.07)}

.ev-year{display:flex;align-items:center;gap:.8rem;margin:1.8rem 0 .4rem;font:400 2.4rem var(--font-head),Impact,sans-serif;letter-spacing:.08em;color:#22d3ee;text-shadow:0 0 18px #22d3ee,3px 3px 0 #4C1D95}
.ev-year::after{content:"";flex:1;height:3px;border-radius:2px;background:linear-gradient(90deg,#22d3ee,#c77dff,#ff2e63,transparent);box-shadow:0 0 12px #c77dff}
.ev-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1.4rem;padding:.6rem .3rem 1rem}
.ev-none{color:#9fb3c8;padding:.4rem .3rem}
.ev-card{--c:#c77dff;--c2:#22d3ee;--c3:#ff2e63;--cg:rgba(199,125,255,.4);position:relative;isolation:isolate;display:flex;flex-direction:column;border-radius:22px;border:1px solid #ffffff1f;background:linear-gradient(165deg,#17171f,#08080b 78%);color:inherit;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.55),0 0 18px var(--cg);animation:evPulse 3s ease-in-out infinite;transition:transform .18s}
.ev-card.k-tournament{--c:#ff2e63;--c2:#ff6a00;--c3:#ffd000;--cg:rgba(255,46,99,.45)}
.ev-card.k-milestone{--c:#ffd000;--c2:#ff6a00;--c3:#c77dff;--cg:rgba(255,208,0,.4)}
.ev-card.k-community{--c:#2bff88;--c2:#22d3ee;--c3:#ffd000;--cg:rgba(43,255,136,.4)}
.ev-card.k-archive{--c:#22d3ee;--c2:#c77dff;--c3:#2bff88;--cg:rgba(34,211,238,.4)}
.ev-card.k-match{--c:#ff6a00;--c2:#ffd000;--c3:#ff2e63;--cg:rgba(255,106,0,.45)}
.ev-card::before{content:"";position:absolute;inset:-3px;border-radius:25px;padding:3px;z-index:-1;background:conic-gradient(from var(--evg),var(--c),var(--c2),var(--c3),var(--c));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:evSpin 4.5s linear infinite}
.ev-card:hover{transform:translateY(-6px)}.ev-card:hover::before{animation-duration:1.5s}
.ev-media{position:relative;aspect-ratio:16/9;border-radius:21px 21px 0 0;overflow:hidden;background:radial-gradient(circle at 30% 20%,color-mix(in srgb,var(--c) 40%,#08080b),#08080b 75%)}
.ev-media img{display:block;width:100%;height:100%;object-fit:cover}
.ev-media::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 55%,#08080bee)}
.ev-big{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:5.5rem;opacity:.5;filter:saturate(1.3) drop-shadow(0 0 20px var(--c))}
.ev-kind{position:absolute;z-index:1;left:.7rem;top:.7rem;padding:.3rem .8rem;border-radius:999px;font-size:.72rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#0a0a0f;background:var(--c);box-shadow:0 0 14px var(--c)}
.ev-soon{position:absolute;z-index:1;right:.7rem;top:.7rem;padding:.3rem .8rem;border-radius:999px;font-size:.72rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#fff;background:#ff2e63;box-shadow:0 0 16px #ff2e63;animation:evBlink 1.1s ease-in-out infinite}
.ev-body{display:flex;flex-direction:column;flex:1;padding:1rem 1.1rem 1.2rem}
.ev-card h3{margin:0;font:400 1.7rem/1.1 var(--font-head),Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#fff;text-shadow:0 0 18px var(--c)}
.ev-date{align-self:flex-start;margin:.6rem 0 .2rem;padding:.25rem .8rem;border-radius:10px;font-weight:800;font-size:.85rem;color:var(--c);border:1.5px solid var(--c);background:rgba(8,8,11,.7);text-shadow:0 0 10px var(--c)}
.ev-meta{margin:.2rem 0;color:#9fb3c8;font-size:.9rem}
.ev-desc{margin:.5rem 0 0;color:#cfd8e6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ev-go{align-self:flex-start;margin-top:auto;padding:.6rem 1.15rem;border-radius:12px;background:linear-gradient(180deg,#fff9,var(--c) 45%);color:#0a0a0f;font-weight:900;letter-spacing:.06em;text-transform:uppercase;font-size:.82rem;border-bottom:4px solid #0006;box-shadow:0 0 16px var(--cg)}
.ev-desc+.ev-go,.ev-meta+.ev-go{margin-top:.9rem}
.ev-card:hover .ev-go{filter:brightness(1.15)}

/* detail page */
.ev-top{display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin:.4rem 0 1rem}
.ev-pill{display:inline-block;padding:.5rem 1rem;border-radius:999px;font-weight:800;text-decoration:none;color:#22d3ee;border:2px solid #22d3ee;background:rgba(34,211,238,.1);box-shadow:0 0 14px rgba(34,211,238,.4)}
.ev-pill.edit{color:#ff2e63;border-color:#ff2e63;background:rgba(255,46,99,.1);box-shadow:0 0 14px rgba(255,46,99,.4)}
.ev-frame{position:relative;isolation:isolate;border-radius:24px;margin:.4rem 0 1.2rem;background:#08080b}
.ev-frame img{display:block;width:100%;max-height:380px;object-fit:cover;border-radius:24px}
.ev-title{margin:.3rem 0 .6rem;font:400 clamp(2.2rem,8vw,3.6rem)/1.02 var(--font-head),Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase;background:linear-gradient(90deg,#ff6a00,#ffd000,#2bff88,#22d3ee,#c77dff,#ff2e63,#ff6a00);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:evFlow 7s linear infinite}
.ev-kindtag{--c:#c77dff;display:inline-block;padding:.35rem 1rem;border-radius:999px;font-size:.78rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#0a0a0f;background:var(--c);box-shadow:0 0 16px var(--c)}
.k-tournament .ev-kindtag{--c:#ff2e63}.k-milestone .ev-kindtag{--c:#ffd000}.k-community .ev-kindtag{--c:#2bff88}.k-archive .ev-kindtag{--c:#22d3ee}.k-match .ev-kindtag{--c:#ff6a00}
.ev-chips2{display:flex;gap:.6rem;flex-wrap:wrap;margin:.2rem 0 1.1rem}
.ev-chips2 span{padding:.45rem 1rem;border-radius:12px;font-weight:800;border:2px solid var(--c,#22d3ee);color:var(--c,#22d3ee);background:#0a0a0f;box-shadow:0 0 12px var(--c,#22d3ee);animation:evPulse 2.6s ease-in-out infinite}
.ev-chips2 span:nth-child(2){--c:#ff2e63;animation-delay:-1s}
.ev-lead{font-size:1.12rem;line-height:1.55;color:#e8eef8}
.ev-facts{position:relative;isolation:isolate;margin:1.4rem 0;padding:1.1rem 1.2rem;border-radius:22px;background:linear-gradient(165deg,#17171f,#08080b 78%);box-shadow:0 0 22px rgba(199,125,255,.3)}
.ev-facts::before{border-radius:25px}
.ev-facts h3{margin:0 0 .6rem;font:400 1.5rem var(--font-head),Impact,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ffd000;text-shadow:0 0 14px #ffd000}
.ev-facts table{width:100%;border-collapse:collapse}
.ev-facts td{padding:.5rem .6rem .5rem 0;vertical-align:top;border-top:1px solid #ffffff14}
.ev-facts td:first-child{white-space:nowrap;color:#9fb3c8;font-weight:700;text-transform:uppercase;font-size:.8rem;letter-spacing:.06em}
.ev-facts td:last-child b{color:#22d3ee;text-shadow:0 0 10px rgba(34,211,238,.6);font-size:1.05rem}
.ev-text p{line-height:1.65;color:#d7e0ee}
.ev-btn{display:inline-block;margin:.4rem 0;padding:.85rem 1.4rem;border-radius:14px;text-decoration:none;font-weight:900;letter-spacing:.05em;color:#fff;background:linear-gradient(90deg,#ff2e63,#ff6a00,#c77dff);box-shadow:0 0 22px rgba(255,46,99,.55),0 5px 0 #4C1D95;animation:evPulse 2s ease-in-out infinite}
.ev-note{color:#9fb3c8;font-size:.85rem;border-left:3px solid #c77dff;padding-left:.8rem;margin:1rem 0}
.ev-pn{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin-top:2rem}
.ev-pn a{display:block;padding:.9rem 1rem;border-radius:16px;text-decoration:none;color:#fff;font-weight:800;border:2px solid #22d3ee;background:linear-gradient(165deg,#17171f,#08080b);box-shadow:0 0 14px rgba(34,211,238,.35);transition:transform .15s}
.ev-pn a:last-child{text-align:right;border-color:#ff2e63;box-shadow:0 0 14px rgba(255,46,99,.35)}
.ev-pn a:hover{transform:translateY(-3px)}
.ev-pn small{display:block;color:#9fb3c8;text-transform:uppercase;letter-spacing:.1em;font-size:.7rem}

@keyframes evSpin{to{--evg:360deg}}
@keyframes evFlow{to{background-position:300% 0}}
@keyframes evBlink{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes evPulse{0%,100%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 10px var(--cg,var(--c))}50%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 30px var(--cg,var(--c)),0 0 46px var(--cg,var(--c))}}
@media (max-width:640px){.ev-grid{grid-template-columns:1fr}.ev-stats>div{min-width:6.4rem;padding:.7rem .8rem}.ev-pn{grid-template-columns:1fr}.ev-pn a:last-child{text-align:left}}
@media (prefers-reduced-motion:reduce){.evx *,.evx *::before{animation:none!important}}
`;

export default function EventsStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
