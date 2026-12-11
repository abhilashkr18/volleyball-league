import Link from 'next/link';

// Title-bar tab for TV Mode: red broadcast-style button with a LIVE dot.
export default function TvNav() {
  return (
    <>
      <style>{CSS}</style>
      <Link href="/tv" className="tvnav"><span className="tvnav-dot" aria-hidden="true" />TV Mode</Link>
    </>
  );
}
const CSS = `
.menu a.tvnav{display:inline-flex;align-items:center;gap:.5rem;font-family:var(--font-head),Impact,sans-serif!important;font-weight:400!important;font-size:1.15rem!important;letter-spacing:.14em;text-transform:uppercase;padding:.55rem 1.3rem;border-radius:10px;color:#fff!important;border:2px solid #ff8a8a;border-bottom:5px solid #7a0c14;background:linear-gradient(180deg,#ff4b4b 0%,#d3121f 55%,#8e0b15 100%)!important;text-shadow:0 1px 0 rgba(0,0,0,.45);box-shadow:0 0 16px rgba(255,59,59,.55),0 5px 14px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.4);animation:tvnavGlow 2.4s ease-in-out infinite}
.menu a.tvnav:before{content:"📺";font-size:1.1em}
.menu a.tvnav:hover,.menu a.tvnav:active{background:linear-gradient(180deg,#ff7a7a,#ee2a2a 55%,#a3101b)!important;transform:translateY(-3px) scale(1.05);box-shadow:0 0 28px rgba(255,59,59,.95),0 8px 18px rgba(0,0,0,.6)}
.tvnav-dot{width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 8px #fff;animation:tvnavBlink 1s infinite}
@keyframes tvnavBlink{50%{opacity:.2}}
@keyframes tvnavGlow{0%,100%{box-shadow:0 0 10px rgba(255,59,59,.4),0 5px 14px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.4)}50%{box-shadow:0 0 26px rgba(255,59,59,.9),0 5px 14px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.4)}}
@media (prefers-reduced-motion:reduce){.menu a.tvnav,.tvnav-dot{animation:none}}
`;
