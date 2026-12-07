import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Milestones & Streaks | Ground Zero Muri' };

const CSS = `
.sk-hero{text-align:center;padding:1.8rem 1rem;border-radius:24px;margin-bottom:1rem;border:1px solid rgba(255,106,0,.5);background:radial-gradient(circle at 12% 0,rgba(255,106,0,.3),transparent 50%),radial-gradient(circle at 92% 100%,rgba(245,184,32,.24),transparent 50%),#0A0A0D}
.sk-hero h1{font-size:clamp(2.1rem,8vw,3.3rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#FF6A00 55%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
.sk-tabs{display:flex;gap:.5rem;justify-content:center;margin:.4rem 0 1rem}
.sk-tabs a{padding:.45rem 1.1rem;border-radius:999px;font-weight:800;text-decoration:none;color:var(--ch);border:1.5px solid var(--ch)}
.sk-tabs a.on{background:var(--ch);color:#111}
.sk-h{font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;margin:1.4rem 0 .4rem;color:var(--c)}
.sk-row{display:flex;align-items:center;gap:.7rem;padding:.6rem .8rem;margin:.4rem 0;border-radius:14px;color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.1);border-left:5px solid var(--c);background:#101014}
.sk-row:hover{border-color:var(--c)}
.sk-row .av{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;background:#222;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}
.sk-row .n{flex:1;min-width:0}
.sk-v{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;color:var(--c)}
`;

export default async function Streaks({ searchParams }) {
  const sport = searchParams?.sport === 'volleyball' ? 'volleyball' : 'cricket';
  const color = sport === 'cricket' ? '#22C55E' : '#FF6A00';
  const sb = supabaseServer();
  const [{ data: players }, { data: careers }] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active'),
    sb.from('player_career').select('player_code,extras'),
  ]);
  const by = new Map((players || []).map((p) => [p.player_code, p]));
  const list = (careers || []).map((c) => ({ p: by.get(c.player_code), e: c.extras?.[sport] })).filter((x) => x.p && x.e);
  const best = [...list].sort((a, b) => b.e.best_win_streak - a.e.best_win_streak).slice(0, 8);
  const hot = [...list].filter((x) => x.e.current_win_streak > 0).sort((a, b) => b.e.current_win_streak - a.e.current_win_streak).slice(0, 8);
  const recent = list.flatMap((x) => (x.e.milestones || []).map(([label, no, date]) => ({ p: x.p, label, no, date })))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.no - a.no)).slice(0, 25);
  const href = (no) => (sport === 'cricket' ? `/archive/${no}` : `/volleyball-archive/${no}`);
  const Av = ({ p }) => (p.photo_url ? <img className="av" src={p.photo_url} alt="" /> : <span className="av">{p.full_name[0]}</span>);
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/streaks" />
      <section className="sk-hero">
        <h1>🔥 Milestones &amp; Streaks</h1>
        <p className="muted" style={{ margin: 0 }}>Winning runs and big numbers, from the match archive</p>
      </section>
      <nav className="sk-tabs">
        <Link href="/streaks?sport=cricket" className={sport === 'cricket' ? 'on' : ''} style={{ '--ch': '#22C55E' }}>🏏 Cricket</Link>
        <Link href="/streaks?sport=volleyball" className={sport === 'volleyball' ? 'on' : ''} style={{ '--ch': '#FF6A00' }}>🏐 Volleyball</Link>
      </nav>
      <div className="sk-h" style={{ '--c': color }}>🔥 On a winning run right now</div>
      {hot.length === 0 && <p className="muted">Nobody is on a winning streak at the moment.</p>}
      {hot.map((x) => <Link key={x.p.player_code} href={`/players/${x.p.player_code}`} className="sk-row" style={{ '--c': color }}><Av p={x.p} /><span className="n"><b>{x.p.full_name}</b></span><span className="sk-v">{x.e.current_win_streak}</span></Link>)}
      <div className="sk-h" style={{ '--c': color }}>👑 Longest winning streaks ever</div>
      {best.map((x) => <Link key={x.p.player_code} href={`/players/${x.p.player_code}`} className="sk-row" style={{ '--c': color }}><Av p={x.p} /><span className="n"><b>{x.p.full_name}</b><br /><span className="muted">ended {x.e.best_win_streak_end}</span></span><span className="sk-v">{x.e.best_win_streak}</span></Link>)}
      <div className="sk-h" style={{ '--c': color }}>🏅 Latest milestones</div>
      {recent.map((m, i) => <Link key={i} href={href(m.no)} className="sk-row" style={{ '--c': color }}><Av p={m.p} /><span className="n"><b>{m.p.full_name}</b><br /><span className="muted">{m.label} · {m.date}</span></span><span>→</span></Link>)}
    </main>
  );
}
