'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Counts a page view (anonymous). Skips admin pages, bots, and phones where the owner switched counting off.
export default function PageTracker() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      if (!pathname || /^\/(admin|api|volunteer\/(score|academy))/.test(pathname)) return;
      if (navigator.webdriver || localStorage.getItem('gz-no-track')) return;
      let vid = localStorage.getItem('gzvid');
      if (!vid || !/^[A-Za-z0-9_-]{12,64}$/.test(vid)) {
        vid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + String(Date.now())).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
        if (vid.length < 12) vid = vid + 'visitorgzm0';
        localStorage.setItem('gzvid', vid);
      }
      const now = Date.now();
      const last = (sessionStorage.getItem('gzlast') || '').split('|');
      if (last[0] === pathname && now - Number(last[1] || 0) < 30000) return; // same page opened again within 30 seconds
      sessionStorage.setItem('gzlast', `${pathname}|${now}`);
      let ref = '';
      try { if (document.referrer) { const h = new URL(document.referrer).hostname; if (h && h !== location.hostname) ref = h.replace(/^www\./, ''); } } catch {}
      const body = JSON.stringify({ vid, path: pathname, ref });
      if (navigator.sendBeacon) navigator.sendBeacon('/api/track', body);
      else fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {});
    } catch {}
  }, [pathname]);
  return null;
}
