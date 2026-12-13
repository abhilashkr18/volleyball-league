const CSS = `
.hm{--lime:#22D3EE;--mint:#4ADE80;--cyan:#A855F7;--gold:#F472B6;--org:#FB923C;--pink:#C084FC;overflow-x:clip}
/* ---------- 3D + glass basics ---------- */
.tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .35s cubic-bezier(.2,.8,.2,1);transform-style:preserve-3d;will-change:transform;position:relative}
.tilt.tilting{transition:transform .08s linear}
.tilt::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(224,242,254,.28),transparent 55%);opacity:0;transition:opacity .3s;mix-blend-mode:overlay;z-index:5}
.tilt.tilting::after{opacity:1}
.glass{background:linear-gradient(145deg,rgba(224,242,254,.16),rgba(224,242,254,.04) 45%,rgba(224,242,254,.1));backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);border:1px solid rgba(224,242,254,.28);border-top-color:rgba(224,242,254,.55);border-left-color:rgba(224,242,254,.4);box-shadow:0 24px 50px -12px rgba(0,0,0,.7),0 2px 0 rgba(224,242,254,.25) inset,0 -18px 30px -14px rgba(0,0,0,.5) inset}
.hm-live{display:flex;gap:.7rem;align-items:center;justify-content:center;flex-wrap:wrap;background:linear-gradient(90deg,#c62828,#ff5c3a);color:#E0F2FE;font-weight:800;padding:.55rem 1rem;text-decoration:none;text-align:center}
.hm-live i{width:.6rem;height:.6rem;border-radius:50%;background:#E0F2FE;animation:hmp 1.1s infinite}
@keyframes hmp{50%{opacity:.2}}
/* ---------- hero ---------- */
.hm-hero{position:relative;min-height:680px;display:flex;align-items:flex-end;overflow:hidden;background:#050B16;isolation:isolate;perspective:1200px}
.hm-bg{position:absolute;inset:-6%;z-index:-3;background:url(/about/p01_i02.jpg) center/cover;transform:translate3d(calc(var(--mx,0)*-18px),calc(var(--my,0)*-12px),0) scale(1.06);transition:transform .3s ease-out}
.hm-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(5,11,22,.25) 0%,rgba(5,11,22,.6) 55%,#050B16 100%),linear-gradient(100deg,rgba(34,211,238,.3),rgba(168,85,247,.14) 55%,transparent)}
.hm-aur{position:absolute;inset:-20%;z-index:-2;background:radial-gradient(40% 30% at 20% 30%,rgba(34,211,238,.35),transparent 70%),radial-gradient(35% 28% at 80% 20%,rgba(168,85,247,.3),transparent 70%),radial-gradient(40% 30% at 70% 85%,rgba(251,146,60,.28),transparent 70%);animation:hmaur 14s ease-in-out infinite alternate;mix-blend-mode:screen}
@keyframes hmaur{to{transform:translate3d(4%,-3%,0) scale(1.1)}}
.hm-grid3d{position:absolute;left:-30%;right:-30%;bottom:-8%;height:55%;z-index:-1;background:linear-gradient(transparent,rgba(34,211,238,.18)),repeating-linear-gradient(90deg,rgba(224,242,254,.12) 0 1px,transparent 1px 64px),repeating-linear-gradient(0deg,rgba(224,242,254,.12) 0 1px,transparent 1px 64px);transform:perspective(500px) rotateX(62deg);transform-origin:bottom;-webkit-mask-image:linear-gradient(transparent,#000 70%);mask-image:linear-gradient(transparent,#000 70%);opacity:.6}
.hm-hero .in{width:100%;max-width:1080px;margin:0 auto;padding:6rem 1rem 3.4rem;transform:translate3d(calc(var(--mx,0)*10px),calc(var(--my,0)*8px),0);transition:transform .3s ease-out;position:relative}
.hm-kick{display:inline-flex;gap:.5rem;align-items:center;border:1px solid rgba(224,242,254,.3);border-radius:999px;padding:.3rem .95rem;font-size:.72rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--lime);background:rgba(0,0,0,.4);backdrop-filter:blur(6px)}
.hm-hero h1{font-size:clamp(3.2rem,16vw,9rem);line-height:.88;margin:.8rem 0 .7rem;font-style:italic;color:#E0F2FE;transform:translateZ(60px);text-shadow:1px 1px 0 #cfe9ff,2px 2px 0 #9fc3e6,3px 3px 0 #6f93b8,4px 4px 0 #46688c,5px 5px 0 #2b4766,6px 6px 0 #1b2f47,7px 12px 18px rgba(0,0,0,.65),0 20px 60px rgba(0,0,0,.6)}
.hm-hero h1 span{display:block;background:linear-gradient(90deg,#22D3EE,#A855F7 45%,#F472B6 75%,#22D3EE);-webkit-background-clip:text;background-clip:text;color:transparent;background-size:200% 100%;animation:hmshift 8s linear infinite;text-shadow:none;filter:drop-shadow(1px 1px 0 #155E75) drop-shadow(2px 2px 0 #155E75) drop-shadow(3px 3px 0 #083344) drop-shadow(4px 4px 0 #083344) drop-shadow(5px 9px 14px rgba(0,0,0,.7))}
@keyframes hmshift{to{background-position:200% 0}}
.hm-hero p.tg{max-width:34rem;font-size:1.12rem;color:#EAF2FA;margin:.2rem 0 1.5rem;text-shadow:0 2px 14px rgba(0,0,0,.8)}
.hm-cta{display:flex;gap:.7rem;flex-wrap:wrap}
.hm-btn{border-radius:999px;padding:.85rem 1.6rem;font-weight:800;text-decoration:none;display:inline-block;transition:transform .2s,box-shadow .2s;letter-spacing:.02em}
.hm-btn:hover{transform:translateY(-3px)}
.hm-btn.p{background:linear-gradient(180deg,#67E8F9,#22D3EE 50%,#4ADE80);color:#04121C;box-shadow:0 5px 0 #0E7490,0 12px 30px rgba(34,211,238,.45)}
.hm-btn.p:active{transform:translateY(2px);box-shadow:0 2px 0 #0E7490}
.hm-btn.g{border:1px solid rgba(224,242,254,.45);color:#E0F2FE;background:linear-gradient(180deg,rgba(224,242,254,.18),rgba(224,242,254,.05));backdrop-filter:blur(8px);box-shadow:0 5px 0 rgba(0,0,0,.35)}
.hm-orbit{display:none}
@media(min-width:900px){
 .hm-orbit{display:block;position:absolute;right:4%;top:14%;width:300px;height:380px;transform-style:preserve-3d;pointer-events:none}
 .hm-orbit .ch{position:absolute;padding:.8rem 1.2rem;border-radius:18px;font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;letter-spacing:.04em;color:#E0F2FE;animation:hmfloat 6s ease-in-out infinite;transform:translate3d(calc(var(--mx,0)*var(--k)*1px),calc(var(--my,0)*var(--k)*.8px),var(--z))}
 .hm-orbit .ch small{display:block;font-family:var(--font-body),sans-serif;font-size:.72rem;letter-spacing:.12em;color:var(--lime);text-transform:uppercase}
 .hm-orbit .c1{top:0;left:30px;--k:-30;--z:80px}
 .hm-orbit .c2{top:140px;right:0;--k:-48;--z:130px;animation-delay:-2s}
 .hm-orbit .c3{top:270px;left:0;--k:-22;--z:50px;animation-delay:-4s}
}
@keyframes hmfloat{50%{margin-top:-14px}}
/* ---------- marquee ---------- */
.hm-mq{overflow:hidden;white-space:nowrap;background:linear-gradient(90deg,#22D3EE,#A855F7,#F472B6,#FB923C);color:#04121C;font-family:var(--font-head),Impact,sans-serif;text-transform:uppercase;font-size:1.35rem;padding:.45rem 0;transform:skewY(-1.2deg);margin:1.6rem -2% 2rem;box-shadow:0 10px 30px rgba(0,0,0,.5),0 4px 0 rgba(0,0,0,.35)}
.hm-mq div{display:inline-block;animation:hmq 30s linear infinite}
.hm-mq span{margin:0 1.2rem}
@keyframes hmq{to{transform:translateX(-50%)}}
.hm-wrap{max-width:1080px;margin:0 auto;padding:0 1rem}
/* ---------- section heading ---------- */
.hm-h{text-align:center;margin:3.8rem 0 1.4rem}
.hm-h .k{display:inline-block;font-size:.7rem;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#04121C;background:linear-gradient(90deg,var(--lime),var(--cyan));padding:.28rem .9rem;border-radius:999px;margin-bottom:.6rem;box-shadow:0 4px 0 rgba(0,0,0,.4)}
.hm-h h2{font-size:clamp(2.2rem,9vw,3.8rem);font-style:italic;margin:0;color:#E0F2FE;text-shadow:1px 1px 0 #9fc3e6,2px 2px 0 #46688c,3px 3px 0 #1b2f47,4px 8px 14px rgba(0,0,0,.6)}
.hm-h h2 em{font-style:italic;background:linear-gradient(90deg,var(--lime),var(--cyan));-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(2px 2px 0 #083344) drop-shadow(3px 6px 8px rgba(0,0,0,.6))}
.hm-h p{color:var(--muted);margin:.5rem 0 0}
/* ---------- stats ---------- */
.hm-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.8rem;perspective:1000px}
.hm-stat{border-radius:18px;padding:1rem;border-top:4px solid var(--c)!important}
.hm-stat b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(1.9rem,7vw,2.8rem);line-height:1;color:var(--c);transform:translateZ(30px);text-shadow:0 4px 0 rgba(0,0,0,.5)}
.hm-stat span{color:#dfe7ee;font-size:.74rem;text-transform:uppercase;letter-spacing:.08em;font-weight:700;transform:translateZ(18px);display:block}
.hm-evbar{display:grid;grid-template-columns:auto 1fr auto auto;gap:1rem;align-items:center;border-radius:20px;padding:.95rem 1.2rem;margin-top:1rem;border-color:rgba(244,114,182,.55)!important}
.hm-evbar .lab{font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;line-height:1;text-transform:uppercase}.hm-evbar .lab b{display:block;color:var(--gold);font-weight:400}
.hm-evbar .nm{border-left:1px solid rgba(224,242,254,.2);padding-left:1rem}.hm-evbar .nm b{display:block}
@media(max-width:800px){.hm-evbar{grid-template-columns:1fr;text-align:center}.hm-evbar .nm{border:0;padding:0}.hm-evbar .cd{justify-content:center}}
/* ---------- sports ---------- */
.hm-sp{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:.9rem;perspective:1000px}
.hm-sc{position:relative;aspect-ratio:3/4;border-radius:22px;overflow:hidden;text-decoration:none;color:#E0F2FE;background:#0c1118 var(--img) center/cover;display:flex;align-items:flex-end;border:1px solid rgba(224,242,254,.3);box-shadow:0 26px 40px -16px rgba(0,0,0,.85),0 0 0 4px rgba(224,242,254,.05),0 0 30px color-mix(in srgb,var(--c) 28%,transparent)}
.hm-sc::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 20%,rgba(5,8,12,.94)),linear-gradient(160deg,var(--c),transparent 65%);opacity:.92}
.hm-sc .tx{position:relative;padding:.9rem;width:100%;transform:translateZ(40px)}
.hm-sc .ic{font-size:2.4rem;line-height:1;filter:drop-shadow(0 6px 6px rgba(0,0,0,.6))}
.hm-sc b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:1.65rem;line-height:1.05;text-shadow:0 3px 0 rgba(0,0,0,.5)}
.hm-sc small{display:block;color:#E6EEF6}
.hm-sc .go{color:var(--c);font-weight:800;font-size:.8rem;margin-top:.2rem;display:block;filter:brightness(1.4)}
/* ---------- glass photo frame ---------- */
.hm-fr{border-radius:26px;padding:10px;display:block;text-decoration:none;color:#E0F2FE}
.hm-fr .ph{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:4/5;background:#0c1118;box-shadow:0 0 0 1px rgba(224,242,254,.18),0 18px 26px -10px rgba(0,0,0,.8);transform:translateZ(24px)}
.hm-fr .ph img{width:100%;height:100%;object-fit:cover;display:block}
.hm-fr .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(4,8,12,.85))}
.hm-fr .cap{padding:.8rem .5rem .5rem;transform:translateZ(34px)}
.hm-fr .cap b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.4rem;letter-spacing:.02em;text-transform:uppercase;line-height:1.1;text-shadow:0 3px 0 rgba(0,0,0,.5)}
.hm-fr .cap p{margin:.25rem 0 0;font-size:.9rem;line-height:1.45;color:#e2eaf2}
.hm-fr.wide .ph{aspect-ratio:4/3}
/* ---------- coverflow ---------- */
.cf{display:flex;gap:1.1rem;overflow-x:auto;scroll-snap-type:x mandatory;padding:2.2rem calc(50% - min(135px,38vw)) 2.8rem;perspective:1100px;scrollbar-width:none;-webkit-overflow-scrolling:touch;margin:0 -1rem}
.cf::-webkit-scrollbar{display:none}
.cf-i{flex:none;width:min(270px,76vw);scroll-snap-align:center;transform-style:preserve-3d;transform:translateZ(calc(var(--a,0)*-90px)) rotateY(calc(var(--d,0)*-34deg)) scale(calc(1 - var(--a,0)*.08));opacity:calc(1 - var(--a,0)*.22);transition:opacity .2s}
.cf-i>*{width:100%}
.hm-pc{border-radius:24px;padding:10px;display:block;text-decoration:none;color:#E0F2FE;overflow:visible}
.hm-pc .im{position:relative;aspect-ratio:1;border-radius:16px;overflow:hidden;background:linear-gradient(135deg,#0c1118,#12343a);display:grid;place-items:center;font-size:4rem;font-weight:800;transform:translateZ(26px);box-shadow:0 0 0 1px rgba(224,242,254,.2),0 16px 24px -10px rgba(0,0,0,.8)}
.hm-pc .im img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.hm-pc .rk{position:absolute;top:8px;left:8px;z-index:2;font-family:var(--font-head),Impact,sans-serif;font-size:1.05rem;padding:.12rem .6rem;border-radius:999px;background:rgba(0,0,0,.6);color:var(--gold);border:1px solid rgba(244,114,182,.7)}
.hm-pc .bd{padding:.75rem .4rem .4rem;transform:translateZ(36px)}
.hm-pc b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.35rem;letter-spacing:.02em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 3px 0 rgba(0,0,0,.5)}
.hm-pc span{color:var(--lime);font-family:var(--font-head),Impact,sans-serif;font-size:.95rem;letter-spacing:.06em}
.hm-pc .og{float:right;font-size:.68rem;font-weight:800;letter-spacing:.14em;color:#04121C;background:linear-gradient(90deg,#F472B6,#FB923C);padding:.15rem .5rem;border-radius:6px;margin-top:.2rem}
/* ---------- story + kpl ---------- */
.hm-split{display:grid;gap:1.6rem;align-items:center}
@media(min-width:800px){.hm-split{grid-template-columns:1fr 1fr}}
.hm-fig{perspective:1000px}
.hm-fig .hm-fr .ph{aspect-ratio:4/3}
.hm-fig .hm-fr .ph::after{display:none}
.hm-tx h2{font-size:clamp(1.9rem,7vw,3rem);font-style:italic;margin:.2rem 0 .6rem;text-shadow:2px 3px 0 rgba(0,0,0,.5)}
.hm-tx h2 em{font-style:italic;color:var(--lime)}
.hm-tx p{color:#DDE5EF;line-height:1.7;font-size:1.04rem}
.hm-years{display:flex;flex-wrap:wrap;gap:.45rem;margin:1rem 0}
.hm-years span{border:1px solid var(--c);border-radius:999px;padding:.3rem .9rem;font-size:.84rem;font-weight:700;color:#E0F2FE;background:rgba(224,242,254,.06);box-shadow:0 3px 0 rgba(0,0,0,.4)}
.hm-kpl{border-radius:28px;padding:1.2rem;border-color:rgba(244,114,182,.6)!important;background:linear-gradient(135deg,rgba(244,114,182,.22),rgba(251,146,60,.1))!important}
.hm-kpl .eb{color:var(--gold);font-weight:800;letter-spacing:.14em;font-size:.72rem;text-transform:uppercase}
.hm-champ{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin:.2rem 0 1rem;padding:.7rem 1rem;border-radius:16px;background:rgba(0,0,0,.35);border:1px solid rgba(244,114,182,.5)}
.hm-champ b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.35rem;letter-spacing:.04em;color:var(--gold)}
.hm-champ small{color:#cdd6df;display:block}
/* ---------- gallery ---------- */
.hm-gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.7rem;perspective:1000px}
.hm-gl .tile{border-radius:16px;padding:5px}
.hm-gl a{display:block;border-radius:12px;overflow:hidden;aspect-ratio:4/3;transform:translateZ(18px)}
.hm-gl img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.hm-gl a:hover img{transform:scale(1.08)}
.hm-join{margin:3.5rem 0 1rem;border-radius:28px;padding:2.2rem 1.2rem;text-align:center;background:linear-gradient(120deg,rgba(34,211,238,.22),rgba(168,85,247,.18),rgba(251,146,60,.22))!important}
.hm-join h2{font-size:clamp(1.9rem,7vw,3rem);font-style:italic;margin:0 0 .4rem;text-shadow:2px 4px 0 rgba(0,0,0,.5)}
.hm-join p{color:#DDE5EF;margin:0 0 1.1rem}
@media(prefers-reduced-motion:reduce){.hm-aur,.hm-mq div,.hm-hero h1 span,.hm-live i,.hm-orbit .ch{animation:none}}

/* ---------- neon extras ---------- */
.hm .hm-btn.p{background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.42) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);color:#FDF2F8;border:2px solid #F0ABFC;box-shadow:0 0 22px rgba(168,85,247,.55),0 4px 0 #4C1D95;animation:hmNeonGlow 2s ease-in-out infinite,hmNeonShine 3s ease-in-out infinite}
.hm .hm-btn.g{border:2px solid #22D3EE;color:#67E8F9;background:rgba(34,211,238,.1);box-shadow:0 0 16px rgba(34,211,238,.35)}
.hm .hm-hero h1{text-shadow:2px 2px 0 #22D3EE,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 24px rgba(2,6,23,.8)}
.hm .hm-kick{border-color:#22D3EE;color:#67E8F9;box-shadow:0 0 16px rgba(34,211,238,.4)}
@keyframes hmNeonGlow{0%,100%{box-shadow:0 0 14px rgba(168,85,247,.45),0 4px 0 #4C1D95}50%{box-shadow:0 0 0 4px rgba(244,114,182,.22),0 0 34px rgba(236,72,153,.95),0 4px 0 #4C1D95}}
@keyframes hmNeonShine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@media (prefers-reduced-motion:reduce){.hm .hm-btn.p{animation:none}}

/* ---------- upcoming events: denim + soft neon ---------- */
.hm-evs{margin-top:1.1rem}
.hm-evs-h{display:flex;align-items:flex-end;justify-content:space-between;gap:.6rem;margin:0 .2rem .7rem}
.hm-evs-h b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(1.7rem,7vw,2.4rem);line-height:1;text-transform:uppercase;color:#E0F2FE;text-shadow:0 3px 0 #000,0 0 18px rgba(34,211,238,.45)}
.hm-evs-h b em{font-style:normal;color:var(--gold)}
.hm-evs-h a{color:var(--lime);font-weight:800;font-size:.85rem;text-decoration:none;white-space:nowrap}
@property --hmd{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes hmdspin{to{--hmd:360deg}}
@keyframes hmdglow{0%,100%{box-shadow:0 14px 28px -14px #000,0 0 10px rgba(34,211,238,.28)}50%{box-shadow:0 14px 28px -14px #000,0 0 22px rgba(244,114,182,.38)}}
.hm-evc{position:relative;display:grid;grid-template-columns:auto 1fr auto auto;gap:1rem;align-items:center;margin:0 0 .8rem;padding:1rem 1.1rem;border-radius:18px;color:#E0F2FE;
 background:linear-gradient(135deg,rgba(37,80,150,.55),rgba(8,18,40,.92) 70%),repeating-linear-gradient(45deg,rgba(160,200,255,.075) 0 1px,transparent 1px 4px),repeating-linear-gradient(-45deg,rgba(0,0,0,.2) 0 1px,transparent 1px 4px),#0b1a36;
 border:2px solid #1e3f7a;animation:hmdglow 5s ease-in-out infinite}
.hm-evc::before{content:"";position:absolute;inset:5px;border-radius:13px;border:1.5px dashed rgba(253,224,71,.55);pointer-events:none}
.hm-evc::after{content:"";position:absolute;inset:-2px;border-radius:19px;padding:2px;pointer-events:none;background:conic-gradient(from var(--hmd),transparent 0 70%,rgba(34,211,238,.9) 82%,rgba(244,114,182,.9) 92%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:hmdspin 6s linear infinite;opacity:.8}
.hm-evc>*{position:relative;z-index:1}
.hm-evc .nx{position:absolute;top:-.55rem;left:1.1rem;z-index:2;font-style:normal;font-size:.62rem;font-weight:900;letter-spacing:.16em;padding:.18rem .6rem;border-radius:99px;color:#04121C;background:linear-gradient(90deg,#F472B6,#FB923C);box-shadow:0 0 12px rgba(244,114,182,.6)}
.hm-evc .dt{min-width:64px;text-align:center;padding:.45rem .5rem;border-radius:12px;background:rgba(2,8,22,.65);border:1px solid rgba(34,211,238,.45)}
.hm-evc .dt b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:2rem;line-height:1;color:#67E8F9;text-shadow:0 0 12px rgba(34,211,238,.6)}
.hm-evc .dt span{font-size:.68rem;font-weight:800;letter-spacing:.14em;color:#F9A8D4}
.hm-evc .nm b{display:block;font-size:1.08rem;line-height:1.25}
.hm-evc .nm .muted{font-size:.84rem}
.hm-evc .hm-btn{padding:.6rem 1.2rem}
@media(max-width:800px){.hm-evc{grid-template-columns:auto 1fr;gap:.8rem}.hm-evc .cd{grid-column:1/-1;justify-content:center}.hm-evc .hm-btn{grid-column:1/-1;text-align:center}}
@media(prefers-reduced-motion:reduce){.hm-evc,.hm-evc::after{animation:none}}

/* ---------- layout fixes: no overlap, straight band, bold sharp buttons ---------- */
@media(min-width:900px) and (max-width:1279px){.hm-orbit{display:none}}
.hm-hero h1{font-size:clamp(3rem,13vw,7rem);line-height:.92}
.hm-hero .in{padding-bottom:3.2rem}
.hm-hero p.tg{position:relative;z-index:2}
.hm-mq{transform:none;margin:1.5rem 0 1.8rem;padding:.55rem 0;font-size:1.3rem;letter-spacing:.05em;border-top:3px solid #04121C;border-bottom:3px solid #04121C;box-shadow:0 0 22px rgba(168,85,247,.35),0 8px 0 rgba(0,0,0,.4)}
.hm .hm-btn{border-radius:3px;font-weight:900;text-transform:uppercase;letter-spacing:.1em;font-size:.88rem;padding:.85rem 1.5rem}
.hm .hm-btn.g{border:3px solid #22D3EE;color:#CFFAFE;background:linear-gradient(180deg,rgba(34,211,238,.2),rgba(34,211,238,.06));box-shadow:5px 5px 0 #0E7490,0 0 16px rgba(34,211,238,.35)}
.hm .hm-btn.g:hover{background:#22D3EE;color:#04121C}
.hm .hm-btn.p{border-radius:3px;border-width:3px;box-shadow:5px 5px 0 #4C1D95,0 0 22px rgba(168,85,247,.55)}
.hm-cta{gap:.9rem}
@media(max-width:600px){.hm .hm-btn{padding:.75rem 1.1rem;font-size:.8rem}}
`;

export default function HomeStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
