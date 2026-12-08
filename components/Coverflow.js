'use client';
import { Children, useEffect, useRef } from 'react';

// Horizontal 3D carousel: the card in the middle faces you, the others turn away.
export default function Coverflow({ children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const update = () => {
      const mid = el.scrollLeft + el.clientWidth / 2;
      Array.from(el.children).forEach((it) => {
        const d = (it.offsetLeft + it.offsetWidth / 2 - mid) / it.offsetWidth;
        const c = Math.max(-2.2, Math.min(2.2, d));
        it.style.setProperty('--d', c.toFixed(3));
        it.style.setProperty('--a', Math.abs(c).toFixed(3));
      });
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return (
    <div ref={ref} className={`cf ${className}`}>
      {Children.map(children, (c) => <div className="cf-i">{c}</div>)}
    </div>
  );
}
