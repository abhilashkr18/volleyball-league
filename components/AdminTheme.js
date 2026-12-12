// Admin "control room" look. Pure CSS, scoped to .adm, so every admin page gets it
// (dashboard cards, panels, forms, buttons, tables) without touching those pages.
export default function AdminTheme() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}

const ICONS = [
  ['players', '#22d3ee', '👥'], ['categories', '#c77dff', '🗂️'], ['events', '#ff2e63', '📅'], ['gallery', '#2bff88', '🖼️'],
  ['videos', '#ff4d4d', '🎬'], ['home', '#ffd000', '🏠'], ['competitions', '#ff6a00', '🏆'], ['auctions', '#ff2e63', '🔨'],
  ['about', '#22d3ee', '📖'], ['kpl', '#ffd000', '⭐'], ['awards', '#c77dff', '🎖️'], ['hall-of-fame', '#ffd000', '👑'],
  ['trophies', '#ff9a3d', '🏅'], ['khabar', '#ffe9b0', '📰'], ['arena', '#a35bff', '🎮'], ['fund', '#2bff88', '💰'],
  ['highlights', '#ff6a00', '⚡'], ['timeline', '#22d3ee', '⏳'], ['photo-contest', '#ff2e63', '📸'], ['matches', '#2bff88', '🏏'],
  ['streaks', '#ff6a00', '🔥'],
];
const cardRules = ICONS.map(([k, c, i]) => `.adm .cat:has(a[href^="/admin/${k}"]){--ac:${c};--ic:"${i}"}`).join('\n')
  + '\n.adm .cat:has(a[href*="registration"]){--ac:#2bff88;--ic:"📝"}';

