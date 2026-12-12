const CSS = `
.pd-wrap{margin-top:2.4rem}
.pd-wrap h3{color:#37D6FF;font-size:1.5rem;margin:0 0 .3rem}
.pd-wrap .sub{color:var(--muted);margin:0 0 1rem}
.pd-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}
@media(min-width:720px){.pd-grid{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:1rem}}
.pd-card{display:flex;flex-direction:column;min-width:0;text-decoration:none;color:inherit;background:linear-gradient(160deg,#0d2f3e,#081f2b);border:1px solid #1b6b82;border-bottom:3px solid #37D6FF;border-radius:18px;overflow:hidden;box-shadow:0 8px 26px rgba(55,214,255,.12);transition:transform .2s,box-shadow .2s}
.pd-card:hover,.pd-card:focus-visible{transform:translateY(-3px);box-shadow:0 12px 34px rgba(55,214,255,.28)}
.pd-card .ph{aspect-ratio:4/5;background:#06202c;display:grid;place-items:center;font-size:3.4rem;font-weight:800;color:#37D6FF;overflow:hidden}
.pd-card .ph img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.pd-card .bd{padding:.7rem .8rem .95rem;min-width:0}
.pd-card h4{margin:0;font-size:1.15rem;line-height:1.2;overflow-wrap:anywhere}
.pd-card .rl{color:#37D6FF;font-weight:800;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;margin-top:.25rem}
.pd-card .meta{display:flex;flex-wrap:wrap;gap:.3rem;margin:.55rem 0 0}
.pd-card .meta span{font-size:.72rem;padding:.14rem .55rem;border-radius:999px;border:1px solid #1b6b82;color:#bfeeff;background:rgba(55,214,255,.07)}
.pd-card p{margin:.55rem 0 0;color:var(--muted);font-size:.86rem;line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.pd-card .more{display:inline-block;margin-top:.6rem;color:#37D6FF;font-weight:700;font-size:.82rem}

.pp{max-width:860px;margin:0 auto}
.pp-back{display:inline-block;margin:.2rem 0 .8rem}
.pp-hero{display:grid;gap:1.2rem;background:linear-gradient(160deg,#0e4a63,#082231);border:1px solid #1b6b82;border-bottom:3px solid #37D6FF;border-radius:22px;padding:1rem;box-shadow:0 10px 34px rgba(55,214,255,.18)}
@media(min-width:720px){.pp-hero{grid-template-columns:280px minmax(0,1fr);align-items:start;padding:1.2rem}}
.pp-hero .pic{aspect-ratio:4/5;border-radius:16px;overflow:hidden;background:#06202c;display:grid;place-items:center;font-size:5rem;font-weight:800;color:#37D6FF;border:2px solid #37D6FF}
.pp-hero .pic img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.pp-hero .eb{color:#37D6FF;font-weight:800;letter-spacing:.14em;font-size:.72rem;text-transform:uppercase}
.pp-hero h1{margin:.3rem 0 .2rem;font-size:clamp(2.2rem,9vw,3.6rem);line-height:1;overflow-wrap:anywhere}
.pp-hero .rl{color:#37D6FF;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.pp-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.6rem;margin:1rem 0}
.pp-facts div{background:rgba(55,214,255,.08);border:1px solid #1b6b82;border-radius:14px;padding:.6rem .7rem;min-width:0}
.pp-facts b{display:block;font-size:1.15rem;color:#37D6FF;overflow-wrap:anywhere}
.pp-facts span{font-size:.74rem;color:var(--muted)}
.pp-bio p{margin:.6rem 0;line-height:1.65;font-size:1.02rem}
.pp-photos{margin-top:1.6rem}
.pp-photos h2{color:#37D6FF;font-size:1.5rem;margin:0 0 .8rem}
.pp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}
@media(min-width:720px){.pp-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.pp-tile{display:block;width:100%;text-align:left;padding:0;background:linear-gradient(160deg,#0d2f3e,#081f2b);border:1px solid #1b6b82;border-bottom:3px solid #37D6FF;border-radius:16px;overflow:hidden;color:inherit;cursor:pointer;box-shadow:none}
.pp-tile img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}
.pp-tile span{display:block;padding:.55rem .65rem .7rem;font-size:.86rem;line-height:1.4;color:#d8f4ff;overflow-wrap:anywhere}
`;

export default function PeopleDirStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
