'use client';
import { useEffect, useState } from 'react';
import Avatar from '@/components/Avatar';
import Link from 'next/link';

function Cup() {
  return (
    <svg viewBox="0 0 200 260" className="cup-svg" aria-hidden="true">
      <defs>
        <linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor="#8A5A00" /><stop offset=".3" stopColor="#FFE27A" /><stop offset=".55" stopColor="#F5B820" /><stop offset="1" stopColor="#7A4A00" /></linearGradient>
        <linearGradient id="gd" x1="0" x2="1"><stop offset="0" stopColor="#2A1A00" /><stop offset=".5" stopColor="#5A3A00" /><stop offset="1" stopColor="#1A0F00" /></linearGradient>
      </defs>
      <path d="M45 40 C5 40 5 105 55 118" fill="none" stroke="url(#gg)" strokeWidth="11" strokeLinecap="round" />
      <path d="M155 40 C195 40 195 105 145 118" fill="none" stroke="url(#gg)" strokeWidth="11" strokeLinecap="round" />
      <path d="M40 28 H160 C160 100 140 138 112 150 H88 C60 138 40 100 40 28Z" fill="url(#gg)" />
      <path d="M62 36 C62 90 76 124 96 140" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="100" cy="28" rx="60" ry="9" fill="#FFE9A0" />
      <rect x="90" y="150" width="20" height="42" fill="url(#gg)" />
      <ellipse cx="100" cy="150" rx="15" ry="6" fill="#FFE27A" />
      <path d="M62 192 H138 L150 212 H50Z" fill="url(#gg)" />
      <rect x="40" y="212" width="120" height="30" rx="5" fill="url(#gd)" stroke="#F5B820" strokeWidth="2" />
      <path d="M100 54 l7 15 17 2 -12 12 3 17 -15 -8 -15 8 3 -17 -12 -12 17 -2z" fill="#FFF4C2" opacity=".9" />
    </svg>
  );
}

export default function TrophyRoom({ items, isAdmin }) {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  const t = open != null ? items[open] : null;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="tr-room">
        <div className="tr-spot" />
        <header className="tr-hero">
          <small>GROUND ZERO MURI</small>
          <h1>Trophy <b>Room</b></h1>
          <p>{items.length} trophies · every champion who made history</p>
          {isAdmin && <Link className="tr-adm" href="/admin/trophies">+ Manage trophies</Link>}
        </header>
        {items.length === 0 && <p className="tr-empty">No trophies yet. Add the first one from admin.</p>}
        <div className="tr-grid">
          {items.map((it, i) => (
            <button key={it.id} className="tr-cell" style={{ '--d': `${(i % 6) * -1.1}s` }} onClick={() => setOpen(i)}>
              <div className="tr-stage"><div className="tr-cup"><Cup /></div><i className="tr-glow" /></div>
              <div className="tr-plaque">
                <b>{it.title}</b>
                {it.winner && <span>🏆 {it.winner}</span>}
                {it.year && <em>{it.year}</em>}
              </div>
              <div className="tr-shelf" />
            </button>
          ))}
        </div>
      </div>
      {t && (
        <div className="tr-modal" onClick={() => setOpen(null)}>
          <div className="tr-card" onClick={(e) => e.stopPropagation()}>
            <button className="tr-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
            {t.img ? <Avatar thumb="md" src={t.img} alt={t.title} /> : <div className="tr-mcup"><Cup /></div>}
            <small>{t.year || 'CHAMPIONS'}</small>
            <h2>{t.title}</h2>
            {t.winner && <div className="tr-row"><span>Winner</span><b>🏆 {t.winner}</b></div>}
            {t.runner_up && <div className="tr-row"><span>Runner-up</span><b>🥈 {t.runner_up}</b></div>}
            {t.desc && <p>{t.desc}</p>}
            {t.href && <Link className="tr-go" href={t.href}>View full details →</Link>}
          </div>
        </div>
      )}
    </>
  );
}

