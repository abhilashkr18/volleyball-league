import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Volleyball Archive | Ground Zero Muri' };

const PDF = '/Ground_Zero_Volleyball_Archive.pdf';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = [2023, 2024, 2025, 2026];
const CSS = `
.va-hero{text-align:center;padding:2.2rem 1rem 1.8rem;border-radius:24px;margin-bottom:1.2rem;border:1px solid rgba(255,106,0,.45);background:radial-gradient(circle at 12% 0,rgba(255,106,0,.28),transparent 45%),radial-gradient(circle at 92% 100%,rgba(56,189,248,.22),transparent 45%),#0A0A0D}
.va-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.4rem}
.va-hero h1{font-size:clamp(2.2rem,8vw,3.6rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#FF6A00 60%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
.va-stats{display:flex;justify-content:center;gap:1.6rem;flex-wrap:wrap;margin:1rem 0 .4rem}
.va-stats b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:2rem;font-weight:400}
.va-stats small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.12em}
.va-pdf{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin-top:.8rem}
.va-note{color:#B4B4BE;font-size:.85rem;text-align:center;margin:.4rem 0 1rem}
.va-chips{display:flex;gap:.45rem;flex-wrap:wrap;justify-content:center;margin:.3rem 0}
.va-chips a{padding:.45rem 1rem;border-radius:999px;font-weight:800;text-decoration:none;color:var(--ch);border:1.5px solid var(--ch)}
.va-chips a.on,.va-chips a:hover{background:var(--ch);color:#111;box-shadow:0 0 14px var(--ch)}
.va-day{margin:1.2rem 0 .5rem;font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;color:#F5B820;letter-spacing:.04em}
.va-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:.7rem}
.va-card{display:block;padding:.9rem 1rem;border-radius:16px;color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.12);border-left:5px solid var(--a);background:linear-gradient(160deg,color-mix(in srgb,var(--a) 16%,#121216),#09090B 75%);transition:.2s}
.va-card:hover{transform:translateY(-3px);border-color:var(--a)}
.va-row{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.va-no{font-weight:800;color:var(--a)}
.va-tag{font-size:.72rem;padding:.12rem .55rem;border-radius:999px;border:1px solid #38BDF8;color:#38BDF8;font-weight:800;text-transform:uppercase}
.va-sc{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;margin:.3rem 0}
.va-sub{color:#B4B4BE;font-size:.85rem}
`;
const SIDE = { 'Team A': '#FF6A00', 'Team B': '#38BDF8' };

export default async function VolleyballArchive({ searchParams }) {
  const sb = supabaseServer();
  const year = YEARS.includes(Number(searchParams?.y)) ? Number(searchParams.y) : 2026;
  const [{ count: total }, { data: dates }] = await Promise.all([
    sb.from('volleyball_matches').select('no', { count: 'exact', head: true }),
    sb.from('volleyball_matches').select('match_date').gte('match_date', `${year}-01-01`).lte('match_date', `${year}-12-31`).limit(1000),
  ]);
  const counts = {};
  (dates || []).forEach((d) => { const m = Number(d.match_date.slice(5, 7)); counts[m] = (counts[m] || 0) + 1; });
  const months = Object.keys(counts).map(Number).sort((a, b) => a - b);
  const month = months.includes(Number(searchParams?.m)) ? Number(searchParams.m) : months[months.length - 1];
  let matches = [];
  if (month) {
    const mm = String(month).padStart(2, '0');
    const end = new Date(year, month, 0).getDate();
    const { data } = await sb.from('volleyball_matches').select('no,match_date,session,sets,winner,pom,third').gte('match_date', `${year}-${mm}-01`).lte('match_date', `${year}-${mm}-${end}`).order('match_date').order('no');
    matches = data || [];
  }
  const byDay = {};
  matches.forEach((m) => { (byDay[m.match_date] = byDay[m.match_date] || []).push(m); });
  const dayLabel = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  const Y = ['#F5B820', '#22C55E', '#38BDF8', '#A855F7'];
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="va-hero">
        <div className="va-script">🏐 Every rally, every day</div>
        <h1>Volleyball Archive</h1>
        <p className="muted" style={{ margin: 0 }}>Sept 2023 to Nov 2026 · date-wise match register</p>
        <div className="va-stats">
          <div><b style={{ color: '#FF6A00' }}>{(total || 0).toLocaleString('en-IN')}</b><small>Matches</small></div>
          <div><b style={{ color: '#38BDF8' }}>4</b><small>Years</small></div>
          <div><b style={{ color: '#22C55E' }}>26</b><small>Players</small></div>
        </div>
        <div className="va-pdf">
          <a className="btn" href={PDF} target="_blank" rel="noopener">Open PDF</a>
          <a className="btn btn-line" href={PDF} download>Download PDF</a>
        </div>
      </section>
      <p className="va-note">Reconstructed estimates, not original scorebook entries.</p>
      <nav className="va-chips">
        {YEARS.map((y, i) => <Link key={y} href={`/volleyball-archive?y=${y}`} className={y === year ? 'on' : ''} style={{ '--ch': Y[i] }}>{y}</Link>)}
      </nav>
      <nav className="va-chips">
        {months.map((m) => <Link key={m} href={`/volleyball-archive?y=${year}&m=${m}`} className={m === month ? 'on' : ''} style={{ '--ch': '#FF6A00' }}>{MON[m - 1]} · {counts[m]}</Link>)}
      </nav>
      {Object.entries(byDay).map(([d, list]) => (
        <section key={d}>
          <div className="va-day">{dayLabel(d)}</div>
          <div className="va-grid">
            {list.map((m) => {
              const a = SIDE[m.winner] || '#F5B820';
              return (
                <Link key={m.no} href={`/volleyball-archive/${m.no}`} className="va-card" style={{ '--a': a }}>
                  <div className="va-row"><span className="va-no">Match {m.no}</span>{m.third?.length > 0 && <span className="va-tag">3 teams</span>}</div>
                  <div className="va-sc">{m.sets.map((s) => s.join('-')).join('  |  ')}</div>
                  <div className="va-sub">🏆 {m.winner} · {m.session} · ⭐ {m.pom}</div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {matches.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No matches found.</p>}
    </main>
  );
}
