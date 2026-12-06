import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

const YEARS = [2023, 2024, 2025, 2026];
const COL = ['#F5B820', '#22C55E', '#38BDF8', '#A855F7'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CSS = `
.vs-card{padding:1rem;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 16%,#121216),#09090B 75%);border:1px solid color-mix(in srgb,var(--a) 50%,transparent);border-top:4px solid var(--a)}
.vs-top{display:flex;justify-content:space-between;align-items:baseline;text-decoration:none;color:inherit}
.vs-top b{font-family:var(--font-head),Impact,sans-serif;font-size:2.2rem;font-weight:400;color:var(--a)}
.vs-top span{color:#B4B4BE}
.vs-mon{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.7rem}
.vs-mon a{padding:.25rem .7rem;border-radius:999px;font-size:.82rem;font-weight:700;text-decoration:none;color:var(--a);border:1px solid var(--a)}
.vs-mon a:hover{background:var(--a);color:#111}
.vs-wide{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap;margin-bottom:.8rem}
`;

export default async function VolleyballArchiveSection() {
  const sb = supabaseServer();
  const res = await Promise.all(YEARS.map((y) => sb.from('volleyball_matches').select('match_date').gte('match_date', `${y}-01-01`).lte('match_date', `${y}-12-31`).limit(1000)));
  const data = YEARS.map((y, i) => {
    const c = {};
    (res[i].data || []).forEach((d) => { const m = Number(d.match_date.slice(5, 7)); c[m] = (c[m] || 0) + 1; });
    return { y, c, n: Object.values(c).reduce((a, b) => a + b, 0) };
  }).filter((x) => x.n > 0);
  const total = data.reduce((a, x) => a + x.n, 0);
  if (!total) return null;
  return (
    <section className="ar-year">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2>🏐 Volleyball Archive</h2>
      <div className="vs-wide">
        <span className="muted">{total.toLocaleString('en-IN')} matches · {data[0].y}–{data[data.length - 1].y} · estimated reconstruction</span>
        <Link className="ar-btn fill" href="/volleyball-archive">Open volleyball archive</Link>
      </div>
      <div className="ar-grid">
        {data.map((x, i) => (
          <div key={x.y} className="vs-card" style={{ '--a': COL[i % 4] }}>
            <Link href={`/volleyball-archive?y=${x.y}`} className="vs-top"><b>{x.y}</b><span>{x.n} matches →</span></Link>
            <div className="vs-mon">
              {Object.keys(x.c).map(Number).sort((a, b) => a - b).map((m) => (
                <Link key={m} href={`/volleyball-archive?y=${x.y}&m=${m}`}>{MON[m - 1]} · {x.c[m]}</Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
