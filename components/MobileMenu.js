'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Fallback list, used only if the navbar links cannot be read from the page.
const FALLBACK = [
  ['/', 'Home'], ['/academy', 'GZ Academy'], ['/auction', 'Auction'], ['/kpl', 'KPL'], ['/tournaments', 'Tournaments'], ['/leaderboard', 'Leaderboard'],
  ['/fantasy', 'Fantasy'], ['/market', 'Market'], ['/about', 'About'], ['/sports', 'Sports'], ['/competitions', 'Competitions'], ['/events', 'Events'],
  ['/ground', 'Ground'], ['/players', 'Players'], ['/gallery', 'Gallery'], ['/videos', 'Videos'], ['/archive', 'Archive'], ['/today', 'Today'],
  ['/search', 'Search'], ['/fund', 'Fund'], ['/arena', 'Arena'],
].map(([href, label]) => ({ href, label }));

const ICONS = [
  ['/auction', '🔨'], ['/kpl', '🏆'], ['/tournaments', '🏟️'], ['/leaderboard', '🥇'], ['/fantasy', '🎯'], ['/market', '📈'], ['/academy', '🎓'],
  ['/about', 'ℹ️'], ['/sports', '🏅'], ['/competitions', '⚔️'], ['/events', '📅'], ['/ground', '🌿'], ['/players', '👥'], ['/gallery', '📸'],
  ['/videos', '🎬'], ['/archive', '📖'], ['/today', '🎉'], ['/search', '🔍'], ['/fund', '💰'], ['/arena', '🎮'], ['/compare', '⚔️'], ['/tv', '📺'],
  ['/volleyball', '🏐'], ['/khabar', '📰'], ['/times', '📰'],
];
const COLORS = ['#22D3EE', '#F472B6', '#FBBF24', '#34D399', '#A78BFA', '#FB923C', '#60A5FA', '#F87171'];
const iconOf = (href, label) => {
  if (href === '/') return '🏠';
  const hit = ICONS.find(([p]) => href === p || href.startsWith(p + '/'));
  if (hit) return hit[1];
  const l = label.toLowerCase();
  if (l.includes('khabar') || l.includes('news')) return '📰';
  if (l.includes('volley')) return '🏐';
  if (l.includes('tv') || l.includes('live')) return '📺';
  if (l.includes('compar')) return '⚔️';
  return '✨';
};
const clean = (s) => String(s || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim();

function readNav() {
  try {
    const seen = new Set(), out = [];
    document.querySelectorAll('header nav.menu a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('/') || seen.has(href)) return;
      const label = clean(a.textContent);
      if (!label) return;
      seen.add(href); out.push({ href, label });
    });
    return out.length >= 5 ? out : FALLBACK;
  } catch (e) { return FALLBACK; }
}

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(FALLBACK);
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return undefined;
    setItems(readNav());
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="mm-root">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <button type="button" className="mm-fab" aria-label="Menu kholo" aria-expanded={open} onClick={() => setOpen(true)}>
        <span /><span /><span />
        <em>MENU</em>
      </button>
      {open && (
        <div className="mm-sheet" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="mm-top">
            <b>GROUND ZERO <i>MURI</i></b>
            <button type="button" className="mm-x" aria-label="Band karo" onClick={() => setOpen(false)}>✕</button>
          </div>
          <p className="mm-sub">Kahan jaana hai? Kisi bhi tab par tap karo 👇</p>
          <div className="mm-grid">
            {items.map((it, i) => {
              const on = it.href === '/' ? path === '/' : path === it.href || path.startsWith(it.href + '/');
              return (
                <Link key={it.href} href={it.href} className={`mm-t${on ? ' on' : ''}`} style={{ '--c': COLORS[i % COLORS.length] }} onClick={() => setOpen(false)}>
                  <span className="mm-ic" aria-hidden="true">{iconOf(it.href, it.label)}</span>
                  <span className="mm-lb">{it.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Shown only on phone-width screens. Phones with "Desktop site" ON (or laptops) report a wide screen, so nothing shows there.
const CSS = `
.mm-root{display:none}
@media (max-width:820px){
.mm-root{display:block}
.mm-fab{position:fixed;right:14px;bottom:18px;z-index:9990;width:64px;height:64px;border-radius:20px;border:2.5px solid #22D3EE;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:0;
 background:linear-gradient(145deg,#1b0b3a,#071a3a);box-shadow:0 0 0 3px rgba(34,211,238,.18),0 8px 0 #0a1230,0 12px 28px rgba(34,211,238,.45);transform:rotate(-3deg);animation:mmPulse 2.6s ease-in-out infinite}
.mm-fab span{display:block;width:30px;height:4px;border-radius:3px;background:linear-gradient(90deg,#22D3EE,#F472B6)}
.mm-fab em{font-style:normal;font-family:var(--font-head),Impact,sans-serif;font-size:.62rem;letter-spacing:.14em;color:#E0F2FE;margin-top:1px}
.mm-fab:active{transform:rotate(-3deg) translateY(4px);box-shadow:0 3px 0 #0a1230,0 6px 18px rgba(34,211,238,.4)}
@keyframes mmPulse{0%,100%{box-shadow:0 0 0 3px rgba(34,211,238,.18),0 8px 0 #0a1230,0 12px 28px rgba(34,211,238,.4)}50%{box-shadow:0 0 0 8px rgba(244,114,182,.14),0 8px 0 #0a1230,0 12px 38px rgba(244,114,182,.55)}}
.mm-sheet{position:fixed;inset:0;z-index:9999;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px 14px 40px;
 background:radial-gradient(900px 500px at 100% 0,rgba(236,72,153,.28),transparent 60%),radial-gradient(800px 500px at 0 100%,rgba(34,211,238,.25),transparent 60%),#050816;animation:mmIn .22s ease-out}
@keyframes mmIn{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}
.mm-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.mm-top b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.7rem;letter-spacing:.04em;color:#fff;text-shadow:0 0 18px #22D3EE}
.mm-top i{font-style:normal;color:#F472B6;text-shadow:0 0 18px #F472B6}
.mm-x{width:48px;height:48px;border-radius:14px;border:2px solid #F472B6;background:#14061f;color:#fff;font-size:1.3rem;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #2a0a3a}
.mm-sub{margin:.5rem 0 1rem;color:#9FB4D0;font-size:.9rem;font-weight:600}
.mm-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mm-t{position:relative;display:flex;align-items:center;gap:10px;min-height:68px;padding:10px 12px;border-radius:16px;text-decoration:none;color:#fff;
 background:linear-gradient(150deg,color-mix(in srgb,var(--c) 22%,#0a0f24),#080b1c);border:2px solid var(--c);
 box-shadow:0 5px 0 color-mix(in srgb,var(--c) 40%,#000),0 8px 22px color-mix(in srgb,var(--c) 28%,transparent);transform:skewX(-3deg)}
.mm-t:active{transform:skewX(-3deg) translateY(4px);box-shadow:0 1px 0 color-mix(in srgb,var(--c) 40%,#000)}
.mm-t.on{background:linear-gradient(150deg,var(--c),color-mix(in srgb,var(--c) 40%,#000));color:#05060c}
.mm-ic{font-size:1.6rem;line-height:1;flex:0 0 auto;transform:skewX(3deg)}
.mm-lb{font-family:var(--font-head),Impact,sans-serif;font-size:.98rem;letter-spacing:.02em;text-transform:uppercase;line-height:1.1;transform:skewX(3deg);overflow-wrap:break-word;min-width:0}
}
@media (max-width:820px) and (prefers-reduced-motion:reduce){.mm-fab,.mm-sheet{animation:none}}
`;
