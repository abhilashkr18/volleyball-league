// Shared look and texts for the Volunteer pages.
export const ERR = {
  kind: 'Choose V or V+.',
  name: 'Enter your full name (3 to 60 characters).',
  mobile: 'Enter a valid 10 digit mobile number.',
  mobile_used: 'This mobile number is already registered as a volunteer.',
  full: 'All places for this type are full right now. Please ask the admin.',
  busy: 'Too many requests right now. Please try again in a little while.',
  login: 'Wrong ID or PIN.',
  pending: 'The admin has not given you a PIN yet. Please ask the admin, then log in.',
  blocked: 'This profile is blocked. Please contact the admin.',
  locked: 'Too many wrong PINs. Please try again after 15 minutes.',
  inuse: 'This profile is already open on another phone or browser. Log out there first, or ask the admin to log you out.',
  photo: 'That photo could not be saved. Try a smaller picture.',
  auth: 'You are logged out. Please log in again.',
  fail: 'Something went wrong. Please try again.',
};

const CSS = `
body:has(.vl){background:radial-gradient(circle at 0 0,rgba(56,189,248,.18),transparent 42%),radial-gradient(circle at 100% 15%,rgba(244,114,182,.16),transparent 42%),radial-gradient(circle at 50% 100%,rgba(250,204,21,.12),transparent 45%),#05070d}
.vl{color:#EAF2FF;--soft:#9DB2CF;max-width:640px;margin-inline:auto;padding-bottom:3rem}
.vl .muted{color:var(--soft)}
.vl-hero{position:relative;overflow:hidden;text-align:center;padding:1.6rem 1rem 1.3rem;border-radius:28px;margin:.5rem 0 1.1rem;border:2px solid rgba(56,189,248,.6);border-bottom-width:6px;background:linear-gradient(160deg,rgba(14,30,52,.95),rgba(30,12,40,.92))}
.vl-hero:before{content:"";position:absolute;inset:-60%;background:conic-gradient(from 0deg,transparent 0 70%,rgba(56,189,248,.55),rgba(244,114,182,.5),transparent);animation:vlspin 7s linear infinite;opacity:.35}
.vl-hero>*{position:relative}
@keyframes vlspin{to{transform:rotate(360deg)}}
.vl-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(1.9rem,8.5vw,3.1rem);color:#7DD3FC;background:none;-webkit-text-fill-color:#7DD3FC;text-shadow:2px 2px 0 #0c4a6e}
.vl-box{position:relative;border-radius:22px;padding:1rem;margin-bottom:1rem;background:rgba(8,14,26,.74);border:2px solid rgba(255,255,255,.14);border-bottom-width:5px}
.vl-box h3{margin:0 0 .6rem;text-transform:uppercase;letter-spacing:.05em}
.vl-box.b{border-color:rgba(56,189,248,.55)}.vl-box.p{border-color:rgba(244,114,182,.55)}.vl-box.y{border-color:rgba(250,204,21,.55)}.vl-box.g{border-color:rgba(74,222,128,.55)}
.vl-msg{text-align:center;padding:.75rem;border-radius:16px;margin-bottom:1rem;font-weight:800;border:2px solid #4ADE80;background:rgba(74,222,128,.12)}
.vl-msg.bad{border-color:#F43F5E;background:rgba(244,63,94,.13)}
.vl-form label{display:block;font-weight:800;font-size:.85rem;margin-top:.15rem}
.vl-form label small{font-weight:600;color:var(--soft)}
.vl-form input[type=text],.vl-form input[type=tel],.vl-form input[type=password],.vl-form textarea{width:100%;box-sizing:border-box;padding:.75rem;border-radius:12px;border:2px solid rgba(255,255,255,.2);background:#0b1220;color:#fff;font-size:1rem;margin:.2rem 0 .7rem;font-family:inherit}
.vl-form input:focus,.vl-form textarea:focus{outline:0;border-color:#38bdf8;box-shadow:0 0 0 3px rgba(56,189,248,.25)}
.vl-btn{font-family:inherit;display:inline-block;width:100%;box-sizing:border-box;text-align:center;padding:.85rem 1rem;border-radius:14px;border:0;font-weight:900;font-size:.95rem;letter-spacing:.06em;text-transform:uppercase;color:#03121f;cursor:pointer;text-decoration:none;background:linear-gradient(90deg,#38BDF8,#818CF8);box-shadow:0 0 18px rgba(56,189,248,.45),0 4px 0 #0c4a6e}
.vl-btn.alt{background:linear-gradient(90deg,#F472B6,#FB923C);color:#2a0716;box-shadow:0 0 18px rgba(244,114,182,.45),0 4px 0 #831843}
.vl-btn.line{background:transparent;color:#EAF2FF;border:2px solid rgba(255,255,255,.3);box-shadow:none}
.vl-btn[disabled]{opacity:.45;cursor:not-allowed;box-shadow:none}
.vl-kinds{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin:.3rem 0 .9rem}
.vl-kind{position:relative;display:block;cursor:pointer;border-radius:18px;padding:.9rem .6rem;text-align:center;border:2px solid rgba(255,255,255,.2);background:rgba(255,255,255,.04);transition:.15s}
.vl-kind input{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none}
.vl-kind b{display:block;font-size:2.2rem;line-height:1;font-style:italic}
.vl-kind span{display:block;font-size:.78rem;color:var(--soft);margin-top:.35rem;font-weight:700}
.vl-kind em{display:block;margin-top:.4rem;font-style:normal;font-size:.7rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#fde047}
.vl-kind.on.v{border-color:#38bdf8;background:rgba(56,189,248,.15);box-shadow:0 0 22px rgba(56,189,248,.45)}
.vl-kind.on.vp{border-color:#f472b6;background:rgba(244,114,182,.15);box-shadow:0 0 22px rgba(244,114,182,.45)}
.vl-kind.off{opacity:.45;cursor:not-allowed}
.vl-pill{display:inline-flex;align-items:center;gap:.25rem;padding:.2rem .65rem;border-radius:999px;font-weight:900;font-style:italic;font-size:.85rem;border:2px solid #38bdf8;color:#7dd3fc;background:rgba(56,189,248,.12)}
.vl-pill.vp{border-color:#f472b6;color:#f9a8d4;background:rgba(244,114,182,.12)}
.vl-pill small{font-size:.65em}
.vl-av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,#0ea5e9,#a855f7);color:#fff;font-weight:900;border:3px solid rgba(255,255,255,.5)}
.vl-av img{width:100%;height:100%;object-fit:cover}
.vl-id{font-size:2rem;font-weight:900;letter-spacing:.08em;color:#fde047;text-align:center;margin:.3rem 0}
.vl-can{display:grid;gap:.4rem;margin:0;padding:0;list-style:none}
.vl-can li{padding:.5rem .7rem;border-radius:12px;background:rgba(255,255,255,.05)}
.vl-can li:before{content:"✔ ";color:#4ADE80;font-weight:900}
.vl-photo{display:flex;align-items:center;gap:.8rem;margin:.2rem 0 .8rem}
.vl-photo input[type=file]{font-size:.8rem;max-width:12rem}
.vl-links{display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap;margin-top:.4rem;font-size:.9rem}
.vl-links a{color:#7dd3fc}
`;
export default function VolStyles() { return <style>{CSS}</style>; }