const CSS = `
@property --adg{syntax:'<angle>';inherits:false;initial-value:0deg}
.adm{--bg:#06060a;position:relative;background:radial-gradient(60% 30% at 0 0,rgba(255,106,0,.12),transparent),radial-gradient(50% 28% at 100% 8%,rgba(34,211,238,.1),transparent),radial-gradient(60% 30% at 50% 100%,rgba(199,125,255,.1),transparent)}
.adm::before{content:"";display:block;height:4px;background:linear-gradient(90deg,#ff6a00,#ff2e63,#c77dff,#22d3ee,#2bff88,#ffd000,#ff6a00);background-size:300% 100%;animation:admFlow 6s linear infinite}

/* titles */
.adm h1{font-size:clamp(2.6rem,7vw,4.6rem);letter-spacing:.05em;margin:.6rem 0 1.1rem;padding-bottom:.9rem;position:relative;background:linear-gradient(90deg,#ff6a00,#ff2e63,#c77dff,#22d3ee,#ff6a00);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:admFlow 8s linear infinite}
.adm h1::before{content:"GZ ADMIN  ·  CONTROL ROOM";display:block;font:800 .8rem var(--font-body),system-ui,sans-serif;letter-spacing:.4em;-webkit-text-fill-color:#22d3ee;color:#22d3ee;text-shadow:0 0 10px rgba(34,211,238,.7);margin-bottom:.5rem;animation:admBlink 3s ease-in-out infinite}
.adm h1::after{content:"";position:absolute;left:0;bottom:0;width:150px;height:6px;border-radius:6px;background:linear-gradient(90deg,#ff6a00,#ff2e63,#22d3ee);box-shadow:0 0 16px #ff6a00;-webkit-text-fill-color:initial}
.adm h2{display:flex;align-items:center;gap:.7rem;color:#fff;letter-spacing:.05em}
.adm h2::before{content:"";width:7px;height:1.1em;border-radius:4px;background:linear-gradient(#ff6a00,#ff2e63);box-shadow:0 0 12px #ff6a00;flex:none}
.adm h3{color:#ffe0b3;letter-spacing:.05em}

/* dashboard cards */
.adm .grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.2rem}
.adm .cat{--ac:#ff6a00;--ic:"⚙️";position:relative;isolation:isolate;display:flex;flex-direction:column;gap:1rem;padding:1.2rem;border-radius:20px;border:1px solid #ffffff24;border-top:5px solid var(--ac);background:linear-gradient(165deg,#15151d,#08080c 75%);box-shadow:0 10px 30px rgba(0,0,0,.55),0 0 22px rgba(255,255,255,.04);transition:transform .18s,box-shadow .18s}
.adm .cat:nth-child(6n+2){--ac:#22d3ee}.adm .cat:nth-child(6n+3){--ac:#ff2e63}.adm .cat:nth-child(6n+4){--ac:#2bff88}.adm .cat:nth-child(6n+5){--ac:#ffd000}.adm .cat:nth-child(6n+6){--ac:#c77dff}
${cardRules}
@supports (color:color-mix(in srgb,red,blue)){
 .adm .cat{border-color:color-mix(in srgb,var(--ac) 40%,transparent);border-top-color:var(--ac);background:linear-gradient(165deg,color-mix(in srgb,var(--ac) 16%,#101018),#08080c 72%);box-shadow:0 10px 30px rgba(0,0,0,.55),0 0 24px color-mix(in srgb,var(--ac) 28%,transparent)}
 .adm .cat h3::before{background:color-mix(in srgb,var(--ac) 20%,#000)}
 .adm .cat .btn{background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 65%,#fff),var(--ac));border-bottom-color:color-mix(in srgb,var(--ac) 50%,#000);box-shadow:0 0 16px color-mix(in srgb,var(--ac) 55%,transparent)}
}
.adm .cat::after{content:"";position:absolute;inset:-2px;border-radius:22px;padding:3px;z-index:-1;background:conic-gradient(from var(--adg),var(--ac),#fff 12%,var(--ac) 25%,transparent 55%,var(--ac));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;opacity:.0;transition:opacity .2s;animation:admSpin 2.4s linear infinite;pointer-events:none}
.adm .cat:hover,.adm .cat:focus-within{transform:translateY(-4px)}.adm .cat:hover::after,.adm .cat:focus-within::after{opacity:1}
.adm .cat h3{display:flex;align-items:center;gap:.8rem;margin:0;font-size:1.45rem;line-height:1.05;letter-spacing:.05em;color:#fff;text-shadow:0 0 14px var(--ac)}
.adm .cat h3::before{content:var(--ic);display:grid;place-items:center;flex:none;width:3rem;height:3rem;border-radius:14px;font-size:1.55rem;background:#14141c;border:2px solid var(--ac);box-shadow:0 0 14px var(--ac),inset 0 0 10px rgba(255,255,255,.08);text-shadow:none}
.adm .cat .btn{margin-top:auto;text-align:center;width:100%;background:var(--ac);color:#0a0a0f;border:0;border-bottom:5px solid #00000066}

/* buttons */
.adm .btn,.adm button{font-family:var(--font-body),system-ui,sans-serif;font-weight:800;text-transform:uppercase;letter-spacing:.07em;font-size:.84rem;color:#160800;background:linear-gradient(180deg,#ffa95a,#ff6a00);border:0;border-bottom:4px solid #a84300;border-radius:12px;padding:.7rem 1.3rem;box-shadow:0 0 16px rgba(255,106,0,.45);transition:transform .12s,filter .12s}
.adm .btn:hover,.adm button:hover{transform:translateY(-2px);filter:brightness(1.12)}.adm .btn:active,.adm button:active{transform:translateY(1px);border-bottom-width:2px}
.adm .btn-line,.adm .btn.ghost,.adm .ghost{background:transparent;color:#22d3ee;border:2px solid #22d3ee;box-shadow:0 0 12px rgba(34,211,238,.35),inset 0 0 10px rgba(34,211,238,.12);padding:.62rem 1.2rem}
.adm .btn-line:hover,.adm .ghost:hover{background:#22d3ee;color:#001318}

/* panels, forms */
.adm .panel{--pc:#ff6a00;position:relative;border-radius:18px;padding:1.2rem 1.3rem;border:1px solid #ffffff1c;border-left:5px solid var(--pc);background:linear-gradient(160deg,#15151d,#09090d);box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 18px rgba(255,255,255,.03)}
.adm .panel:nth-child(6n+2){--pc:#22d3ee}.adm .panel:nth-child(6n+3){--pc:#ff2e63}.adm .panel:nth-child(6n+4){--pc:#2bff88}.adm .panel:nth-child(6n+5){--pc:#ffd000}.adm .panel:nth-child(6n+6){--pc:#c77dff}
@supports (color:color-mix(in srgb,red,blue)){.adm .panel{box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 20px color-mix(in srgb,var(--pc) 22%,transparent)}}
.adm label{font-size:.76rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#ffb347;margin:1rem 0 .35rem}
.adm input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]),.adm select,.adm textarea{border:2px solid #33333c;border-radius:12px;background:#06060a;color:#fff;padding:.75rem .9rem;font:600 1rem var(--font-body),system-ui,sans-serif;transition:border-color .15s,box-shadow .15s}
.adm textarea{width:100%}
.adm input:not([type=checkbox]):not([type=radio]):not([type=file]):focus,.adm select:focus,.adm textarea:focus{outline:0;border-color:#22d3ee;box-shadow:0 0 0 3px rgba(34,211,238,.22),0 0 20px rgba(34,211,238,.4)}
.adm input[type=checkbox],.adm input[type=radio]{accent-color:#ff6a00;width:1.2rem;height:1.2rem}
.adm input[type=file]{border:2px dashed #ff6a00;border-radius:12px;padding:.7rem;background:#ff6a000d}
.adm .row{gap:.7rem}

/* messages, notes, tables */
.adm .warn{border-left:5px solid #ffd000;background:rgba(255,208,0,.08);border-radius:12px;padding:.8rem 1rem;color:#ffe9a0}
.adm .err{border-left:5px solid #ff2e63;background:rgba(255,46,99,.1);border-radius:12px;padding:.8rem 1rem;color:#ff9db4}
.adm .code{font-family:ui-monospace,Menlo,monospace;background:rgba(34,211,238,.1);border:1px dashed #22d3ee;color:#8be9fb;border-radius:8px;padding:.1rem .5rem}
.adm table{width:100%;border-collapse:separate;border-spacing:0 6px}
.adm th{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:#22d3ee;text-align:left;padding:.3rem .8rem}
.adm td{background:#101016;padding:.7rem .8rem;border-top:1px solid #ffffff10;border-bottom:1px solid #ffffff10}
.adm td:first-child{border-left:1px solid #ffffff10;border-radius:12px 0 0 12px}.adm td:last-child{border-right:1px solid #ffffff10;border-radius:0 12px 12px 0}
.adm tr:hover td{background:#171720}

@keyframes admFlow{to{background-position:300% 0}}
@keyframes admSpin{to{--adg:360deg}}
@keyframes admBlink{0%,100%{opacity:1}50%{opacity:.55}}
@media (max-width:640px){
 .adm .grid{grid-template-columns:1fr 1fr;gap:.8rem}
 .adm .cat{padding:.9rem;gap:.8rem;border-radius:16px}
 .adm .cat h3{flex-direction:column;align-items:flex-start;gap:.6rem;font-size:1.15rem}
 .adm .cat h3::before{width:2.6rem;height:2.6rem;font-size:1.35rem}
 .adm .cat .btn{font-size:.7rem;padding:.65rem .5rem;letter-spacing:.04em}
}
@media (prefers-reduced-motion:reduce){.adm::before,.adm h1,.adm h1::before,.adm .cat::after{animation:none}}
`;
