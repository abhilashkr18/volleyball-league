const CSS = `
.au{max-width:1100px;margin:0 auto}
.au-head{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;margin-bottom:.8rem}
.au-head h1{margin:0;font-size:clamp(1.6rem,5vw,2.6rem)}
.au-pill{font-family:var(--font-head);letter-spacing:.08em;font-size:.95rem;padding:.25rem .8rem;border-radius:999px;border:2px solid var(--or);color:var(--or2)}
.au-pill.live{background:#FF2D55;border-color:#FF2D55;color:#fff;animation:auBlink 1.2s ease-in-out infinite}
.au-pill.paused{border-color:#F5B820;color:#F5B820}
.au-pill.completed{border-color:#22C55E;color:#22C55E}
@keyframes auBlink{0%,100%{box-shadow:0 0 0 rgba(255,45,85,0)}50%{box-shadow:0 0 18px rgba(255,45,85,.8)}}
.au-count{display:flex;gap:.5rem;flex-wrap:wrap;margin:0 0 1rem}
.au-count span{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:.3rem .8rem;font-size:.85rem;color:var(--muted)}
.au-count b{color:var(--text);font-family:var(--font-head);font-size:1.15rem;margin-right:.3rem;font-weight:400}
.au-stage{position:relative;background:linear-gradient(160deg,#1a0d06,#0f0f11 55%);border:2px solid var(--orline);border-radius:20px;padding:1.2rem;box-shadow:0 0 40px rgba(255,106,0,.18);overflow:hidden}
.au-stage.hot{border-color:#FF2D55;box-shadow:0 0 50px rgba(255,45,85,.3)}
.au-lotno{position:absolute;top:.8rem;right:1rem;font-family:var(--font-head);color:var(--muted);font-size:.95rem;letter-spacing:.08em}
.au-main{display:grid;grid-template-columns:auto 1fr;gap:1.2rem;align-items:center}
@media(max-width:640px){.au-main{grid-template-columns:1fr;text-align:center;justify-items:center}}
.au-photo{width:170px;height:170px;border-radius:50%;object-fit:cover;border:4px solid var(--or);box-shadow:0 0 34px rgba(255,106,0,.5);background:var(--panel2);display:grid;place-items:center;font-family:var(--font-head);font-size:4rem}
@media(max-width:640px){.au-photo{width:130px;height:130px;font-size:3rem}}
.au-name{font-family:var(--font-head);text-transform:uppercase;font-size:clamp(2rem,7vw,3.6rem);line-height:1;margin:0}
.au-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0}
@media(max-width:640px){.au-tags{justify-content:center}}
.au-tag{font-size:.8rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:.2rem .65rem;border-radius:8px;background:#222228;border:1px solid #3A3A40}
.au-tag.skill{background:rgba(56,189,248,.15);border-color:#38BDF8;color:#9be1ff}
.au-tag.foreign{background:rgba(168,85,247,.15);border-color:#A855F7;color:#d9b3ff}
.au-tag.base{background:rgba(245,184,32,.12);border-color:#F5B820;color:#F5B820}
.au-bidbox{margin-top:1.1rem;display:flex;gap:1rem;flex-wrap:wrap;align-items:center;justify-content:space-between;background:rgba(0,0,0,.4);border:1px solid var(--line);border-radius:16px;padding:.9rem 1.1rem}
.au-bidlab{font-size:.75rem;color:var(--muted);letter-spacing:.12em;text-transform:uppercase}
.au-bid{font-family:var(--font-head);font-size:clamp(2.6rem,11vw,5rem);line-height:1;color:#F5B820;text-shadow:0 0 28px rgba(245,184,32,.55)}
.au-bid.pop{animation:auPop .45s ease}
@keyframes auPop{0%{transform:scale(1.25);color:#fff}100%{transform:scale(1)}}
.au-leader{display:flex;align-items:center;gap:.6rem}
.au-leader b{font-family:var(--font-head);font-size:1.5rem;font-weight:400;text-transform:uppercase}
.au-logo{width:46px;height:46px;border-radius:12px;object-fit:cover;background:var(--panel2);display:grid;place-items:center;font-family:var(--font-head);flex:none;border:1px solid var(--line)}
.au-logo.sm{width:34px;height:34px;border-radius:9px;font-size:.95rem}
.au-banner{margin-top:.9rem;text-align:center;font-family:var(--font-head);text-transform:uppercase;font-size:clamp(1.1rem,4vw,1.6rem);padding:.6rem;border-radius:12px;background:rgba(255,106,0,.14);border:1px dashed var(--or)}
.au-banner.final{background:rgba(255,45,85,.16);border-color:#FF2D55;animation:auBlink 1.2s infinite}
.au-wait{text-align:center;padding:1.6rem .5rem}
.au-wait h2{font-size:clamp(1.8rem,6vw,3rem);margin:.2rem 0}
.au-ticker{margin:.9rem 0 0;display:grid;gap:.3rem}
.au-ticker div{display:flex;justify-content:space-between;font-size:.9rem;padding:.3rem .7rem;background:rgba(255,255,255,.04);border-radius:8px}
.au-ticker div:first-child{background:rgba(245,184,32,.13);font-weight:700}
.au-teams{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:.7rem;margin:1.1rem 0}
.au-team{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:.7rem;display:grid;gap:.45rem;position:relative}
.au-team.turn{border-color:#38BDF8;box-shadow:0 0 22px rgba(56,189,248,.45)}
.au-team.lead{border-color:#F5B820;box-shadow:0 0 22px rgba(245,184,32,.4)}
.au-team .top{display:flex;gap:.6rem;align-items:center}
.au-team .nm{font-weight:800;line-height:1.15}
.au-team .ow{font-size:.78rem;color:var(--muted)}
.au-team .row2{display:flex;justify-content:space-between;font-size:.82rem;color:var(--muted)}
.au-team .row2 b{color:var(--text)}
.au-bar{height:6px;border-radius:99px;background:#26262b;overflow:hidden}
.au-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--or),#F5B820)}
.au-flag{position:absolute;top:.5rem;right:.6rem;font-size:.7rem;font-weight:800;letter-spacing:.06em;padding:.1rem .5rem;border-radius:99px}
.au-flag.t{background:#38BDF8;color:#04202c}
.au-flag.l{background:#F5B820;color:#2a1d00}
.au-flag.p{background:#3A3A40;color:#cfcfd4}
.au-tabs{display:flex;gap:.4rem;flex-wrap:wrap;margin:1.2rem 0 .7rem}
.au-tabs button{background:var(--panel);color:var(--text);border:1px solid var(--line);box-shadow:none;padding:.5rem 1rem;font-size:.9rem}
.au-tabs button.on{background:var(--or);border-color:var(--or);color:#fff}
.au-list{display:grid;gap:.45rem}
.au-item{display:flex;align-items:center;gap:.7rem;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:.5rem .7rem}
.au-item .av{width:42px;height:42px}
.au-item .grow{flex:1;min-width:0}
.au-item .grow b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.au-price{font-family:var(--font-head);color:#F5B820;font-size:1.25rem;white-space:nowrap}
.au-squads{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:.8rem}
.au-sold{position:fixed;inset:0;z-index:80;display:grid;place-items:center;background:rgba(0,0,0,.82);padding:1rem;animation:auFade .25s ease}
@keyframes auFade{from{opacity:0}to{opacity:1}}
.au-sold .card{text-align:center;max-width:560px;width:100%;background:linear-gradient(160deg,#2a0f05,#0f0f11);border:3px solid #F5B820;border-radius:24px;padding:1.6rem 1rem;box-shadow:0 0 80px rgba(245,184,32,.5);animation:auStamp .5s cubic-bezier(.2,1.6,.4,1)}
.au-sold.un .card{border-color:#777;box-shadow:none;background:#141416}
@keyframes auStamp{0%{transform:scale(2.4) rotate(-8deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
.au-sold .big{font-family:var(--font-head);font-size:clamp(3.4rem,16vw,6.5rem);line-height:1;color:#F5B820;text-shadow:0 0 40px rgba(245,184,32,.7);transform:rotate(-4deg)}
.au-sold.un .big{color:#aaa;text-shadow:none}
.au-sold .pn{font-family:var(--font-head);font-size:clamp(1.6rem,6vw,2.6rem);text-transform:uppercase;margin:.5rem 0 0}
.au-sold .pr{font-family:var(--font-head);font-size:clamp(2rem,9vw,3.6rem);color:#fff}
.au-conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.au-conf i{position:absolute;top:-10%;font-style:normal;font-size:1.6rem;animation:auFall 3.4s linear infinite}
@keyframes auFall{to{transform:translateY(120vh) rotate(540deg)}}
.au-conn{font-size:.75rem;color:var(--muted)}
.au-conn.on{color:#22C55E}
/* admin console */
.ac{margin-top:1rem;background:var(--panel);border:2px solid #FF2D55;border-radius:16px;padding:1rem}
.ac h3{margin:0 0 .6rem;color:#FF8aa0}
.ac .row{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin:.5rem 0}
.ac input{max-width:220px;font-size:1.4rem;font-weight:700}
.ac .chip{background:#1b2230;border:1px solid #2c3647;box-shadow:none;padding:.4rem .8rem;font-size:.9rem}
.ac .go{font-size:1.15rem;padding:.8rem 1.6rem}
.ac .sold{background:#22C55E;color:#04200f;box-shadow:0 0 22px rgba(34,197,94,.5)}
.ac .pass{background:#3A3A40;box-shadow:none}
.ac .danger{background:transparent;border:1px solid #FF5C5C;color:#FF9a9a;box-shadow:none}
.ac button:disabled{opacity:.5;cursor:wait}
/* bhaukaal look */
.au-head h1{font-size:clamp(2.2rem,9vw,3.8rem);text-transform:uppercase;text-shadow:0 0 24px rgba(255,106,0,.6)}
.au-count span{font-size:1rem;font-weight:800;border-width:2px}
.au-count b{font-size:1.6rem}
.au-stage{border-width:4px;border-color:var(--or);box-shadow:0 0 40px rgba(255,106,0,.45),inset 0 0 30px rgba(255,106,0,.15)}
.au-stage.hot{border-color:#FF2D55;animation:auNeon 1.6s ease-in-out infinite}
@keyframes auNeon{0%,100%{box-shadow:0 0 16px rgba(255,45,85,.5),inset 0 0 20px rgba(255,45,85,.12)}50%{box-shadow:0 0 46px rgba(255,45,85,.85),inset 0 0 40px rgba(255,45,85,.25)}}
.au-photo{width:200px;height:200px;border-width:6px}
.au-name{font-size:clamp(2.6rem,11vw,4.6rem);text-shadow:0 4px 0 #000,0 0 22px rgba(255,255,255,.3)}
.au-tag{font-size:1rem;border-width:2px;padding:.3rem .8rem}
.au-bidbox{border:3px solid #F5B820;box-shadow:0 0 22px rgba(245,184,32,.35)}
.au-bidlab{font-size:.95rem;font-weight:800;color:#fff}
.au-bid{font-size:clamp(3.8rem,17vw,7rem)}
.au-leader b{font-size:2rem}
.au-banner{font-size:clamp(1.4rem,6vw,2.2rem);border-width:3px}
.au-ticker div{font-size:1.05rem;font-weight:700}
.au-team{border-width:3px}
.au-team .nm{font-size:1.25rem;font-weight:900;text-transform:uppercase}
.au-team .ow{font-size:.95rem;font-weight:700;color:#fff}
.au-team .row2{font-size:1rem;font-weight:700}
.au-team .row2 b{font-size:1.2rem;color:#F5B820}
.au-bar{height:10px}
.au-tabs button{font-size:1.1rem;font-weight:900;border-width:3px;padding:.7rem 1.2rem}
.au-item{border-width:2px}
.au-item .grow b{font-size:1.15rem;font-weight:900}
.au-price{font-size:1.6rem}
.ac .rtm{border:3px solid #A855F7;border-radius:14px;padding:.7rem;box-shadow:0 0 22px rgba(168,85,247,.5)}
@media(max-width:640px){.au-photo{width:170px;height:170px}}
@media(prefers-reduced-motion:reduce){.au-stage.hot{animation:none}}
`;
export default function AuctionStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
