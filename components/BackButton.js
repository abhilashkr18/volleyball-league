'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

// Floating "Back" button on every page except Home, bottom-left where the thumb reaches.
const CSS = `
.bk{position:fixed;left:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:50;display:flex;align-items:center;gap:.5rem;height:52px;padding:0 1.3rem 0 .9rem;border:2px solid #F0ABFC;border-radius:999px;cursor:pointer;font:900 1rem/1 var(--font-body),system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#FDF2F8;background:linear-gradient(135deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 22px rgba(168,85,247,.6),0 5px 0 #4C1D95,0 10px 24px rgba(2,6,23,.6);animation:bkGlow 2.4s ease-in-out infinite;-webkit-tap-highlight-color:transparent;transition:transform .15s}
.bk:active{transform:scale(.93)}
.bk svg{width:26px;height:26px;flex:none;filter:drop-shadow(0 0 6px rgba(253,242,248,.8))}
@keyframes bkGlow{0%,100%{box-shadow:0 0 14px rgba(168,85,247,.5),0 5px 0 #4C1D95,0 10px 24px rgba(2,6,23,.6)}50%{box-shadow:0 0 0 4px rgba(244,114,182,.22),0 0 32px rgba(236,72,153,.95),0 5px 0 #4C1D95,0 10px 24px rgba(2,6,23,.6)}}
@media (prefers-reduced-motion:reduce){.bk{animation:none}}
@media print{.bk{display:none}}
`;

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const moves = useRef(0);
  const first = useRef(true);

  // Counts in-app page changes, so Back knows whether there is an earlier page on this site.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    moves.current += 1;
  }, [pathname]);

  if (!pathname || pathname === '/') return null;

  function goBack() {
    let sameSite = false;
    try { sameSite = document.referrer && new URL(document.referrer).origin === window.location.origin; } catch {}
    if (moves.current > 0 || sameSite) router.back();
    else router.push('/');
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <button type="button" className="bk" onClick={goBack} aria-label="Go back">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        Back
      </button>
    </>
  );
}
