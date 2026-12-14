import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Milestones & Streaks | Ground Zero Muri' };

const CSS = `
body:has(.skx){background:radial-gradient(circle at 0 0,rgba(251,146,60,.18),transparent 42%),radial-gradient(circle at 100% 25%,rgba(244,114,182,.16),transparent 42%),radial-gradient(circle at 30% 100%,rgba(168,85,247,.15),transparent 48%),#050B16}
.skx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.sk-hero{position:relative;overflow:hidden;text-align:center;padding:2rem 1rem 1.7rem;border-radius:28px;margin-bottom:1.1rem;border:2px solid rgba(251,146,60,.65);border-bottom-width:6px;background:linear-gradient(115deg,transparent 56%,rgba(244,114,182,.35) 56% 60%,transparent 60% 63%,rgba(251,146,60,.3) 63% 65%,transparent 65%),radial-gradient(circle at 10% 0,rgba(251,146,60,.5),transparent 55%),radial-gradient(circle at 95% 100%,rgba(244,114,182,.42),transparent 55%),repeating-linear-gradient(90deg,rgba(103,232,249,.05) 0 1px,transparent 1px 46px),#061423;box-shadow:0 0 44px rgba(251,146,60,.25)}
.sk-flame{display:block;font-size:2.6rem;line-height:1;animation:sk-flick 1.4s ease-in-out infinite;filter:drop-shadow(0 0 14px #FB923C)}
.sk-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2rem,9vw,3.4rem);color:#FDBA74;background:none;-webkit-text-fill-color:#FDBA74;text-shadow:2px 2px 0 #FB923C,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 22px rgba(2,6,23,.8)}
.sk-hero .muted{color:var(--soft)}
.sk-admin{display:inline-block;margin-top:.8rem}
.sk-tabs{display:flex;gap:.7rem;justify-content:center;margin:.8rem 0 1.2rem;padding:.4rem}
.sk-tabs a{position:relative;padding:.7rem 1.5rem;border-radius:12px;font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:.05em;text-decoration:none;color:var(--ch);border:2px solid var(--ch);border-bottom-width:5px;transform:skewX(-9deg);background:color-mix(in srgb,var(--ch) 13%,#061423);text-shadow:0 0 12px color-mix(in srgb,var(--ch) 70%,transparent);transition:transform .2s}
.sk-tabs a:hover{transform:skewX(-9deg) translateY(-3px)}
.sk-tabs a.on{background:var(--ch);color:var(--ink);text-shadow:none;transform:skewX(-9deg) translateY(-3px) scale(1.07);animation:sk-pulse 1.4s ease-in-out infinite}
.sk-h{display:flex;align-items:center;gap:.7rem;margin:1.8rem 0 .6rem;font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.55rem;color:var(--c);text-shadow:0 0 16px color-mix(in srgb,var(--c) 55%,transparent)}
.sk-h:before{content:"";width:7px;height:1.7rem;border-radius:4px;background:var(--c);box-shadow:0 0 14px var(--c)}
.sk-row{display:flex;align-items:center;gap:.8rem;padding:.7rem .9rem;margin:.5rem 0;border-radius:16px;color:inherit;text-decoration:none;border:1.5px solid color-mix(in srgb,var(--c) 40%,transparent);border-left:6px solid var(--c);background:linear-gradient(100deg,color-mix(in srgb,var(--c) 15%,#081423),#070F1D 72%);transition:transform .2s,box-shadow .2s}
.sk-row:hover{transform:translateX(6px);box-shadow:0 10px 24px -10px color-mix(in srgb,var(--c) 75%,transparent)}
.sk-rk{flex:none;width:1.6rem;text-align:center;font-weight:900;font-size:1.1rem;color:var(--c)}
.sk-row .av{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;background:#0B2236;color:var(--c);display:flex;align-items:center;justify-content:center;font-weight:800;flex:none;border:2px solid var(--c);box-shadow:0 0 14px color-mix(in srgb,var(--c) 55%,transparent)}
.sk-row .n{flex:1;min-width:0}
.sk-row .n b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sk-row .muted{color:var(--soft);font-size:.82rem}
.sk-bar{display:block;height:5px;margin-top:.35rem;border-radius:3px;background:linear-gradient(90deg,var(--c) var(--w),rgba(103,232,249,.12) 0);box-shadow:0 0 8px color-mix(in srgb,var(--c) 40%,transparent)}
.sk-v{flex:none;min-width:3rem;text-align:center;padding:.15rem .6rem;border-radius:12px;font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;color:var(--c);border:1.5px solid color-mix(in srgb,var(--c) 55%,transparent);background:rgba(6,20,35,.8);text-shadow:0 0 14px color-mix(in srgb,var(--c) 65%,transparent)}
.sk-v small{display:block;font-family:var(--font-body),sans-serif;font-size:.55rem;font-weight:800;letter-spacing:.12em;color:var(--soft);text-shadow:none}
.sk-go{color:var(--c);font-size:1.4rem;font-weight:900}
@keyframes sk-flick{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.12) rotate(3deg)}}
@keyframes sk-pulse{0%,100%{box-shadow:0 0 12px color-mix(in srgb,var(--ch) 40%,transparent)}50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--ch) 22%,transparent),0 0 30px color-mix(in srgb,var(--ch) 90%,transparent)}}
@media (prefers-reduced-motion:reduce){.skx *{animation:none!important}}
`;

