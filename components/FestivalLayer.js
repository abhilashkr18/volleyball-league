'use client';
import { useEffect, useState } from 'react';

// Thin festival banner + falling emojis + festival colours on the header line.
export default function FestivalLayer({ id, emoji, text, sub, phase, c1, c2, c3, particles }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem('gzfest-' + id)) setHidden(true); } catch {}
  }, [id]);
  function close() {
    setHidden(true);
    try { localStorage.setItem('gzfest-' + id, '1'); } catch {}
  }
  const grad = `linear-gradient(90deg,${c1},${c2},${c3},${c1})`;
  const css = `
.top:after{background:${grad}!important;background-size:200% 100%!important}
.hm-mq{background:${grad}!important}
@keyframes fzSheen{to{background-position:200% 0}}
@keyframes fzFall{0%{transform:translate3d(0,-8vh,0) rotate(0deg);opacity:0}8%{opacity:.95}92%{opacity:.9}100%{transform:translate3d(var(--dx,20px),108vh,0) rotate(360deg);opacity:0}}
.fz-bar{position:relative;display:flex;align-items:center;justify-content:center;gap:.6rem;padding:.5rem 2.6rem .5rem 1rem;text-align:center;color:#fff;background:${grad};background-size:200% 100%;animation:fzSheen 9s linear infinite;border-bottom:2px solid rgba(0,0,0,.35);text-shadow:0 2px 0 rgba(0,0,0,.55);box-shadow:0 6px 20px -8px ${c1}}
.fz-bar b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(1rem,4.2vw,1.35rem);letter-spacing:.04em;text-transform:uppercase;line-height:1.15}
.fz-bar small{display:block;font-size:.74rem;opacity:.95;letter-spacing:.02em;text-transform:none;font-weight:700}
.fz-bar .fz-e{font-size:1.35rem;line-height:1}
.fz-x{position:absolute;right:.55rem;top:50%;transform:translateY(-50%);width:1.9rem;height:1.9rem;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(0,0,0,.35);color:#fff;font-size:.9rem;line-height:1;box-shadow:none;cursor:pointer}
.fz-rain{position:fixed;inset:0;z-index:15;pointer-events:none;overflow:hidden}
.fz-rain span{position:absolute;top:0;font-size:1.3rem;line-height:1;animation:fzFall linear infinite;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5));will-change:transform}
@media(prefers-reduced-motion:reduce){.fz-bar{animation:none}.fz-rain{display:none}}
`;
  const drops = [];
  if (particles && phase === 'on' && !hidden) {
    for (let i = 0; i < 12; i++) {
      drops.push(<span key={i} style={{ left: `${(i * 8.3 + (i % 3) * 2) % 98}%`, animationDuration: `${9 + (i * 7) % 8}s`, animationDelay: `-${(i * 5) % 13}s`, '--dx': `${(i % 2 ? 1 : -1) * (14 + (i * 9) % 40)}px`, fontSize: `${1 + (i % 4) * 0.22}rem` }}>{emoji}</span>);
    }
  }
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {drops.length ? <div className="fz-rain" aria-hidden="true">{drops}</div> : null}
      {!hidden && (
        <div className="fz-bar" role="status">
          <span className="fz-e" aria-hidden="true">{emoji}</span>
          <b>{text}{sub ? <small>{sub}</small> : null}</b>
          <span className="fz-e" aria-hidden="true">{emoji}</span>
          <button type="button" className="fz-x" onClick={close} aria-label="Close festival banner">✕</button>
        </div>
      )}
    </>
  );
}