const CSS = `
.tr-room{position:relative;padding:1.5rem 1rem 3rem;background:radial-gradient(120% 60% at 50% 0%,#3a2a08 0%,#120c03 45%,#050403 100%);overflow:hidden;min-height:80vh}
.tr-spot{position:absolute;left:50%;top:-40px;width:130%;height:560px;transform:translateX(-50%);background:conic-gradient(from 180deg at 50% 0,transparent 160deg,rgba(255,226,122,.22) 180deg,transparent 200deg);filter:blur(14px);pointer-events:none}
.tr-hero{position:relative;text-align:center;padding:1rem 0 1.6rem}
.tr-hero small{letter-spacing:.5em;color:#F5B820;font-weight:800;font-size:.72rem}
.tr-hero h1{font-family:var(--font-head,Anton),Impact,sans-serif;font-weight:400;font-size:clamp(3rem,13vw,6rem);line-height:1;margin:.3rem 0;text-transform:uppercase;color:#fff;text-shadow:0 1px 0 #d9a400,0 2px 0 #b98700,0 3px 0 #8f6700,0 4px 0 #6b4c00,0 10px 24px rgba(245,184,32,.55)}
.tr-hero h1 b{font-weight:400;background:linear-gradient(180deg,#FFF1B0,#F5B820 55%,#B87900);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #6b4c00)}
.tr-hero p{color:#d8c89a;margin:0}
.tr-adm{display:inline-block;margin-top:.9rem;padding:.5rem 1.1rem;border-radius:999px;background:linear-gradient(180deg,#FFD84D,#F5B820);color:#1a1200;font-weight:800;text-decoration:none;box-shadow:0 4px 0 #8f6700}
.tr-empty{text-align:center;color:#bba}
.tr-grid{position:relative;display:grid;grid-template-columns:repeat(2,1fr);gap:1.6rem .8rem;max-width:980px;margin:0 auto;perspective:1100px}
@media(min-width:700px){.tr-grid{grid-template-columns:repeat(3,1fr);gap:2.2rem 1.2rem}}
.tr-cell{all:unset;cursor:pointer;display:block;position:relative;text-align:center;-webkit-tap-highlight-color:transparent}
.tr-stage{position:relative;height:210px;display:grid;place-items:end center}
.tr-cup{width:130px;transform-style:preserve-3d;animation:trSwing 6s ease-in-out infinite;animation-delay:var(--d);filter:drop-shadow(0 14px 18px rgba(0,0,0,.7)) drop-shadow(0 0 18px rgba(245,184,32,.35));transition:transform .3s}
.tr-cell:hover .tr-cup,.tr-cell:focus-visible .tr-cup{animation-play-state:paused;transform:scale(1.1) rotateY(0)}
@keyframes trSwing{0%,100%{transform:rotateY(-26deg)}50%{transform:rotateY(26deg)}}
.tr-cup svg,.cup-svg{width:100%;display:block;animation:trShine 3.2s ease-in-out infinite;animation-delay:var(--d)}
@keyframes trShine{0%,100%{filter:brightness(1)}50%{filter:brightness(1.3)}}
.tr-glow{position:absolute;bottom:-8px;left:50%;width:150px;height:30px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(245,184,32,.55),transparent);filter:blur(4px)}
.tr-plaque{min-height:84px;margin:.5rem auto 0;max-width:210px;padding:.55rem .6rem;border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(245,184,32,.45);backdrop-filter:blur(6px);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 8px 20px rgba(0,0,0,.5)}
.tr-plaque b{display:block;font-family:var(--font-head,Anton),Impact,sans-serif;font-weight:400;letter-spacing:.04em;font-size:1.05rem;text-transform:uppercase;color:#fff}
.tr-plaque span{display:block;color:#F5B820;font-weight:700;font-size:.82rem;margin-top:2px}
.tr-plaque em{display:block;font-style:normal;color:#b9a97a;font-size:.72rem;letter-spacing:.2em;margin-top:2px}
.tr-shelf{height:12px;margin:.7rem 0 0;border-radius:4px;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.07));box-shadow:0 10px 18px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.12)}
.tr-modal{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.78);backdrop-filter:blur(8px);display:grid;place-items:center;padding:1rem;animation:trFade .25s}
@keyframes trFade{from{opacity:0}to{opacity:1}}
.tr-card{position:relative;width:100%;max-width:420px;max-height:92vh;overflow:auto;text-align:center;padding:1.4rem 1.2rem 1.5rem;border-radius:22px;background:linear-gradient(160deg,#2a2008,#0d0a04);border:2px solid #F5B820;box-shadow:0 0 0 6px rgba(245,184,32,.12),0 30px 80px rgba(0,0,0,.8);animation:trPop .35s cubic-bezier(.2,1.4,.4,1)}
@keyframes trPop{from{transform:scale(.8) rotateX(18deg);opacity:0}to{transform:none;opacity:1}}
.tr-card img{width:100%;max-height:300px;object-fit:cover;border-radius:14px;margin-bottom:.8rem}
.tr-mcup{width:150px;margin:0 auto .6rem;filter:drop-shadow(0 0 22px rgba(245,184,32,.6))}
.tr-card small{color:#F5B820;letter-spacing:.4em;font-weight:800;font-size:.72rem}
.tr-card h2{font-family:var(--font-head,Anton),Impact,sans-serif;font-weight:400;font-size:2rem;margin:.2rem 0 .8rem;text-transform:uppercase;color:#fff;text-shadow:0 3px 0 #6b4c00}
.tr-row{display:flex;justify-content:space-between;gap:1rem;padding:.55rem .8rem;margin:.3rem 0;border-radius:10px;background:rgba(255,255,255,.06)}
.tr-row span{color:#b9a97a}.tr-row b{color:#fff;text-align:right}
.tr-card p{color:#d8c89a;line-height:1.5}
.tr-go{display:inline-block;margin-top:.6rem;padding:.55rem 1.2rem;border-radius:999px;background:linear-gradient(180deg,#FFD84D,#F5B820);color:#1a1200;font-weight:800;text-decoration:none;box-shadow:0 4px 0 #8f6700}
.tr-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:1px solid #F5B820;background:#000;color:#F5B820;font-size:1rem;cursor:pointer}
`;
