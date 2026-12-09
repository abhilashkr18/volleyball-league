'use client';
import { useEffect } from 'react';

// Stats count up from 0 when they scroll into view (or when a sport tab opens).
const TARGETS = '.pf .pf-card b, .pf .pf-fact b, .ovr .ovr-num span, .ovr .ovr-a b';

function formatLike(original, value) {
  if (!original.includes(',')) return String(value);
  const inr = value.toLocaleString('en-IN');
  return original === Number(original.replace(/,/g, '')).toLocaleString('en-IN') ? inr : value.toLocaleString('en-US');
}

export default function ProfileCountUp() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const run = (el) => {
      const original = el.textContent.trim();
      const target = Number(original.replace(/,/g, ''));
      const ring = el.closest('.ovr-num');
      const start = performance.now();
      const ms = target > 999 ? 1600 : 1100;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / ms);
        const v = Math.round(target * (1 - (1 - t) ** 3));
        el.textContent = t < 1 ? formatLike(original, v) : original;
        if (ring) ring.style.setProperty('--p', t < 1 ? v : target);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll(TARGETS).forEach((el) => {
      const txt = el.textContent.trim();
      if (/^\d[\d,]*$/.test(txt) && Number(txt.replace(/,/g, '')) > 0) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return null;
}
