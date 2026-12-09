import Link from 'next/link';

// "Compare" button for the main header menu: neon pink-cyan, glowing and shining like the other special tabs.
const CSS = `
nav.menu a[href="/compare"]{order:-1;--c:#22D3EE;position:relative;color:#67E8F9;font-weight:900;font-style:italic;letter-spacing:.06em;text-transform:uppercase;border:2px solid #22D3EE;border-bottom-width:4px;text-shadow:0 0 12px rgba(34,211,238,.85);background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.42) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(135deg,rgba(236,72,153,.38),rgba(34,211,238,.3));animation:cmpNavGlow 1.8s ease-in-out infinite,cmpNavShine 2.8s ease-in-out infinite}
nav.menu a[href="/compare"]:before{content:"\\2694\\FE0F ";font-style:normal}
nav.menu a[href="/compare"]:hover,nav.menu a[href="/compare"]:active{color:#04121C;text-shadow:none;border-color:#F0ABFC;background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.5) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(135deg,#F472B6,#22D3EE);transform:translateY(-2px) scale(1.05)}
@keyframes cmpNavGlow{0%,100%{box-shadow:0 0 0 0 transparent,0 0 10px rgba(34,211,238,.45)}50%{box-shadow:0 0 0 4px rgba(236,72,153,.22),0 0 26px rgba(34,211,238,.95)}}
@keyframes cmpNavShine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@media (prefers-reduced-motion:reduce){nav.menu a[href="/compare"]{animation:none}}
`;

export default function NavCompare() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href="/compare">Compare</Link>
    </>
  );
}
