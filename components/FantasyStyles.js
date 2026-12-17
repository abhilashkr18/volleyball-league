// Shared look and small texts for the Fantasy League pages.
export const MSG = {
  welcome: ['ok', 'Welcome to the game! 500 coins are in your wallet. 🪙'],
  back: ['ok', 'Welcome back!'],
  out: ['ok', 'You are logged out.'],
  login_first: ['bad', 'Please log in first.'],
  banned: ['bad', 'This account is blocked. Please contact the admin.'],
  fail: ['bad', 'Something went wrong. Please try again.'],
};
// Texts for the register / login forms.
export const ERR = {
  pin: 'The PIN must be 4 to 6 digits.',
  pin2: 'The two PINs do not match.',
  name: 'Gamer tag: 3 to 20 characters, at least one letter, and no @ < > & symbols.',
  taken: 'That gamer tag is already taken. Pick another one.',
  login: 'Wrong ID or PIN.',
  locked: 'Too many wrong PINs. Please try again after 15 minutes.',
  banned: 'This account is blocked. Please contact the admin.',
  verify: 'The GZM ID and date of birth do not match the club records.',
  vlocked: 'Too many wrong tries for this GZM ID. Please try again after 30 minutes.',
  nodob: 'Your date of birth is not saved with the club yet. Ask the admin to add it, then try again.',
  already: 'This GZM ID already has a fantasy account. Please log in instead.',
  fullname: 'Enter your full name (3 to 40 characters).',
  phone: 'Enter a valid 10 digit mobile number.',
  email: 'Enter a valid email address.',
  village: 'Enter your village or area.',
  ref: 'Tell us which GZM player or person from the ground knows you.',
  phone_taken: 'This mobile number already has an account. Please log in instead.',
  email_taken: 'This email already has an account. Please log in instead.',
  use_gzm: 'This number belongs to a GZM player. Please register with your GZM ID instead.',
  busy: 'Too many sign-ups right now. Please try again in a little while.',
  fail: 'Something went wrong. Please try again.',
};

