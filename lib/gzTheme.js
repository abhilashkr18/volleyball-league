// Ground Zero auction + registration theme (neon arena). Pure strings, use inside <style dangerouslySetInnerHTML>.
const BASE = `
@property --ang{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes axspin{to{--ang:360deg}}
@keyframes axpulse{0%,100%{box-shadow:0 6px 0 var(--bd),0 0 18px color-mix(in srgb,var(--a) 55%,transparent)}50%{box-shadow:0 6px 0 var(--bd),0 0 38px var(--a)}}
@keyframes axshine{0%{transform:translateX(-120%) skewX(-20deg)}60%,100%{transform:translateX(220%) skewX(-20deg)}}
@keyframes axfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes axmarq{to{transform:translateX(-50%)}}
.ax-bg,.rg-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;background:
 radial-gradient(circle at 12% 8%,rgba(255,45,149,.30),transparent 38%),
 radial-gradient(circle at 92% 22%,rgba(124,58,237,.38),transparent 40%),
 radial-gradient(circle at 50% 110%,rgba(34,211,238,.22),transparent 45%),
 repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 2px,transparent 2px 22px),#06030d}
.ax,.rg{--a:#FF2D95;--b:#FFD60A;--bd:#6b0a3c;color:#f4f1ff}
`;

export const AX_CSS = BASE + `
.ax{max-width:860px;margin:0 auto;padding:1rem 1rem 4rem}
.ax a{color:var(--b)}
.ax-top{display:flex;gap:.5rem;flex-wrap:wrap;margin:.3rem 0 1rem}
.ax-top a{font-weight:800;font-size:.82rem;text-decoration:none;color:#fff;padding:.4rem .8rem;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15)}
.ax-kick{margin:0;font-weight:800;letter-spacing:.28em;font-size:.72rem;color:var(--b)}
.ax-h1{font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(2.6rem,12vw,4.6rem);line-height:.95;margin:.2rem 0 .4rem;background:linear-gradient(180deg,#fff 10%,var(--b) 55%,var(--a));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #000) drop-shadow(0 0 22px color-mix(in srgb,var(--a) 55%,transparent))}
.ax-sub{opacity:.75;margin:0 0 1rem}
.ax-card{position:relative;margin:1rem 0;padding:1.1rem;border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.085),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 20px 40px -22px #000}
.ax-card:before{content:"";position:absolute;inset:-1px;border-radius:20px;padding:1.5px;pointer-events:none;background:conic-gradient(from var(--ang),var(--a),transparent 28%,var(--b),transparent 68%,var(--a));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:axspin 7s linear infinite}
.ax-card h3{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.5rem;margin:0 0 .4rem;letter-spacing:.03em;color:#fff;text-shadow:0 3px 0 #000,0 0 18px color-mix(in srgb,var(--a) 60%,transparent)}
.ax label{color:#e9e2ff}
.ax input,.ax select,.ax textarea{background:#0b0716;border:1.5px solid #3a2f63;color:#fff;border-radius:12px}
.ax input:focus,.ax select:focus,.ax textarea:focus{outline:0;border-color:var(--a);box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 35%,transparent)}
.ax button,.ax .btn{position:relative;overflow:hidden;font-weight:900;letter-spacing:.04em;color:#12031a;background:linear-gradient(180deg,#fff 0%,var(--b) 40%,var(--a) 100%);border:0;border-radius:14px;padding:.75rem 1.3rem;box-shadow:0 5px 0 var(--bd),0 0 20px color-mix(in srgb,var(--a) 45%,transparent);transition:transform .12s}
.ax button:active{transform:translateY(3px);box-shadow:0 2px 0 var(--bd)}
.ax button:before{content:"";position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);animation:axshine 3.2s ease-in-out infinite}
.ax button.btn-line,.ax .btn.ghost{background:transparent;color:#fff;border:1.5px solid color-mix(in srgb,var(--b) 70%,#fff 0%);box-shadow:none}
.ax button.btn-line:before{display:none}
.ax button:disabled{filter:grayscale(.8);opacity:.45;animation:none}
.ax .muted{color:#b9aee0}
.ax .warn,.ax .err{margin:.8rem 0 1.1rem;padding:.7rem .9rem}
.ax .warn{background:rgba(34,229,139,.12);border:1px solid #22E58B;color:#c9ffe5;border-radius:12px}
.ax .err{background:rgba(255,45,85,.14);border:1px solid #FF2D55;color:#ffd0d8;border-radius:12px}
.ax .code{color:var(--b)}
/* hub tiles */
.ax-grid{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin:1rem 0}
.ax-tile{position:relative;display:block;text-decoration:none!important;color:#fff!important;padding:1.1rem 1.1rem 1.2rem;border-radius:22px;overflow:hidden;background:linear-gradient(155deg,color-mix(in srgb,var(--a) 28%,#0c0818),#0a0613 70%);border:1px solid color-mix(in srgb,var(--a) 60%,transparent);box-shadow:0 18px 36px -18px #000,0 0 30px -10px var(--a);transition:transform .2s,box-shadow .2s}
.ax-tile:hover{transform:translateY(-5px) rotate(-.4deg);box-shadow:0 26px 40px -18px #000,0 0 44px -6px var(--a)}
.ax-tile .n{position:absolute;right:.6rem;top:-.3rem;font-family:var(--font-head),Impact,sans-serif;font-size:5.2rem;line-height:1;color:transparent;-webkit-text-stroke:2px color-mix(in srgb,var(--a) 70%,transparent);opacity:.8}
.ax-tile .i{font-size:2.2rem;animation:axfloat 3s ease-in-out infinite;display:inline-block}
.ax-tile h4{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.7rem;margin:.3rem 0 .2rem;text-transform:uppercase;text-shadow:0 3px 0 #000}
.ax-tile p{margin:0;opacity:.82;font-size:.92rem}
.ax-tile .go{display:inline-block;margin-top:.7rem;font-weight:900;font-size:.8rem;letter-spacing:.14em;color:var(--b)}
.ax-start{border-color:#FF2D55;--a:#FF2D55;--b:#FFD60A;--bd:#6e0018}
.ax-start .big{font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;margin:0 0 .3rem}
.ax-nav{display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem}
.ax-steps{display:flex;gap:.4rem;overflow-x:auto;margin:.2rem 0 .8rem;scrollbar-width:none}
.ax-steps a{flex:none;text-decoration:none;font-weight:900;font-size:.78rem;letter-spacing:.08em;padding:.45rem .8rem;border-radius:999px;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}
.ax-steps a.on{background:linear-gradient(180deg,var(--b),var(--a));color:#12031a;border-color:transparent}
`;

