// Styles for the public Academy pages (class names start with ac-)
export default function AcademyStyles() {
  return (
    <style>{`
body:has(.ac){background:radial-gradient(circle at 0 0,rgba(74,222,128,.16),transparent 42%),radial-gradient(circle at 100% 20%,rgba(56,189,248,.16),transparent 42%),radial-gradient(circle at 50% 100%,rgba(250,204,21,.12),transparent 45%),#05070d}
.ac{color:#EAF2FF;--soft:#9DB2CF;max-width:720px;margin-inline:auto;padding-bottom:3rem}
.ac .muted{color:var(--soft)}
.ac a{color:inherit}
.ac-hero{position:relative;overflow:hidden;text-align:center;padding:1.6rem 1rem 1.3rem;border-radius:28px;margin:.5rem 0 1.1rem;border:2px solid rgba(74,222,128,.6);border-bottom-width:6px;background:linear-gradient(160deg,rgba(10,32,28,.95),rgba(14,22,48,.92))}
.ac-hero:before{content:"";position:absolute;inset:-60%;background:conic-gradient(from 0deg,transparent 0 70%,rgba(74,222,128,.5),rgba(56,189,248,.5),transparent);animation:acspin 8s linear infinite;opacity:.3}
.ac-hero>*{position:relative}
@keyframes acspin{to{transform:rotate(360deg)}}
.ac-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(1.9rem,8.5vw,3.1rem);color:#86EFAC;background:none;-webkit-text-fill-color:#86EFAC;text-shadow:2px 2px 0 #14532d}
.ac-box{border-radius:22px;padding:1rem;margin-bottom:1rem;background:rgba(8,14,26,.74);border:2px solid rgba(255,255,255,.14);border-bottom-width:5px}
.ac-box h2{margin:0 0 .7rem;font-size:1.05rem;text-transform:uppercase;letter-spacing:.05em}
.ac-box.g{border-color:rgba(74,222,128,.55)}.ac-box.b{border-color:rgba(56,189,248,.55)}.ac-box.y{border-color:rgba(250,204,21,.55)}.ac-box.p{border-color:rgba(244,114,182,.55)}
.ac-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin:.9rem 0 0}
.ac-stat{border-radius:16px;padding:.6rem .2rem;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}
.ac-stat b{display:block;font-size:1.35rem;line-height:1.1}.ac-stat small{color:var(--soft);font-size:.68rem;text-transform:uppercase;letter-spacing:.04em}
.ac-batch{display:block;border-radius:18px;padding:.8rem;margin-bottom:.6rem;background:rgba(255,255,255,.05);border:2px solid rgba(255,255,255,.14)}
.ac-batch b{font-size:1.05rem}
.ac-chip{display:inline-block;margin:.25rem .3rem 0 0;padding:.25rem .6rem;border-radius:999px;font-size:.8rem;font-weight:800;background:rgba(74,222,128,.14);border:1px solid rgba(74,222,128,.5)}
.ac-chip.b{background:rgba(56,189,248,.14);border-color:rgba(56,189,248,.5)}.ac-chip.y{background:rgba(250,204,21,.14);border-color:rgba(250,204,21,.5)}
.ac-row{display:flex;align-items:center;gap:.6rem;padding:.55rem .2rem;border-bottom:1px solid rgba(255,255,255,.1);text-decoration:none}
.ac-row:last-child{border-bottom:0}
.ac-rk{width:2rem;text-align:center;font-weight:900;font-size:1.05rem}
.ac-row .nm{flex:1;font-weight:800}
.ac-row .sc{font-weight:900;color:#FDE047}
.ac-bar{display:flex;align-items:center;gap:.5rem;margin:.35rem 0}
.ac-bar span.l{width:46%;font-weight:700;font-size:.9rem}
.ac-bar .t{flex:1;display:flex;gap:3px}
.ac-bar .t i{flex:1;height:12px;border-radius:3px;background:rgba(255,255,255,.12)}
.ac-bar .t i.on{background:linear-gradient(90deg,#4ADE80,#38BDF8)}
.ac-badges{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
.ac-b{border-radius:16px;padding:.6rem;text-align:center;background:rgba(250,204,21,.1);border:2px solid rgba(250,204,21,.5)}
.ac-b b{display:block;font-size:.9rem}.ac-b small{color:var(--soft);font-size:.72rem}.ac-b span{font-size:1.7rem}
.ac-tbl{width:100%;border-collapse:collapse;font-size:.92rem}
.ac-tbl th{text-align:left;color:var(--soft);font-size:.72rem;text-transform:uppercase;padding:.3rem .2rem}
.ac-tbl td{padding:.45rem .2rem;border-top:1px solid rgba(255,255,255,.1)}
.ac-up{color:#4ADE80;font-weight:800}
.ac-btn{display:inline-block;padding:.5rem .9rem;border-radius:12px;font-weight:800;text-decoration:none;border:2px solid rgba(255,255,255,.3);margin:.2rem .3rem 0 0;font-size:.85rem}
/* ===== premium look ===== */
.ac{--f:var(--font-head),Impact,sans-serif}
.ac-hero{border:3px solid transparent;border-radius:32px;padding:2rem 1rem 1.4rem;background:linear-gradient(160deg,#111a3a,#1b0f3d 55%,#3a0d2e) padding-box,linear-gradient(120deg,#facc15,#f97316,#ec4899,#8b5cf6,#22d3ee,#4ade80) border-box;box-shadow:0 0 34px rgba(139,92,246,.55),0 14px 40px rgba(0,0,0,.6)}
.ac-hero:before{opacity:.45;background:conic-gradient(from 0deg,transparent 0 62%,rgba(250,204,21,.55),rgba(236,72,153,.55),rgba(34,211,238,.55),transparent)}
.ac-hero:after{content:"★ GROUND ZERO BATCH ★";display:inline-block;position:relative;margin-top:1rem;padding:.4rem 1.2rem;border-radius:999px;font-family:var(--f);letter-spacing:.12em;color:#1c1003;background:linear-gradient(90deg,#fde68a,#f59e0b,#fde68a);box-shadow:0 0 18px rgba(245,158,11,.7)}
.ac-hero h1{font-family:var(--f);font-size:clamp(2.8rem,13vw,4.6rem)!important;background:linear-gradient(90deg,#fde047,#fb923c,#f472b6,#a78bfa,#22d3ee,#fde047)!important;background-size:250% 100%!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;text-shadow:none;filter:drop-shadow(0 4px 0 rgba(0,0,0,.6));animation:acshine 6s linear infinite}
@keyframes acshine{to{background-position:250% 0}}
.ac-hero>div[style*="border-radius"]{width:128px!important;height:128px!important;font-family:var(--f);font-size:4rem!important;color:#fff;border:6px solid #facc15!important;background:linear-gradient(135deg,#7c3aed,#db2777,#f97316)!important;box-shadow:0 0 0 6px rgba(250,204,21,.25),0 0 40px rgba(236,72,153,.8)}
.ac-stat{padding:.8rem .2rem;border:2px solid var(--c,#22d3ee);background:linear-gradient(180deg,color-mix(in srgb,var(--c,#22d3ee) 38%,#0b1020),#0b1020);box-shadow:0 0 14px color-mix(in srgb,var(--c,#22d3ee) 45%,transparent)}
.ac-stat:nth-child(1){--c:#facc15}.ac-stat:nth-child(2){--c:#ec4899}.ac-stat:nth-child(3){--c:#22d3ee}.ac-stat:nth-child(4){--c:#4ade80}
.ac-stat b{font-family:var(--f);font-weight:400;font-size:2rem;color:#fff}.ac-stat small{color:#fff;font-weight:800}
.ac-box{--c:#8b5cf6;border:3px solid var(--c);border-radius:26px;background:linear-gradient(170deg,color-mix(in srgb,var(--c) 20%,#080d1a),#080d1a 55%);box-shadow:0 0 22px color-mix(in srgb,var(--c) 35%,transparent)}
.ac-box.g{--c:#4ade80;border-color:var(--c)}.ac-box.b{--c:#22d3ee;border-color:var(--c)}.ac-box.y{--c:#facc15;border-color:var(--c)}.ac-box.p{--c:#f472b6;border-color:var(--c)}
.ac-box h2{font-family:var(--f);font-weight:400;font-size:1.5rem;color:var(--c);text-shadow:0 0 14px color-mix(in srgb,var(--c) 60%,transparent)}
.ac-batch{border:2px solid rgba(250,204,21,.6);background:linear-gradient(135deg,rgba(124,58,237,.28),rgba(236,72,153,.16))}
.ac-batch>b{font-family:var(--f);font-weight:400;font-size:1.5rem;color:#fde047}
.ac-chip{--c:#4ade80;font-size:.95rem;font-weight:900;padding:.4rem .85rem;color:#fff;border:2px solid var(--c);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 55%,#0b1020),color-mix(in srgb,var(--c) 18%,#0b1020));box-shadow:0 0 10px color-mix(in srgb,var(--c) 50%,transparent)}
.ac-chip.b,.ac-chip.y{border-color:var(--c);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 55%,#0b1020),color-mix(in srgb,var(--c) 18%,#0b1020))}
.ac-chip:nth-of-type(6n+1){--c:#f59e0b}.ac-chip:nth-of-type(6n+2){--c:#ec4899}.ac-chip:nth-of-type(6n+3){--c:#8b5cf6}.ac-chip:nth-of-type(6n+4){--c:#06b6d4}.ac-chip:nth-of-type(6n+5){--c:#22c55e}.ac-chip:nth-of-type(6n){--c:#ef4444}
.ac-row{--c:#38bdf8;padding:.75rem .7rem;margin-bottom:.55rem;border:2px solid color-mix(in srgb,var(--c) 60%,transparent)!important;border-radius:18px;background:linear-gradient(100deg,color-mix(in srgb,var(--c) 26%,#0b1020),#0b1020 70%)}
.ac-row:nth-of-type(1){--c:#facc15;padding-block:1.1rem;box-shadow:0 0 22px rgba(250,204,21,.55)}
.ac-row:nth-of-type(2){--c:#cbd5e1;padding-block:.95rem}.ac-row:nth-of-type(3){--c:#f97316;padding-block:.95rem}
.ac-row:nth-of-type(n+4):nth-of-type(odd){--c:#a78bfa}
.ac-row .nm{font-size:1.15rem;font-weight:900;color:color-mix(in srgb,var(--c) 45%,#fff)}
.ac-rk{font-size:1.5rem}.ac-row .sc{font-family:var(--f);font-weight:400;font-size:1.5rem}
.ac-b{border:3px solid #facc15;padding:.9rem .5rem;background:radial-gradient(circle at 50% 0,rgba(250,204,21,.45),#1a1204 75%);box-shadow:0 0 18px rgba(250,204,21,.4)}
.ac-b span{font-size:2.6rem}.ac-b b{font-size:1.05rem;font-weight:900;color:#fde68a}
.ac-box>div>b{display:inline-block;margin:.3rem 0;font-family:var(--f);font-weight:400;font-size:1.3rem;color:#fde047}
.ac-bar span.l{font-weight:900;font-size:.95rem}
.ac-bar .t i{height:15px;border-radius:5px}
.ac-bar .t i.on{box-shadow:0 0 8px rgba(34,211,238,.7)}
.ac-box>div:nth-of-type(3n+2) .ac-bar .t i.on{background:linear-gradient(90deg,#f59e0b,#ef4444)}
.ac-box>div:nth-of-type(3n) .ac-bar .t i.on{background:linear-gradient(90deg,#a855f7,#ec4899)}
.ac-btn{border:2px solid #facc15;border-radius:999px;font-weight:900;background:rgba(250,204,21,.14)}
@media(prefers-reduced-motion:reduce){.ac-hero h1,.ac-hero:before{animation:none}}
`}</style>
  );
}
