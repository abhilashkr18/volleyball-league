import Link from 'next/link';

// Shared tab strip for Leaderboard, Hall of Fame, Awards, Photo Vote, Streaks and Compare.
const TABS = [
  ['/leaderboard', '🏆 Leaderboard', '#22D3EE'],
  ['/hall-of-fame', '👑 Hall of Fame', '#C084FC'],
  ['/awards', '🏅 Awards', '#4ADE80'],
  ['/photo-vote', '📸 Photo Vote', '#F472B6'],
  ['/streaks', '🔥 Streaks', '#FB923C'],
  ['/compare', '⚔️ Compare', '#60A5FA'],
];
const CSS = `
.st-tabs{display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center;margin:.8rem 0 1.8rem;padding:.6rem .5rem 1.2rem}
.st-tabs a{position:relative;display:flex;align-items:center;gap:.5rem;padding:.95rem 1.5rem;border-radius:14px;font-size:1.12rem;font-weight:900;font-style:italic;letter-spacing:.07em;text-transform:uppercase;text-decoration:none;color:var(--c);border:2.5px solid var(--c);border-bottom-width:6px;transform:skewX(-9deg);background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.42) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(160deg,color-mix(in srgb,var(--c) 30%,#061423),color-mix(in srgb,var(--c) 10%,#050B16));transition:transform .2s;animation:st-breathe 1.9s ease-in-out infinite,st-shine 2.8s ease-in-out infinite}
.st-tabs a .t{text-shadow:0 0 14px var(--c),0 0 3px var(--c);animation:st-flicker 4.5s linear infinite}
.st-tabs a .e{font-size:1.5em;line-height:1;text-shadow:none;filter:drop-shadow(0 0 8px var(--c))}
.st-tabs a:nth-child(2){animation-delay:.3s,.45s}.st-tabs a:nth-child(3){animation-delay:.6s,.9s}.st-tabs a:nth-child(4){animation-delay:.9s,1.35s}.st-tabs a:nth-child(5){animation-delay:1.2s,1.8s}.st-tabs a:nth-child(6){animation-delay:1.5s,2.25s}
.st-tabs a:nth-child(2) .t{animation-delay:.7s}.st-tabs a:nth-child(3) .t{animation-delay:1.9s}.st-tabs a:nth-child(4) .t{animation-delay:1.2s}.st-tabs a:nth-child(5) .t{animation-delay:3.1s}.st-tabs a:nth-child(6) .t{animation-delay:2.4s}
.st-tabs a:hover{transform:skewX(-9deg) translateY(-4px) scale(1.07)}
.st-tabs a:active{transform:skewX(-9deg) scale(.94)}
.st-tabs a.on{color:#04121C;transform:skewX(-9deg) translateY(-4px) scale(1.12);z-index:1;background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.55) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(160deg,var(--c),color-mix(in srgb,var(--c) 65%,#050B16));animation:st-pulse 1.2s ease-out infinite,st-shine 2s ease-in-out infinite}
.st-tabs a.on .t{text-shadow:none;animation:none}
.st-tabs a.on:after{content:"";position:absolute;left:50%;bottom:-19px;border:10px solid transparent;border-top:11px solid var(--c);border-bottom:0;transform:translateX(-50%);filter:drop-shadow(0 0 8px var(--c));animation:st-bounce .9s ease-in-out infinite}
@keyframes st-breathe{0%,100%{box-shadow:0 0 0 0 transparent,0 0 10px color-mix(in srgb,var(--c) 40%,transparent)}50%{box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 25%,transparent),0 0 34px color-mix(in srgb,var(--c) 90%,transparent)}}
@keyframes st-pulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--c) 80%,transparent),0 0 30px color-mix(in srgb,var(--c) 70%,transparent)}100%{box-shadow:0 0 0 18px transparent,0 0 44px color-mix(in srgb,var(--c) 90%,transparent)}}
@keyframes st-shine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@keyframes st-flicker{0%,18%,22%,25%,53%,57%,100%{opacity:1}20%,24%,55%{opacity:.35}}
@keyframes st-bounce{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(6px)}}
@media (max-width:480px){.st-tabs{gap:.6rem}.st-tabs a{flex:1 1 calc(50% - .6rem);justify-content:center;padding:.85rem .6rem;font-size:1rem}}
@media (prefers-reduced-motion:reduce){.st-tabs a,.st-tabs a .t,.st-tabs a:after{animation:none!important}}
`;
export default function StatsTabs({ active }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <nav className="st-tabs">
        {TABS.map(([href, label, c]) => {
          const i = label.indexOf(' ');
          return (
            <Link key={href} href={href} className={href === active ? 'on' : ''} style={{ '--c': c }}>
              <span className="e">{label.slice(0, i)}</span>
              <span className="t">{label.slice(i + 1)}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
