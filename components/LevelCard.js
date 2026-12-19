import Link from 'next/link';
import { xpOf, levelOf, badgesOf } from '@/lib/xp';

const fmt = (n) => n.toLocaleString('en-IN');

export const LEVEL_CSS = `
.lv{--c:#f59e0b;margin-top:1rem;padding:1.1rem;border-radius:20px;border:1px solid #ffffff22;position:relative;overflow:hidden;
 background:radial-gradient(80% 90% at 0% 0%,color-mix(in srgb,var(--c) 30%,transparent),transparent 60%),linear-gradient(160deg,#0b0b18,#120c24 60%,#090912);box-shadow:0 18px 44px #0008,0 0 28px color-mix(in srgb,var(--c) 25%,transparent)}
.lv-top{display:flex;gap:1rem;align-items:center;flex-wrap:wrap}
.lv-hex{width:92px;height:104px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:0 0 auto;
 clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:linear-gradient(160deg,var(--c),color-mix(in srgb,var(--c) 35%,#000));box-shadow:0 0 30px var(--c);color:#000;text-align:center;animation:lvg 2.4s ease-in-out infinite alternate}
@keyframes lvg{from{filter:brightness(1)}to{filter:brightness(1.25)}}
.lv-hex small{font-size:.55rem;letter-spacing:.25em;font-weight:900}.lv-hex b{font-size:2.3rem;line-height:1;font-weight:900}
.lv-t{flex:1;min-width:190px}
.lv-t small{letter-spacing:.3em;font-size:.62rem;opacity:.75;font-weight:800}
.lv-t h3{margin:.1rem 0 .3rem;font-size:1.6rem;letter-spacing:.08em;text-transform:uppercase;font-weight:900;color:var(--c);text-shadow:0 0 18px color-mix(in srgb,var(--c) 70%,transparent)}
.lv-bar{height:18px;border-radius:9px;background:#ffffff14;overflow:hidden;border:2px solid #ffffff22;position:relative}
.lv-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff3d00,#ffb300,#fff3a0);box-shadow:0 0 16px #ff8a00;border-radius:7px}
.lv-xp{display:flex;justify-content:space-between;font-size:.78rem;margin-top:.3rem;opacity:.9;font-weight:700}
.lv h4{margin:1.1rem 0 .5rem;font-size:.72rem;letter-spacing:.25em;text-transform:uppercase;opacity:.8}
.lv-b{display:flex;gap:.5rem;flex-wrap:wrap}
.lv-chip{display:inline-flex;gap:.35rem;align-items:center;padding:.35rem .7rem;border-radius:999px;border:2px solid var(--bc);background:color-mix(in srgb,var(--bc) 16%,#000);font-weight:900;font-size:.72rem;letter-spacing:.06em;box-shadow:0 0 12px color-mix(in srgb,var(--bc) 40%,transparent)}
.lv-n{display:grid;gap:.5rem}
.lv-nr{display:grid;grid-template-columns:auto 1fr auto;gap:.6rem;align-items:center;font-size:.78rem}
.lv-nr .m{height:8px;border-radius:4px;background:#ffffff14;overflow:hidden}.lv-nr .m i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#a855f7)}
.lv-src{font-size:.72rem;opacity:.7;margin-top:.8rem}
.lv-link{display:inline-block;margin-top:.8rem}
`;

export default function LevelCard({ career }) {
  const { xp, parts, x } = xpOf(career);
  const L = levelOf(xp);
  const B = badgesOf(x);
  if (xp <= 0) return null;
  return (
    <section className="lv" style={{ '--c': L.c }}>
      <style>{LEVEL_CSS}</style>
      <div className="lv-top">
        <div className="lv-hex"><small>LEVEL</small><b>{L.n}</b></div>
        <div className="lv-t">
          <small>{L.e} PLAYER RANK</small>
          <h3>{L.title}</h3>
          <div className="lv-bar"><i style={{ width: `${Math.max(3, L.pct)}%` }} /></div>
          <div className="lv-xp"><span>{fmt(xp)} XP</span><span>{L.next ? `${fmt(L.toNext)} XP baaki → ${L.next[1]}` : 'MAX LEVEL 👑'}</span></div>
        </div>
      </div>
      {B.have.length > 0 && (<><h4>🏅 Badges</h4><div className="lv-b">{B.have.map((b) => <span key={b.id} className="lv-chip" style={{ '--bc': b.c }}>{b.e} {b.name}</span>)}</div></>)}
      {B.next.length > 0 && (
        <>
          <h4>🎯 Agla goal</h4>
          <div className="lv-n">
            {B.next.map((n) => (
              <div key={n.id} className="lv-nr"><span>{n.e} {n.name}</span><div className="m"><i style={{ width: `${n.pct}%` }} /></div><span>{fmt(n.v)} / {fmt(n.need)}</span></div>
            ))}
          </div>
        </>
      )}
      <div className="lv-src">XP kahan se: {parts.slice(0, 4).map((p) => `${p[0]} ${fmt(p[1])}`).join(' · ')}</div>
      <Link className="btn lv-link" href="/levels">🏅 Sabka Level Leaderboard</Link>
    </section>
  );
}
