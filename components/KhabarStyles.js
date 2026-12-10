// Newspaper + Instagram-feed look for Kasigoda Khabar.
export const KH_CSS = `
.kh{--paper:#f3ecda;--paper2:#e9dfc4;--ink:#15110b;--ink2:#4a4030;--red:#c1121f;--serif:Georgia,'Times New Roman',Times,serif;max-width:620px;margin:0 auto;padding:0 0 3rem}
.kh *{box-sizing:border-box}
.kh-mast{background:var(--paper);color:var(--ink);border-radius:6px;padding:.55rem .9rem .8rem;margin:.6rem 0 .8rem;text-align:center;border:1px solid #0006;box-shadow:0 0 0 3px #0b0b0b,0 0 0 4px var(--paper2),0 12px 30px rgba(0,0,0,.5);background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.025) 0 2px,transparent 2px 4px)}
.kh-top{display:flex;justify-content:space-between;gap:.5rem;font:700 .66rem/1.2 var(--serif);letter-spacing:.14em;text-transform:uppercase;color:var(--ink2);border-bottom:2px solid var(--ink);padding-bottom:.35rem}
.kh-title{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(2.1rem,10.5vw,3.4rem);line-height:1;letter-spacing:.03em;margin:.45rem 0 .1rem;color:var(--ink);text-transform:uppercase}
.kh-title b{color:var(--red);font-weight:400}
.kh-tag{font:italic .85rem var(--serif);color:var(--ink2);border-top:3px double var(--ink);border-bottom:1px solid var(--ink);padding:.28rem 0;margin-top:.35rem}
.kh-lang{background:var(--paper);display:inline-flex;border:2px solid var(--ink);border-radius:999px;overflow:hidden;margin-top:.6rem}
.kh-lang button{font:800 .8rem var(--font-body),sans-serif;border:0;background:transparent;color:var(--ink);padding:.3rem .9rem;cursor:pointer}
.kh-lang button.on{background:var(--ink);color:var(--paper)}
.kh-tick{overflow:hidden;white-space:nowrap;background:#111;border:1px solid #ffffff22;border-radius:8px;margin:0 0 .8rem;color:#fff;font:700 .85rem var(--font-body),sans-serif}
.kh-tick>span{display:inline-block;padding:.45rem 0 .45rem 100%;animation:khtick 45s linear infinite}
.kh-tick i{font-style:normal;color:#ffb347;margin:0 1rem}
@keyframes khtick{from{transform:translateX(0)}to{transform:translateX(-100%)}}
.kh-chips{display:flex;gap:.45rem;overflow-x:auto;padding:.1rem 0 .55rem;scrollbar-width:none}
.kh-chips::-webkit-scrollbar{display:none}
.kh-chips a{flex:none;text-decoration:none;color:#ddd;border:1.5px solid #ffffff33;border-radius:999px;padding:.3rem .8rem;font:700 .8rem var(--font-body),sans-serif;background:#ffffff0d}
.kh-chips a.on{background:var(--paper);color:var(--ink);border-color:var(--paper)}
.kh-card{background:var(--paper);color:var(--ink);border-radius:10px;margin:0 0 1.3rem;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.45);border:1px solid #0005;font-family:var(--serif)}
.kh-card.pin{box-shadow:0 0 0 2px var(--red),0 10px 26px rgba(0,0,0,.45)}
.kh-hd{display:flex;align-items:center;gap:.6rem;padding:.6rem .8rem}
.kh-av{width:38px;height:38px;border-radius:50%;background:var(--ink);color:var(--paper);display:grid;place-items:center;font-size:1.15rem;flex:none;border:2px solid var(--red)}
.kh-hd b{display:block;font:800 .82rem var(--font-body),sans-serif;letter-spacing:.04em;text-transform:uppercase}
.kh-hd small{display:block;font:600 .74rem var(--font-body),sans-serif;color:var(--ink2)}
.kh-kind{margin-left:auto;font:800 .66rem var(--font-body),sans-serif;letter-spacing:.1em;text-transform:uppercase;border:1.5px solid var(--ink);padding:.18rem .5rem;border-radius:4px;white-space:nowrap}
.kh-img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#222;border-top:2px solid var(--ink);border-bottom:2px solid var(--ink)}
.kh-poster{display:block;position:relative;aspect-ratio:4/3;border-top:2px solid var(--ink);border-bottom:2px solid var(--ink);color:#fff;text-decoration:none;overflow:hidden;background:radial-gradient(circle at 20% 15%,var(--c1,#ff6a00),transparent 55%),radial-gradient(circle at 90% 100%,var(--c2,#7b2cbf),transparent 55%),#0d0d12}
.kh-poster:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(0,0,0,.35) 1px,transparent 1.4px);background-size:6px 6px;opacity:.55}
.kh-poster em{position:absolute;right:-.1em;bottom:-.25em;font-style:normal;font-size:9rem;line-height:1;opacity:.28;filter:saturate(1.3)}
.kh-poster span{position:absolute;left:.9rem;right:.9rem;bottom:.9rem;font:400 clamp(1.5rem,7vw,2.2rem)/1.05 var(--font-head),Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em;text-shadow:0 2px 0 #000a}
.kh-poster small{position:absolute;left:.9rem;top:.8rem;font:800 .7rem var(--font-body),sans-serif;letter-spacing:.16em;text-transform:uppercase;background:var(--red);padding:.2rem .5rem;border-radius:3px}
.kh-bd{padding:.75rem .9rem .3rem}
.kh-h{font:900 1.38rem/1.12 var(--serif);margin:0 0 .35rem;letter-spacing:-.01em}
.kh-h a{color:inherit;text-decoration:none}
.kh-hero{display:block;margin:.45rem 0;line-height:1.35;padding:.4rem .6rem;border-left:4px solid var(--red);background:var(--paper2);font:700 .85rem var(--font-body),sans-serif;text-decoration:none;color:var(--ink)}
.kh-hero i{font-style:normal;color:var(--red);margin-right:.4rem}
.kh-hero span{color:var(--ink2);font-weight:600}
.kh-sum{margin:.3rem 0 .5rem;font-size:1rem;line-height:1.5;color:#2b241a}
.kh-chipsf{display:flex;flex-wrap:wrap;gap:.35rem;margin:.4rem 0}
.kh-chipsf span{font:700 .72rem var(--font-body),sans-serif;border:1px solid var(--ink);border-radius:4px;padding:.15rem .45rem;background:#fff6}
.kh-act{display:flex;gap:.5rem;align-items:center;padding:.5rem .9rem .8rem;border-top:1px dashed #0004;margin-top:.5rem}
.kh-act a,.kh-act button{font:800 .8rem var(--font-body),sans-serif;border:2px solid var(--ink);background:transparent;color:var(--ink);border-radius:6px;padding:.4rem .8rem;cursor:pointer;text-decoration:none}
.kh-act a.go{background:var(--ink);color:var(--paper);margin-right:auto}
.kh-note{font:italic .74rem var(--serif);color:var(--ink2);padding:0 .9rem .6rem}
.kh-more{text-align:center;color:#999;padding:1rem}
.kh-empty{background:var(--paper);color:var(--ink);padding:1.2rem;border-radius:10px;text-align:center;font-family:var(--serif)}
.hi .kh-h,.hi .kh-sum,.hi .kh-art p,.hi .kh-art h1{font-family:var(--font-deva),var(--serif)}
.hi .kh-h{font-weight:800;line-height:1.3}
/* ---------- article page ---------- */
.kh-art{background:var(--paper);color:var(--ink);font-family:var(--serif);border-radius:6px;padding:1rem 1.1rem 1.4rem;margin:.6rem 0 1.2rem;box-shadow:0 0 0 3px #0b0b0b,0 0 0 4px var(--paper2),0 12px 30px rgba(0,0,0,.5)}
.kh-art .sec{font:800 .72rem var(--font-body),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--red);border-bottom:2px solid var(--ink);padding-bottom:.3rem}
.kh-art h1{font:900 clamp(1.7rem,7vw,2.6rem)/1.1 var(--serif);margin:.6rem 0 .5rem;letter-spacing:-.015em}
.kh-art .line{font:600 .78rem var(--font-body),sans-serif;color:var(--ink2);text-transform:uppercase;letter-spacing:.08em;border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);padding:.3rem 0;margin-bottom:.8rem}
.kh-art .lead{font-size:1.12rem;font-style:italic;line-height:1.5;color:#2b241a;margin:.2rem 0 .8rem}
.kh-art .pic{width:100%;max-height:420px;object-fit:cover;border:2px solid var(--ink);margin:.2rem 0 .8rem;display:block}
.kh-art .txt p{margin:0 0 .85rem;line-height:1.7;font-size:1.02rem;white-space:pre-line}
.kh-art .txt p:first-child:first-letter{font:900 3.3rem/.85 var(--serif);float:left;margin:.1rem .4rem 0 0;color:var(--red)}
.hi .kh-art .txt p:first-child:first-letter{font:inherit;float:none;margin:0;color:inherit}
@media(min-width:900px){.kh-art .txt.cols{column-count:2;column-gap:1.6rem;column-rule:1px solid #0003}}
.kh-box{border:2px solid var(--ink);margin:1rem 0;background:#fff7}
.kh-box h3{margin:0;padding:.35rem .7rem;background:var(--ink);color:var(--paper);font:800 .78rem var(--font-body),sans-serif;letter-spacing:.14em;text-transform:uppercase}
.kh-box table{width:100%;border-collapse:collapse;font:600 .9rem var(--font-body),sans-serif}
.kh-box td,.kh-box th{padding:.35rem .7rem;border-top:1px solid #0002;text-align:left;vertical-align:top}
.kh-box th{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2)}
.kh-box td:last-child{text-align:right;font-weight:800}
.kh-box a{color:var(--red);text-decoration:none;font-weight:800}
.kh-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.4rem;margin:.8rem 0}
.kh-gal img{width:100%;aspect-ratio:1;object-fit:cover;border:2px solid var(--ink)}
.kh-btns{display:flex;flex-wrap:wrap;gap:.5rem;margin:.8rem 0}
.kh-btns a,.kh-btns button{font:800 .85rem var(--font-body),sans-serif;border:2px solid var(--ink);background:transparent;color:var(--ink);border-radius:6px;padding:.5rem .9rem;cursor:pointer;text-decoration:none}
.kh-btns .go{background:var(--ink);color:var(--paper)}
.kh-pn{display:flex;justify-content:space-between;gap:1rem;margin:1rem 0;font:700 .85rem var(--font-body),sans-serif}
.kh-pn a{color:#ddd;text-decoration:none;max-width:48%}
.kh-back{display:inline-block;margin:.5rem 0;color:#ddd;font:700 .85rem var(--font-body),sans-serif;text-decoration:none}
@media (prefers-reduced-motion:reduce){.kh-tick>span{animation:none}}
`;
export const POSTER = {
  cricket: ['#ff6a00', '#7b2cbf', '🏏'], football: ['#22c55e', '#0ea5e9', '⚽'], volleyball: ['#f5b820', '#ef4444', '🏐'], badminton: ['#06b6d4', '#8b5cf6', '🏸'],
  '': ['#ff2d55', '#1d4ed8', '📰'],
};
