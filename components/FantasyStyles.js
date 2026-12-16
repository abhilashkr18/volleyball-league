// Shared look and small texts for the Fantasy League pages.
export const MSG = {
  welcome: ['ok', 'Welcome! Your fantasy account is ready.'],
  back: ['ok', 'Welcome back!'],
  pin: ['bad', 'The PIN must be exactly 4 digits.'],
  name: ['bad', 'Use a name of 3 to 20 characters.'],
  taken: ['bad', 'That name is already taken. Pick another name, or log in if it is yours.'],
  login: ['bad', 'Wrong name or PIN.'],
  locked: ['bad', 'Too many wrong PINs. Please try again after 15 minutes.'],
  fail: ['bad', 'Something went wrong. Please try again.'],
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
`;
export default function FantasyStyles() { return <style>{CSS}</style>; }
