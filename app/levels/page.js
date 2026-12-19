import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import { Fx, CHAR_CSS } from '@/components/CharTags';
import { LEVEL_CSS } from '@/components/LevelCard';
import { xpOf, levelOf, badgesOf, LEVELS } from '@/lib/xp';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Level Leaderboard | Ground Zero Muri' };

async function allRows(make) {
  const out = [];
  for (let from = 0; from < 20000; from += 500) {
    const { data, error } = await make().range(from, from + 499);
    if (error) break;
    out.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return out;
}
const fmt = (n) => n.toLocaleString('en-IN');

export default async function Levels() {
  const sb = supabaseServer();
  const [players, careers] = await Promise.all([
    allRows(() => sb.from('players').select('player_code,full_name,photo_url').order('player_code')),
    allRows(() => sb.from('player_career').select('player_code,stats,other,archive,card').order('player_code')),
  ]);
  const cm = Object.fromEntries(careers.map((c) => [c.player_code, c]));
  const rows = players.map((p) => { const r = xpOf(cm[p.player_code]); return { p, xp: r.xp, L: levelOf(r.xp), badges: badgesOf(r.x).have.length }; })
    .filter((r) => r.xp > 0).sort((a, b) => b.xp - a.xp || (a.p.full_name < b.p.full_name ? -1 : 1));
  const top = rows.slice(0, 3); const rest = rows.slice(3, 100);
  const dist = LEVELS.map((l, i) => ({ n: i + 1, title: l[1], c: l[3], count: rows.filter((r) => r.L.n === i + 1).length })).filter((d) => d.count);
  return (
    <main className="wrap lvp" style={{ maxWidth: 900 }}>
      <style>{CHAR_CSS + LEVEL_CSS + `
.lvp h1{text-align:center;letter-spacing:.12em;text-transform:uppercase;margin:.4rem 0;background:linear-gradient(90deg,#ff3d00,#ffd54a,#ff3d00);-webkit-background-clip:text;background-clip:text;color:transparent}
.lvp-pod{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:2.6rem 1.2rem;padding:56px 0 30px}
.lvp-c{padding:1rem;text-align:center;position:relative;z-index:3}
.lvp-r{font-size:2.2rem;font-weight:900}
.lvp-ph{width:76px;height:76px;border-radius:50%;object-fit:cover;border:3px solid var(--c1);margin:.4rem auto;display:block;box-shadow:0 0 18px var(--c1)}
.lvp-ph.i{display:flex;align-items:center;justify-content:center;font-size:1.8rem;background:#0008}
.lvp-nm{font-weight:900;font-size:1.05rem}
.lvp-lv{font-weight:900;letter-spacing:.1em;color:var(--c1);font-size:.8rem;margin-top:.2rem}
.lvp-row{display:grid;grid-template-columns:44px 1fr auto;gap:.7rem;align-items:center;padding:.6rem .8rem;border:1px solid #ffffff1f;border-radius:12px;margin-bottom:.45rem;background:#ffffff08;color:#fff;text-decoration:none}
.lvp-row:hover{border-color:var(--c)}
.lvp-row .k{font-weight:900;opacity:.7}.lvp-row .l{font-size:.72rem;font-weight:900;letter-spacing:.1em;color:var(--c)}.lvp-row .x{font-weight:900;text-align:right}
.lvp-d{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin:.5rem 0 1rem}
`}</style>
      <p><Link href="/">← Home</Link></p>
      <h1>🏅 Level Leaderboard</h1>
      <div className="lvp-d">{dist.map((d) => <span key={d.n} className="lv-chip" style={{ '--bc': d.c }}>L{d.n} {d.title} · {d.count}</span>)}</div>
      {rows.length === 0 && <p className="panel">Abhi kisi ke stats nahi hain.</p>}
      <div className="lvp-pod">
        {top.map((r, i) => (
          <Fx key={r.p.player_code} c={{ c1: r.L.c }} kind={i === 0 ? 'lg' : 'sm'}>
            <Link href={`/players/${r.p.player_code}`} className="lvp-c" style={{ display: 'block', color: '#fff', textDecoration: 'none', '--c1': r.L.c }}>
              <div className="lvp-r">{['🥇', '🥈', '🥉'][i]}</div>
              {r.p.photo_url ? <Avatar thumb="md" className="lvp-ph" src={r.p.photo_url} alt={r.p.full_name} /> : <div className="lvp-ph i">{r.p.full_name[0]}</div>}
              <div className="lvp-nm">{r.p.full_name}</div>
              <div className="lvp-lv">{r.L.e} LEVEL {r.L.n} · {r.L.title}</div>
              <div style={{ opacity: .85, fontSize: '.85rem' }}>{fmt(r.xp)} XP · {r.badges} badges</div>
            </Link>
          </Fx>
        ))}
      </div>
      {rest.map((r, i) => (
        <Link key={r.p.player_code} href={`/players/${r.p.player_code}`} className="lvp-row" style={{ '--c': r.L.c }}>
          <span className="k">#{i + 4}</span>
          <span><b>{r.p.full_name}</b><br /><span className="l">{r.L.e} L{r.L.n} {r.L.title}</span></span>
          <span className="x">{fmt(r.xp)} XP</span>
        </Link>
      ))}
    </main>
  );
}
