import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

const YEARS = [2026, 2025, 2024, 2023];
const COL = { 'Team A': '#FF6A00', 'Team B': '#38BDF8' };
const CSS = `
.vb-stats{display:flex;gap:.6rem;flex-wrap:wrap;margin:.2rem 0 .8rem}
.vb-stat{flex:1;min-width:90px;padding:.7rem;border-radius:14px;text-align:center;background:#121216;border:1px solid rgba(255,255,255,.1)}
.vb-stat b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;font-weight:400;color:var(--c)}
.vb-stat small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.1em;font-size:.68rem}
`;

export default async function VolleyballSportBlock() {
  const sb = supabaseServer();
  const [{ count }, { data: recent }, ...yc] = await Promise.all([
    sb.from('volleyball_matches').select('no', { count: 'exact', head: true }),
    sb.from('volleyball_matches').select('no,match_date,session,sets,winner,pom').order('no', { ascending: false }).limit(5),
    ...YEARS.map((y) => sb.from('volleyball_matches').select('no', { count: 'exact', head: true }).gte('match_date', `${y}-01-01`).lte('match_date', `${y}-12-31`)),
  ]);
  if (!count) return null;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="sp-sub">Match archive</div>
      <div className="vb-stats">
        <div className="vb-stat" style={{ '--c': '#FF6A00' }}><b>{count.toLocaleString('en-IN')}</b><small>Matches</small></div>
        <div className="vb-stat" style={{ '--c': '#38BDF8' }}><b>{YEARS.length}</b><small>Seasons</small></div>
        <div className="vb-stat" style={{ '--c': '#22C55E' }}><b>2023-26</b><small>Years</small></div>
      </div>
      <div className="sp-sub">Latest matches</div>
      {(recent || []).map((m) => (
        <Link key={m.no} href={`/volleyball-archive/${m.no}`} className="sp-row">
          <span><b>{m.sets.map((s) => s.join('-')).join(' | ')}</b><br /><span className="muted" style={{ color: COL[m.winner] }}>{m.winner} won · ⭐ {m.pom}</span></span>
          <span className="muted">{m.match_date}</span>
        </Link>
      ))}
      <div className="sp-sub">Browse by year</div>
      <div className="sp-yrs">
        {YEARS.map((y, i) => <Link key={y} href={`/volleyball-archive?y=${y}`} className="sp-yr"><b>{y}</b>{yc[i].count || 0} matches</Link>)}
      </div>
    </>
  );
}
