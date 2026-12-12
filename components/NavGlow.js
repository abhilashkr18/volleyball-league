// Neon "moving light" border for chosen main-menu tabs (same look as Compare, Fund and Arena).
// To give another tab this look, add one line to TABS: [href, main colour, second colour, third colour].
const TABS = [
  ['/gallery', '#2bff88', '#22d3ee', '#c77dff'],
  ['/players', '#f472b6', '#c77dff', '#22d3ee'],
  ['/archive', '#22d3ee', '#3b82f6', '#f472b6'],
];

const rules = TABS.map(([href, c, c2, c3], i) => `
nav.menu a[href="${href}"]{--c:${c};--c2:${c2};--c3:${c3};animation-delay:${(-i * 0.7).toFixed(1)}s}
nav.menu a[href="${href}"]::before{animation-delay:${(-i * 1.1).toFixed(1)}s}`).join('');

const CSS = `
@property --nvg{syntax:'<angle>';inherits:false;initial-value:0deg}
${TABS.map(([h]) => `nav.menu a[href="${h}"]`).join(',')}{position:relative;isolation:isolate;border:0;padding:.7rem 1.2rem;color:var(--c);font-weight:900;letter-spacing:.05em;text-shadow:0 0 12px var(--c),0 0 3px var(--c);background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.3) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(180deg,#171726,#07070d);box-shadow:0 0 14px color-mix(in srgb,var(--c) 55%,transparent);animation:nvPulse 2.2s ease-in-out infinite,nvShine 3.2s ease-in-out infinite}
${TABS.map(([h]) => `nav.menu a[href="${h}"]::before`).join(',')}{content:"";position:absolute;inset:-3.5px;border-radius:15px;padding:3.5px;z-index:-1;background:conic-gradient(from var(--nvg),var(--c),var(--c2),var(--c3),var(--c));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:nvSpin 3s linear infinite}
${TABS.map(([h]) => `nav.menu a[href="${h}"]:hover`).join(',')}{color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 35%,#171726),#07070d);transform:translateY(-2px) scale(1.06)}
${TABS.map(([h]) => `nav.menu a[href="${h}"]:hover::before`).join(',')}{animation-duration:1.1s}
${rules}
@keyframes nvSpin{to{--nvg:360deg}}
@keyframes nvPulse{0%,100%{box-shadow:0 0 8px color-mix(in srgb,var(--c) 40%,transparent)}50%{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 18%,transparent),0 0 26px color-mix(in srgb,var(--c) 90%,transparent)}}
@keyframes nvShine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@media (prefers-reduced-motion:reduce){${TABS.map(([h]) => `nav.menu a[href="${h}"],nav.menu a[href="${h}"]::before`).join(',')}{animation:none}}
`;

export default function NavGlow() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
