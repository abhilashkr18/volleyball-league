import Link from 'next/link';

const TABS = [
  ['/leaderboard', '🏆 Leaderboard', '#F5B820'],
  ['/hall-of-fame', '👑 Hall of Fame', '#A855F7'],
  ['/awards', '🏅 Awards', '#22C55E'],
  ['/photo-vote', '📸 Photo Vote', '#EC4899'],
  ['/streaks', '🔥 Streaks', '#FF6A00'],
  ['/compare', '⚔️ Compare', '#38BDF8'],
];
const CSS = `
.st-tabs{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin:.4rem 0 1.2rem}
.st-tabs a{padding:.6rem 1.2rem;border-radius:12px;font-weight:800;text-decoration:none;color:var(--c);border:1.5px solid var(--c);border-bottom-width:3px;background:linear-gradient(180deg,#1d1d22,#111114)}
.st-tabs a.on,.st-tabs a:hover{background:var(--c);color:#111;box-shadow:0 6px 18px color-mix(in srgb,var(--c) 50%,transparent)}
`;
export default function StatsTabs({ active }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <nav className="st-tabs">
        {TABS.map(([href, label, c]) => <Link key={href} href={href} className={href === active ? 'on' : ''} style={{ '--c': c }}>{label}</Link>)}
      </nav>
    </>
  );
}