export const REG_CSS = BASE + `
.rg{max-width:760px;margin:0 auto;padding:0 1rem 4rem;--a:#FF2D95;--b:#22D3EE;--bd:#5a0a35}
.rg a{color:var(--b)}
.rg-marq{margin:0 -1rem;overflow:hidden;background:linear-gradient(90deg,#FF2D95,#7C3AED,#22D3EE);box-shadow:0 8px 24px -8px #000;border-top:2px solid #fff3;border-bottom:2px solid #0006}
.rg-marq div{display:flex;width:max-content;animation:axmarq 22s linear infinite;font-family:var(--font-head),Impact,sans-serif;letter-spacing:.12em;font-size:1.05rem;color:#fff;text-shadow:0 2px 0 #0008;padding:.45rem 0;white-space:nowrap}
.rg-marq span{padding:0 1.2rem}
.rg-hero{text-align:center;padding:1.8rem 0 .6rem}
.rg-kick{margin:0;font-weight:800;letter-spacing:.3em;font-size:.72rem;color:var(--b)}
.rg-title{font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(2.8rem,14vw,5.4rem);line-height:.92;margin:.3rem 0;background:linear-gradient(180deg,#fff 10%,#ffd6f0 40%,var(--a) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #000) drop-shadow(0 0 26px rgba(255,45,149,.55))}
.rg-chips{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin:1rem 0}
.rg-chip{font-weight:900;font-size:.8rem;letter-spacing:.06em;padding:.5rem .9rem;border-radius:999px;background:#0b0716;border:1.5px solid var(--b);color:#fff;box-shadow:0 0 16px -4px var(--b)}
.rg-chip.hot{border-color:#FF2D55;background:linear-gradient(180deg,#ff4468,#b3001f);box-shadow:0 0 20px rgba(255,45,85,.6);animation:axpulse 1.8s ease-in-out infinite;--bd:#4d000f}
.rg-chip.ok{border-color:#22E58B;color:#22E58B}
.rg-note{text-align:center;opacity:.85}
.rg-card{position:relative;margin:1.2rem 0;padding:1.1rem;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.rg-card:before{content:"";position:absolute;inset:-1px;border-radius:22px;padding:1.5px;pointer-events:none;background:conic-gradient(from var(--ang),#FF2D95,transparent 25%,#22D3EE,transparent 60%,#FFD60A,transparent 85%,#FF2D95);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:axspin 7s linear infinite}
.rg-ticket{text-align:center;border:2px dashed #22E58B;border-radius:22px;padding:1.4rem 1rem;background:linear-gradient(160deg,rgba(34,229,139,.16),rgba(255,255,255,.02));margin:1.2rem 0;box-shadow:0 0 40px -10px #22E58B}
.rg-ticket .big{font-family:var(--font-head),Impact,sans-serif;font-size:2.4rem;margin:0;color:#22E58B;text-shadow:0 3px 0 #000}
.rg-ticket .no{font-family:var(--font-head),Impact,sans-serif;font-size:3.4rem;color:#fff;text-shadow:0 4px 0 #000,0 0 24px #22E58B}
.rg h2.rg-h{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.8rem;text-transform:uppercase;margin:1.8rem 0 .3rem;text-shadow:0 3px 0 #000}
.rg-grid{display:grid;gap:.6rem;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.rg-pl{display:flex;align-items:center;gap:.7rem;padding:.6rem .7rem;border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.1)}
.rg-pl i{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;color:#12031a;background:linear-gradient(135deg,#FFD60A,#FF2D95)}
.rg-pl b{display:block;line-height:1.1}.rg-pl small{opacity:.7}
.rg-tag{display:inline-block;font-size:.62rem;font-weight:900;letter-spacing:.08em;padding:.1rem .45rem;border-radius:99px;background:#22D3EE;color:#04202e;margin-left:.35rem;vertical-align:middle}
.rg-go{position:relative;overflow:hidden;font:inherit;font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;letter-spacing:.1em;width:100%;padding:1rem;margin-top:1.4rem;border:0;border-radius:18px;color:#fff;text-shadow:0 3px 0 #0008;background:linear-gradient(180deg,#ff5fb0,#FF2D95 45%,#b0005f);--bd:#5a0033;box-shadow:0 7px 0 var(--bd),0 0 30px rgba(255,45,149,.6);animation:axpulse 1.8s ease-in-out infinite;cursor:pointer}
.rg-go:active{transform:translateY(4px);box-shadow:0 3px 0 var(--bd)}
.rg-go:before{content:"";position:absolute;top:0;bottom:0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);animation:axshine 2.8s ease-in-out infinite}
.rg .muted{color:#b9aee0}
.rg-info{display:grid;gap:.45rem;margin:1rem 0;padding:.9rem;border-radius:16px;background:#120c24;border:2px solid #3b2d66;text-align:center;font-weight:800;font-size:1.05rem;color:#fff}
.rg-info small{font-weight:600;font-size:.8rem;color:#b9aee0}
.rg-tabs{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1.2rem 0}
.rg a.rg-tab{display:flex;align-items:center;justify-content:center;gap:.55rem;min-height:76px;padding:.6rem;border-radius:18px;border:3px solid var(--c);color:#fff;background:#0b0716;text-decoration:none;font-family:var(--font-head),Impact,sans-serif;font-size:clamp(1.15rem,5.2vw,1.6rem);letter-spacing:.04em;animation:rgneon 1.8s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
.rg a.rg-tab i{flex:none;width:16px;height:16px;border-radius:50%;border:3px solid #fff}
.rg a.rg-tab.on{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 45%,#0b0716),#0b0716)}
.rg a.rg-tab.on i,.rg a.rg-tab:active i{background:#22E58B;border-color:#22E58B;box-shadow:0 0 12px #22E58B}
@keyframes rgneon{0%,100%{box-shadow:0 0 6px var(--c),inset 0 0 4px var(--c)}50%{box-shadow:0 0 22px var(--c),inset 0 0 12px var(--c)}}
@media (prefers-reduced-motion:reduce){.rg a.rg-tab{animation:none;box-shadow:0 0 12px var(--c)}}
`;

