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
`}</style>
  );
}