export default async function Streaks({ searchParams }) {
  const sport = searchParams?.sport === 'volleyball' ? 'volleyball' : 'cricket';
  const color = sport === 'cricket' ? '#4ADE80' : '#FB923C';
  const sb = supabaseServer();
  const [{ data: players }, { data: careers }, { data: isAdmin }] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active'),
    sb.from('player_career').select('player_code,extras'),
    sb.rpc('is_admin'),
  ]);
  const by = new Map((players || []).map((p) => [p.player_code, p]));
  const list = (careers || []).map((c) => ({ p: by.get(c.player_code), e: c.extras?.[sport] })).filter((x) => x.p && x.e);
  const best = [...list].sort((a, b) => b.e.best_win_streak - a.e.best_win_streak).slice(0, 8);
  const hot = [...list].filter((x) => x.e.current_win_streak > 0).sort((a, b) => b.e.current_win_streak - a.e.current_win_streak).slice(0, 8);
  const recent = list.flatMap((x) => (x.e.milestones || []).map(([label, no, date]) => ({ p: x.p, label, no, date })))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.no - a.no)).slice(0, 25);
  const topBest = Math.max(1, ...best.map((x) => x.e.best_win_streak || 0));
  const topHot = Math.max(1, ...hot.map((x) => x.e.current_win_streak || 0));
  const href = (no) => (sport === 'cricket' ? `/archive/${no}` : `/volleyball-archive/${no}`);
  const Av = ({ p }) => (p.photo_url ? <Avatar className="av" src={p.photo_url} alt="" /> : <span className="av">{p.full_name[0]}</span>);
  return (
    <main className="wrap skx" style={{ maxWidth: 760 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/streaks" />
      <section className="sk-hero">
        <span className="sk-flame">🔥</span>
        <h1>🔥 Milestones &amp; Streaks</h1>
        <p className="muted" style={{ margin: 0 }}>Winning runs and big numbers, from the match archive</p>
        {isAdmin && <Link className="btn sk-admin" href={`/admin/streaks?sport=${sport}`}>✏️ Edit streaks</Link>}
      </section>
      <nav className="sk-tabs">
        <Link href="/streaks?sport=cricket" className={sport === 'cricket' ? 'on' : ''} style={{ '--ch': '#4ADE80' }}>🏏 Cricket</Link>
        <Link href="/streaks?sport=volleyball" className={sport === 'volleyball' ? 'on' : ''} style={{ '--ch': '#FB923C' }}>🏐 Volleyball</Link>
      </nav>
      <div className="sk-h" style={{ '--c': color }}>🔥 On a winning run right now</div>
      {hot.length === 0 && <p className="muted">Nobody is on a winning streak at the moment.</p>}
      {hot.map((x, i) => <Link key={x.p.player_code} href={`/players/${x.p.player_code}`} className="sk-row" style={{ '--c': color }}><span className="sk-rk">{i + 1}</span><Av p={x.p} /><span className="n"><b>{x.p.full_name}</b><i className="sk-bar" style={{ '--w': `${Math.round((x.e.current_win_streak / topHot) * 100)}%` }} /></span><span className="sk-v">{x.e.current_win_streak}<small>WINS</small></span></Link>)}
      <div className="sk-h" style={{ '--c': color }}>👑 Longest winning streaks ever</div>
      {best.map((x, i) => <Link key={x.p.player_code} href={`/players/${x.p.player_code}`} className="sk-row" style={{ '--c': color }}><span className="sk-rk">{i + 1}</span><Av p={x.p} /><span className="n"><b>{x.p.full_name}</b>{x.e.best_win_streak_end && <span className="muted">ended {x.e.best_win_streak_end}</span>}<i className="sk-bar" style={{ '--w': `${Math.round(((x.e.best_win_streak || 0) / topBest) * 100)}%` }} /></span><span className="sk-v">{x.e.best_win_streak}<small>WINS</small></span></Link>)}
      <div className="sk-h" style={{ '--c': color }}>🏅 Latest milestones</div>
      {recent.map((m, i) => <Link key={i} href={href(m.no)} className="sk-row" style={{ '--c': color }}><Av p={m.p} /><span className="n"><b>{m.p.full_name}</b><br /><span className="muted">{m.label} · {m.date}</span></span><span className="sk-go">→</span></Link>)}
    </main>
  );
}