export const FORM_CSS = `
.rf{--s1:#FF2D95;--s2:#22D3EE;--s3:#FFD60A;--s4:#7C3AED;--s5:#22E58B;--s6:#FF6A00}
.rf label{color:#e9e2ff;font-weight:700}
.rf label small,.rf-q small,.rf-h small{font-weight:600;opacity:.6;font-size:.72em}
.rf input:not([type=radio]):not([type=checkbox]),.rf textarea{width:100%;font:inherit;padding:.75rem;border:1.5px solid #3a2f63;border-radius:12px;background:#0b0716;color:#fff}
.rf input:focus,.rf textarea:focus{outline:0;border-color:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 35%,transparent)}
.rf-sec{--c:var(--s1);position:relative;margin:1.2rem 0;padding:1rem 1rem 1.1rem;border-radius:20px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 14%,#0c0818),#090512 70%);border:1px solid color-mix(in srgb,var(--c) 55%,transparent);box-shadow:0 0 30px -14px var(--c)}
.rf-sec.s1{--c:var(--s1)}.rf-sec.s2{--c:var(--s2)}.rf-sec.s3{--c:var(--s3)}.rf-sec.s4{--c:var(--s4)}.rf-sec.s5{--c:var(--s5)}.rf-sec.s6{--c:var(--s6)}
.rf-h{display:flex;align-items:center;gap:.6rem;margin:0 0 .4rem;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.5rem;text-transform:uppercase;color:#fff;text-shadow:0 3px 0 #000}
.rf-h b{display:grid;place-items:center;width:2.1rem;height:2.1rem;border-radius:10px;font-weight:400;font-size:1.2rem;color:#12031a;background:var(--c);box-shadow:0 3px 0 #000,0 0 16px var(--c);text-shadow:none}
.rf-q{margin:1rem 0 .3rem;font-weight:800}
.rf-opts{display:grid;gap:.45rem;margin-top:.3rem}
.rf-row{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
.rf-opt{display:flex;align-items:center;gap:.7rem;margin:0;padding:.7rem .85rem;border:1.5px solid #3a2f63;border-radius:14px;background:#0b0716;cursor:pointer;font-weight:700;transition:.15s}
.rf-opt:hover{border-color:var(--c)}
.rf-opt input{position:absolute;opacity:0;width:1px;height:1px}
.rf-opt i{flex:none;width:24px;height:24px;border-radius:7px;border:2px solid #7a6bb0;background:#000;display:grid;place-items:center}
.rf-opt i:after{content:"✓";font-style:normal;font-weight:900;color:#12031a;transform:scale(0);transition:transform .15s}
.rf-opt input:checked+i{background:var(--c);border-color:var(--c);box-shadow:0 0 14px var(--c)}
.rf-opt input:checked+i:after{transform:scale(1)}
.rf-opt:has(input:checked){border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,#0b0716);box-shadow:0 0 18px -6px var(--c)}
.rf-opt input:focus-visible+i{outline:3px solid #fff;outline-offset:2px}
.rf-decl{align-items:flex-start;margin-top:.5rem}
.rf .row{display:grid;gap:.75rem;grid-template-columns:1fr 1fr}
`;

export const AUCTION_ERRORS = {
  1: 'Check the numbers: pool, squad size and base price must be valid.',
  2: 'Max bid cannot be lower than the default base price.',
  3: 'Could not save. Please try again.',
  4: 'This is locked at the current auction stage.',
  5: 'Every team needs a purse above zero.',
  6: 'Add at least one team first.',
  7: 'Search and choose a player first.',
  8: 'Base price must be a valid number and not above the max bid.',
  9: 'No active player found with that ID.',
  10: 'This player has not selected this sport in their profile.',
  11: 'This player is already in the auction.',
  12: 'Enter the player name.',
  13: 'Only players who are still waiting can be changed or removed.',
  14: 'Add at least 2 teams to the auction before starting.',
  15: 'Add at least one player before starting.',
  16: 'No approved registrations are waiting to be imported.',
  17: 'Kam se kam 1 owner chahiye (GZM ID ya guest ka naam).',
  18: 'Owner ki ID nahi mili. ID check karo.',
  19: 'Ye owner pehle se kisi aur team me hai, ya do baar likha hai.',
  20: 'Maximum 5 teams hi ban sakti hain.',
  99: 'Only admins can do this.',
};
