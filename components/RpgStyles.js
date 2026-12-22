const CSS = `
body:has(.rpg){background:radial-gradient(circle at 0 0,rgba(168,85,247,.22),transparent 45%),radial-gradient(circle at 100% 25%,rgba(34,211,238,.18),transparent 45%),radial-gradient(circle at 40% 100%,rgba(244,114,182,.16),transparent 50%),#050B16}
.rpg{--c:#22D3EE;color:#E0F2FE;max-width:760px}
@property --rpga{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes rpgspin{to{--rpga:360deg}}
@keyframes rpgfill{from{width:0}}
@keyframes rpgpulse{0%,100%{filter:drop-shadow(0 0 10px var(--c))}50%{filter:drop-shadow(0 0 26px var(--c))}}
@keyframes rpgshine{to{background-position:200% 0}}
.rpg-nav{display:flex;gap:.6rem;flex-wrap:wrap;margin:.2rem 0 1rem}
.rpg-nav a{padding:.45rem 1rem;border-radius:3px;font-weight:900;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;color:#CFFAFE;border:2px solid #22D3EE;background:rgba(34,211,238,.1);box-shadow:3px 3px 0 #0E7490}
.rpg-hero{position:relative;border-radius:22px;padding:1.2rem 1.1rem 1.3rem;background:linear-gradient(145deg,rgba(37,60,130,.6),rgba(8,12,30,.96) 70%),#0a1226;border:2px solid #24407e;overflow:hidden}
.rpg-hero::after{content:"";position:absolute;inset:-2px;border-radius:23px;padding:2px;pointer-events:none;background:conic-gradient(from var(--rpga),transparent 0 62%,var(--c) 80%,#F472B6 92%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:rpgspin 6s linear infinite}
.rpg-top{display:flex;gap:1rem;align-items:center;flex-wrap:wrap}
.rpg-av{width:92px;height:92px;border-radius:50%;object-fit:cover;border:3px solid var(--c);box-shadow:0 0 24px var(--c);background:#101a33;display:grid;place-items:center;font-size:2.2rem;font-weight:900;flex:none}
.rpg-hex{position:relative;width:96px;height:108px;flex:none;display:grid;place-items:center;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:linear-gradient(160deg,var(--c),#7c3aed 70%);animation:rpgpulse 2.6s ease-in-out infinite}
.rpg-hex i{position:absolute;inset:4px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:#070c1d}
.rpg-hex b{position:relative;text-align:center;font-family:var(--font-head),Impact,sans-serif;font-weight:400;line-height:1;font-size:2.1rem;text-shadow:0 0 14px var(--c)}
.rpg-hex small{display:block;font-family:var(--font-body),sans-serif;font-size:.6rem;font-weight:900;letter-spacing:.2em;color:#A9BAD2}
.rpg-id{flex:1 1 180px;min-width:0}
.rpg-id h1{font-size:clamp(1.7rem,7vw,2.5rem);margin:0;font-style:italic;text-shadow:0 3px 0 #000;overflow-wrap:anywhere}
.rpg-code{font-family:var(--font-head),Impact,sans-serif;color:var(--c);letter-spacing:.08em}
.rpg-title{display:inline-block;margin:.45rem 0 .1rem;padding:.25rem .8rem;border-radius:3px;font-weight:900;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#04121C;background:linear-gradient(90deg,#FDE68A,#F59E0B);box-shadow:3px 3px 0 #92400E}
.rpg-class{margin-top:.35rem;font-weight:800;color:#CBD5E1;font-size:.92rem}
.rpg-xp{margin-top:1.1rem}
.rpg-xp-row{display:flex;justify-content:space-between;gap:.6rem;font-size:.8rem;font-weight:800;color:#A9BAD2;flex-wrap:wrap}
.rpg-xp-row b{color:#fff}
.rpg-bar{height:18px;border-radius:99px;margin-top:.35rem;background:rgba(224,242,254,.1);border:1px solid rgba(224,242,254,.25);overflow:hidden}
.rpg-bar>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--c),#A855F7,#F472B6,var(--c));background-size:200% 100%;animation:rpgfill 1.2s ease-out,rpgshine 4s linear infinite;box-shadow:0 0 14px var(--c)}
.rpg-rank{margin-top:.6rem;font-size:.85rem;color:#CBD5E1}
.rpg-sec{margin:1.6rem 0 .7rem;font-family:var(--font-head),Impact,sans-serif;text-transform:uppercase;font-size:1.5rem;letter-spacing:.03em;text-shadow:0 3px 0 #000}
.rpg-sec em{font-style:normal;color:#F472B6}
.rpg-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:.55rem}
.rpg-stat{border-radius:14px;padding:.7rem .4rem;text-align:center;background:rgba(224,242,254,.06);border:1px solid rgba(224,242,254,.2);border-top:3px solid var(--k,#22D3EE)}
.rpg-stat b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.7rem;line-height:1;color:var(--k,#22D3EE)}
.rpg-stat span{font-size:.64rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#A9BAD2}
.rpg-skill{display:grid;grid-template-columns:96px 1fr 38px;gap:.6rem;align-items:center;margin:.5rem 0;font-size:.82rem;font-weight:900;letter-spacing:.04em;text-transform:uppercase}
.rpg-skill .t{height:14px;border-radius:3px;background:repeating-linear-gradient(90deg,rgba(224,242,254,.12) 0 8px,transparent 8px 10px);overflow:hidden}
.rpg-skill .t i{display:block;height:100%;background:repeating-linear-gradient(90deg,var(--k) 0 8px,transparent 8px 10px);box-shadow:0 0 12px var(--k);animation:rpgfill 1s ease-out}
.rpg-skill b{text-align:right;color:var(--k);font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.1rem}
.rpg-quest{border-radius:16px;padding:.9rem 1rem;background:linear-gradient(135deg,rgba(244,114,182,.22),rgba(251,146,60,.1));border:2px dashed #F472B6;display:flex;gap:.8rem;align-items:center}
.rpg-quest .ic{font-size:2.2rem;line-height:1}
.rpg-quest small{display:block;font-size:.66rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#F9A8D4}
.rpg-quest b{display:block;font-size:1.05rem}
.rpg-quest span{font-size:.82rem;color:#CBD5E1}
.rpg-badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.6rem}
.rpg-b{border-radius:14px;padding:.75rem .7rem;text-align:center;border:2px solid rgba(224,242,254,.15);background:rgba(224,242,254,.04)}
.rpg-b .ic{font-size:2rem;line-height:1}
.rpg-b b{display:block;margin-top:.3rem;font-size:.85rem;line-height:1.2}
.rpg-b span{display:block;font-size:.68rem;color:#A9BAD2;margin-top:.15rem}
.rpg-b.on{border-color:#FDE68A;background:linear-gradient(160deg,rgba(253,230,138,.22),rgba(245,158,11,.06));box-shadow:0 0 18px rgba(245,158,11,.35)}
.rpg-b.off{opacity:.7}.rpg-b.off .ic{filter:grayscale(1) opacity(.55)}
.rpg-b .mini{height:6px;border-radius:99px;background:rgba(224,242,254,.12);margin-top:.4rem;overflow:hidden}.rpg-b .mini i{display:block;height:100%;background:linear-gradient(90deg,#22D3EE,#A855F7)}
.rpg-row{display:grid;grid-template-columns:34px 46px 1fr auto;gap:.65rem;align-items:center;padding:.55rem .7rem;margin:.4rem 0;border-radius:14px;text-decoration:none;color:#E0F2FE;background:rgba(224,242,254,.05);border:1px solid rgba(224,242,254,.16)}
.rpg-row:nth-child(-n+4){border-color:#FDE68A;background:linear-gradient(90deg,rgba(253,230,138,.18),rgba(224,242,254,.04))}
.rpg-row .no{font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;text-align:center;color:#F9A8D4}
.rpg-row img,.rpg-row .ph{width:46px;height:46px;border-radius:50%;object-fit:cover;background:#101a33;display:grid;place-items:center;font-weight:900;border:2px solid var(--k)}
.rpg-row b{display:block;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rpg-row small{color:#A9BAD2;font-size:.72rem}
.rpg-row .lv{text-align:right;font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;line-height:1;color:var(--k)}
.rpg-row .lv small{display:block;font-family:var(--font-body),sans-serif;font-size:.62rem;font-weight:800}
@media(max-width:420px){.rpg-skill{grid-template-columns:78px 1fr 34px}.rpg-hex{width:84px;height:95px}.rpg-hex b{font-size:1.8rem}}
@media(prefers-reduced-motion:reduce){.rpg-hero::after,.rpg-hex,.rpg-bar>i,.rpg-skill .t i{animation:none}}
`;
export default function RpgStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