const CSS = `
body:has(.fx){background:radial-gradient(circle at 0 0,rgba(34,197,94,.16),transparent 42%),radial-gradient(circle at 100% 20%,rgba(168,85,247,.18),transparent 42%),radial-gradient(circle at 40% 100%,rgba(250,204,21,.12),transparent 48%),#050B16}
.fx{color:#E8F5EC;--soft:#9ABBA5}
.fx .muted{color:var(--soft)}
.fx-hero{position:relative;overflow:hidden;text-align:center;padding:1.8rem 1rem 1.5rem;border-radius:28px;margin-bottom:1.1rem;border:2px solid rgba(74,222,128,.6);border-bottom-width:6px;background:radial-gradient(circle at 12% 0,rgba(74,222,128,.35),transparent 55%),radial-gradient(circle at 92% 100%,rgba(168,85,247,.4),transparent 55%),repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 1px,transparent 1px 46px),#061423;box-shadow:0 0 44px rgba(74,222,128,.22)}
.fx-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2rem,9vw,3.4rem);color:#86EFAC;background:none;-webkit-text-fill-color:#86EFAC;text-shadow:2px 2px 0 #22C55E,4px 4px 0 #7E22CE,6px 12px 20px rgba(2,6,23,.8)}
.fx-chip{display:inline-block;padding:.15rem .7rem;border-radius:999px;font-size:.72rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase}
.fx-chip.live{background:#c62828;color:#fff;animation:fxp 1.4s infinite}
.fx-chip.soon{background:rgba(74,222,128,.2);color:#86EFAC;border:1px solid #4ADE80}
.fx-chip.done{background:rgba(255,255,255,.1);color:#cbd5e1}
@keyframes fxp{50%{opacity:.55}}
.fx-msg{text-align:center;padding:.75rem;border-radius:16px;margin-bottom:1rem;font-weight:800;border:2px solid #4ADE80;background:rgba(74,222,128,.12)}
.fx-msg.bad{border-color:#F43F5E;background:rgba(244,63,94,.13)}
.fx-box{position:relative;border-radius:22px;padding:1rem;margin-bottom:1rem;background:rgba(8,14,26,.72);border:2px solid rgba(255,255,255,.14);border-bottom-width:5px}
.fx-box h2,.fx-box h3{margin:0 0 .6rem;text-transform:uppercase;letter-spacing:.05em}
.fx-box.g{border-color:rgba(74,222,128,.55)}.fx-box.p{border-color:rgba(168,85,247,.6)}.fx-box.y{border-color:rgba(250,204,21,.6)}.fx-box.c{border-color:rgba(34,211,238,.55)}
.fx-join{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
@media(max-width:640px){.fx-join{grid-template-columns:1fr}}
.fx input{width:100%;box-sizing:border-box;padding:.75rem;border-radius:12px;border:2px solid rgba(255,255,255,.2);background:#0b1220;color:#fff;font-size:1rem;margin:.2rem 0 .6rem}
.fx input:focus{outline:none;border-color:#4ADE80;box-shadow:0 0 14px rgba(74,222,128,.5)}
.fx-btn{font-family:inherit;display:inline-block;width:100%;box-sizing:border-box;text-align:center;padding:.8rem 1rem;border-radius:14px;border:0;font-weight:900;font-size:.95rem;letter-spacing:.06em;text-transform:uppercase;color:#04130a;cursor:pointer;text-decoration:none;background:linear-gradient(90deg,#4ADE80,#22D3EE);box-shadow:0 0 18px rgba(74,222,128,.45),0 4px 0 #166534}
.fx-btn.alt{background:linear-gradient(90deg,#A855F7,#F472B6);color:#fff;box-shadow:0 0 18px rgba(168,85,247,.45),0 4px 0 #581c87}
.fx-btn.line{background:transparent;color:#E8F5EC;border:2px solid rgba(255,255,255,.3);box-shadow:none}
.fx-btn[disabled]{opacity:.45;cursor:not-allowed;box-shadow:none}
.fx-m{display:grid;gap:.55rem;border-top:1px solid rgba(255,255,255,.1);padding:.8rem 0}
.fx-m:first-of-type{border-top:0}
.fx-vs{display:flex;align-items:center;justify-content:space-between;gap:.5rem;font-weight:900;font-size:1.05rem}
.fx-vs em{color:#86EFAC;font-style:normal;font-size:.8rem}
.fx-tbl{width:100%;border-collapse:collapse}
.fx-tbl th{color:var(--soft);font-weight:700;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;text-align:left;padding:.3rem .3rem}
.fx-tbl td{padding:.55rem .3rem;border-top:1px solid rgba(255,255,255,.1)}
.fx-tbl td.n,.fx-tbl th.n{text-align:right}
.fx-tbl tr.me td{background:rgba(74,222,128,.14)}
.fx-rank{display:inline-grid;place-items:center;width:1.8rem;height:1.8rem;border-radius:50%;font-weight:900;background:rgba(255,255,255,.1)}
.fx-rank.r1{background:#facc15;color:#1a1300}.fx-rank.r2{background:#cbd5e1;color:#0f172a}.fx-rank.r3{background:#f59e0b;color:#1a0f00}
.fx-pts{font-weight:900;color:#86EFAC;font-size:1.1rem}
.fx-rules summary{cursor:pointer;font-weight:900;text-transform:uppercase;letter-spacing:.06em}
.fx-rules table{width:100%;margin-top:.6rem;border-collapse:collapse}
.fx-rules td{padding:.3rem 0;border-top:1px solid rgba(255,255,255,.1)}
.fx-rules td:last-child{text-align:right;font-weight:900;color:#86EFAC}
@property --fxa{syntax:'<angle>';initial-value:0deg;inherits:false}
@keyframes fxspin{to{--fxa:360deg}}
@keyframes fxshine{0%{background-position:-120% 0}100%{background-position:220% 0}}
@keyframes fxfloat{50%{transform:translateY(-4px)}}
.fx-neon{position:relative;border-radius:24px;isolation:isolate}
.fx-neon::before{content:'';position:absolute;inset:-3px;border-radius:inherit;padding:3px;background:conic-gradient(from var(--fxa),#22c55e,#22d3ee,#a855f7,#f472b6,#facc15,#22c55e);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:fxspin 4s linear infinite;pointer-events:none;z-index:1}
.fx-neon.gold::before{background:conic-gradient(from var(--fxa),#facc15,#f97316,#ef4444,#facc15,#fde047,#facc15)}
.fx-neon.red::before{background:conic-gradient(from var(--fxa),#ef4444,#f97316,#facc15,#ef4444,#f43f5e,#ef4444);animation-duration:2.2s}
.fx-bar{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin:0 0 1rem;padding:.55rem .7rem;border-radius:20px;background:rgba(6,12,24,.85);border:2px solid rgba(255,255,255,.14);border-bottom-width:4px}
.fx-brand{font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#86EFAC;text-decoration:none;font-size:1.05rem}
.fx-brand b{text-shadow:0 0 14px rgba(74,222,128,.7)}
.fx-bar-r{display:flex;align-items:center;gap:.5rem}
.fx-coin{display:inline-flex;align-items:center;gap:.3rem;padding:.35rem .8rem;border-radius:999px;font-weight:900;font-size:1.05rem;color:#1a1000;text-decoration:none;background:linear-gradient(110deg,#fde047 20%,#fff7b0 38%,#fde047 56%,#f59e0b);background-size:220% 100%;animation:fxshine 3.2s linear infinite;box-shadow:0 0 16px rgba(250,204,21,.55),0 3px 0 #92400e}
.fx-me{display:inline-flex;align-items:center;gap:.45rem;text-decoration:none;color:#E8F5EC;font-weight:800}
.fx-me-n{max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.85rem}
@media(max-width:420px){.fx-me-n{display:none}}
.fx-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,#1e3a8a,#7e22ce);border:3px solid #4ADE80;box-shadow:0 0 14px rgba(74,222,128,.55);font-weight:900;color:#fff;line-height:1}
.fx-av img{width:100%;height:100%;object-fit:cover;display:block}
.fx-bar-btn{padding:.5rem .95rem;border-radius:12px;border:2px solid rgba(255,255,255,.3);color:#E8F5EC;font-weight:900;text-transform:uppercase;letter-spacing:.06em;font-size:.8rem;text-decoration:none}
.fx-bar-btn.hot{background:linear-gradient(90deg,#4ADE80,#22D3EE);border-color:transparent;color:#04130a;box-shadow:0 0 14px rgba(74,222,128,.5)}
.fx-cta{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-top:1.1rem}
.fx-feat{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;margin-top:1rem}
.fx-feat span{padding:.35rem .8rem;border-radius:999px;font-weight:800;font-size:.8rem;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18)}
.fx-card{display:grid;grid-template-columns:auto 1fr;gap:1rem;align-items:center;padding:1.1rem;margin-bottom:1.1rem;border-radius:24px;background:radial-gradient(circle at 0 0,rgba(74,222,128,.22),transparent 55%),radial-gradient(circle at 100% 100%,rgba(168,85,247,.28),transparent 55%),#07101f}
.fx-card .fx-av{animation:fxfloat 3s ease-in-out infinite}
.fx-card h2{margin:0;font-size:1.6rem;line-height:1.05;text-transform:uppercase;overflow-wrap:anywhere}
.fx-badge{display:inline-block;margin:.35rem .3rem 0 0;padding:.18rem .65rem;border-radius:999px;font-size:.72rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase;border:1px solid}
.fx-badge.ok{color:#86EFAC;border-color:#4ADE80;background:rgba(74,222,128,.14)}
.fx-badge.wait{color:#fde047;border-color:#facc15;background:rgba(250,204,21,.13)}
.fx-badge.fire{color:#fdba74;border-color:#fb923c;background:rgba(251,146,60,.14)}
.fx-wal{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:.8rem;flex-wrap:wrap;padding:.8rem 1rem;border-radius:18px;background:rgba(0,0,0,.35);border:1px solid rgba(250,204,21,.4)}
.fx-wal .big{font-size:2.3rem;font-weight:900;line-height:1;color:#fde047;text-shadow:0 0 18px rgba(250,204,21,.6)}
.fx-wal .big small{font-size:.75rem;letter-spacing:.14em;color:#fcd34d;margin-left:.3rem}
.fx-daily{width:auto;padding:.7rem 1.1rem}
.fx-btn.gold{background:linear-gradient(90deg,#fde047,#f97316);color:#1a0d00;box-shadow:0 0 22px rgba(250,204,21,.6),0 4px 0 #92400e;animation:fxfloat 1.6s ease-in-out infinite}
.fx-tabs2{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-bottom:1rem}
.fx-tabs2 button{font-family:inherit;padding:.8rem .4rem;border-radius:16px;border:2px solid rgba(255,255,255,.2);background:#0b1220;color:#E8F5EC;font-weight:900;cursor:pointer;line-height:1.2;text-transform:none;letter-spacing:0;box-shadow:none}
.fx-tabs2 button small{display:block;font-weight:600;color:#9ABBA5;font-size:.72rem}
.fx-tabs2 button.on{border-color:#4ADE80;background:rgba(74,222,128,.16);box-shadow:0 0 18px rgba(74,222,128,.4)}
.fx-form label{display:block;font-weight:800;font-size:.85rem;margin-top:.15rem}
.fx-form label small{font-weight:600;color:var(--soft)}
.fx-form .two{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
@media(max-width:520px){.fx-form .two{grid-template-columns:1fr}.fx-cta{grid-template-columns:1fr}}
.fx-hint{margin:-.35rem 0 .7rem;color:var(--soft);font-size:.78rem}
.fx-avs{display:grid;grid-template-columns:repeat(6,1fr);gap:.4rem;margin:.3rem 0 .8rem}
.fx-avp{display:grid;place-items:center;aspect-ratio:1;border-radius:14px;font-size:1.5rem;cursor:pointer;background:#0b1220;border:2px solid rgba(255,255,255,.15)}
.fx .fx-avp input{display:none}
.fx-avp.on{border-color:#4ADE80;background:rgba(74,222,128,.18);box-shadow:0 0 14px rgba(74,222,128,.55)}
.fx-note{padding:.75rem .9rem;border-radius:16px;margin-bottom:1rem;font-size:.9rem;border:2px solid #facc15;background:rgba(250,204,21,.1)}
.fx-mc{position:relative;display:grid;gap:.6rem;padding:1rem;margin-bottom:.9rem;border-radius:22px;background:#07101f}
.fx-mc .fx-vs{font-size:1.15rem}
.fx-store{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem}
@media(max-width:520px){.fx-store{grid-template-columns:1fr}}
.fx-tile{position:relative;padding:.9rem .6rem;border-radius:18px;text-align:center;background:rgba(0,0,0,.35);border:2px dashed rgba(250,204,21,.5);font-weight:900}
.fx-tile span{display:block;font-size:1.8rem;filter:grayscale(.4)}
.fx-tile small{display:block;margin-top:.3rem;font-size:.68rem;letter-spacing:.12em;color:#fde047}
.fx-earn{display:grid;gap:.45rem;margin:0;padding:0;list-style:none}
.fx-earn li{display:flex;justify-content:space-between;gap:.6rem;padding:.5rem .7rem;border-radius:12px;background:rgba(255,255,255,.05)}
.fx-earn b{color:#fde047;white-space:nowrap}
.fx-pl{display:flex;align-items:center;gap:.55rem;font-weight:800}
.fx-log{display:flex;justify-content:space-between;gap:.6rem;padding:.55rem 0;border-top:1px solid rgba(255,255,255,.1)}
.fx-log b.p{color:#86EFAC}.fx-log b.m{color:#fca5a5}
.fx-log small{display:block;color:var(--soft)}
.fx-tbl select,.fx select{width:100%;box-sizing:border-box;padding:.7rem;border-radius:12px;border:2px solid rgba(255,255,255,.2);background:#0b1220;color:#fff;font-size:1rem;margin:.2rem 0 .6rem}
.fx-sm{width:auto;padding:.45rem .8rem;font-size:.75rem}
`;
export default function FantasyStyles() { return <style>{CSS}</style>; }
