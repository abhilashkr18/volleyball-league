import Link from 'next/link';

// Title-bar tab for Kasigoda Khabar: thick newsprint-style button.
export default function KhabarNav() {
  return (
    <>
      <style>{CSS}</style>
      <Link href="/khabar" className="khnav"><span className="khnav-dot" aria-hidden="true" />Kasigoda Khabar</Link>
    </>
  );
}
const CSS = `
.menu a.khnav{order:-1;display:inline-flex;align-items:center;gap:.5rem;font-family:var(--font-head),Impact,sans-serif!important;font-weight:400!important;font-size:1.2rem!important;letter-spacing:.1em;text-transform:uppercase;padding:.55rem 1.3rem;border-radius:6px;color:#15110b!important;border:2.5px solid #15110b;border-bottom:6px solid #15110b;background:repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 2px,transparent 2px 4px),linear-gradient(180deg,#fbf6e6,#e9dfc4)!important;box-shadow:0 0 0 2px #f3ecda,0 0 20px rgba(243,236,218,.45),0 5px 14px rgba(0,0,0,.55);transform:rotate(-1deg);animation:khnavGlow 2.6s ease-in-out infinite}
.menu a.khnav:before{content:"📰";font-size:1.1em}
.menu a.khnav:hover,.menu a.khnav:active{background:#15110b!important;color:#f3ecda!important;transform:translateY(-3px) rotate(0) scale(1.04)}
.khnav-dot{width:9px;height:9px;border-radius:50%;background:#c1121f;box-shadow:0 0 8px #c1121f;animation:khnavBlink 1.1s infinite}
@keyframes khnavBlink{50%{opacity:.25}}
@keyframes khnavGlow{0%,100%{box-shadow:0 0 0 2px #f3ecda,0 0 12px rgba(243,236,218,.35),0 5px 14px rgba(0,0,0,.55)}50%{box-shadow:0 0 0 2px #f3ecda,0 0 28px rgba(243,236,218,.8),0 5px 14px rgba(0,0,0,.55)}}
@media (prefers-reduced-motion:reduce){.menu a.khnav,.khnav-dot{animation:none}}
`;
