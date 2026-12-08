'use client';
import { useEffect, useRef } from 'react';

// 3D tilt + glare that follows the finger or mouse.
// mode="vars" only sets CSS variables (--mx --my) so children can do their own parallax.
export default function Tilt({ as: Tag = 'div', mode = 'tilt', max = 10, className = '', style, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return undefined;
    let raf = 0;
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const set = (x, y) => {
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
      el.style.setProperty('--gx', ((x + 1) * 50).toFixed(1) + '%');
      el.style.setProperty('--gy', ((y + 1) * 50).toFixed(1) + '%');
      if (mode === 'tilt') {
        el.style.setProperty('--rx', (-y * max).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
      }
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      const y = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => set(x, y));
    };
    const enter = () => el.classList.add('tilting');
    const leave = () => { el.classList.remove('tilting'); cancelAnimationFrame(raf); set(0, 0); };
    const tiltDev = (e) => {
      if (e.gamma == null) return;
      set(clamp(e.gamma / 30), clamp(((e.beta || 0) - 45) / 30));
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointercancel', leave);
    if (mode === 'vars') window.addEventListener('deviceorientation', tiltDev);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointercancel', leave);
      window.removeEventListener('deviceorientation', tiltDev);
    };
  }, [mode, max]);
  return (
    <Tag ref={ref} className={`${mode === 'tilt' ? 'tilt ' : ''}${className}`} style={style} {...rest}>
      {children}
    </Tag>
  );
}
