'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';

// Hindi / English switch. Remembers the choice in a cookie.
export function LangToggle({ lang }) {
  const router = useRouter();
  const set = (l) => {
    try { document.cookie = `gzlang=${l}; path=/; max-age=31536000; samesite=lax`; } catch {}
    router.refresh();
  };
  return (
    <div className="kh-lang" role="group" aria-label="Language">
      <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => set('en')}>English</button>
      <button type="button" className={lang === 'hi' ? 'on' : ''} onClick={() => set('hi')}>हिन्दी</button>
    </div>
  );
}

// When the bottom of the feed scrolls into view, ask for the next batch of stories.
export function LoadMore({ n, step, total, label }) {
  const ref = useRef(null);
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [busy, setBusy] = useState(false);
  const go = () => {
    if (busy) return;
    setBusy(true);
    const q = new URLSearchParams(sp.toString());
    q.set('n', String(n + step));
    router.replace(`${path}?${q.toString()}`, { scroll: false });
  };
  useEffect(() => { setBusy(false); }, [n]);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) go(); }, { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  });
  if (n >= total) return null;
  return <div ref={ref} className="kh-more"><button type="button" className="btn btn-line" onClick={go}>{busy ? '…' : label}</button></div>;
}

export function ShareBtn({ title, path, label, copied }) {
  const [ok, setOk] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    try { if (navigator.share) { await navigator.share({ title, text: title, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 2200); } catch {}
  };
  return <button type="button" onClick={share}>{ok ? copied : label}</button>;
}
