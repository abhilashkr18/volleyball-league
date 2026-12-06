import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CSS = `
.abd-chips{display:flex;gap:.45rem;overflow-x:auto;padding:.3rem 0 .6rem}
.abd-chips a{flex:none;padding:.4rem .9rem;border-radius:999px;border:1px solid rgba(245,184,32,.4);color:inherit;text-decoration:none;font-weight:700}
.abd-chips a.on{background:#F5B820;color:#111}
.abd-day{margin:1rem 0 .4rem;color:#F5B820;font-weight:800;border-bottom:1px solid rgba(245,184,32,.3)}
.abd-card{display:flex;justify-content:space-between;gap:.6rem;padding:.6rem .8rem;margin-bottom:.4rem;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:#101013;color:inherit;text-decoration:none}
.abd-card:hover{border-color:#F5B820}
`;

export default async function ArchiveByDate({ competitionId, year, month }) {
  const sb = supabaseServer();
  const { data: ys } = await sb.from('archive_years').select('year,matches').order('year', { ascending: false });
  const years = ys || [];
  if (!years.length) return null;
  const y = years.some((r) => String(r.year) === String(year)) ? Number(year) : years[0].year;
  const { data: dates } = await sb.from('archive_matches').select('match_date').eq('year', y).limit(2000);
  const have = new Set((dates || []).map((r) => (r.match_date ? r.match_date.slice(5, 7) : 'na')));
  const months = [...have].sort().reverse();
  const m = months.includes(month) ? month : months[0];
  let q = sb.from('archive_matches').select('no,match_date,overs,score,winner,result,pom').eq('year', y);
  q = m === 'na' ? q.eq('match_date', '') : q.like('match_date', `${y}-${m}-%`);
  const { data: list } = await q.order('match_date', { ascending: false }).order('no', { ascending: false }).limit(500);
  const days = {};
  (list || []).forEach((r) => { (days[r.match_date || 'Date not recorded'] ||= []).push(r); });
  const link = (yy, mm) => `/competitions/${competitionId}?ay=${yy}${mm ? `&am=${mm}` : ''}#archive`;
  const total = years.reduce((n, r) => n + r.matches, 0);
  return (
    <section id="archive" style={{ marginBottom: '1.5rem' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="sec-title" style={{ textAlign: 'left' }}><h2>Cricket match history <em>({total.toLocaleString('en-IN')})</em></h2></div>
      <p className="muted">Estimated reconstructed matches, date-wise. Tap a match for the scorecard.</p>
      <nav className="abd-chips">{years.map((r) => <Link key={r.year} href={link(r.year)} className={r.year === y ? 'on' : ''}>{r.year}</Link>)}</nav>
      <nav className="abd-chips">{months.map((mm) => <Link key={mm} href={link(y, mm)} className={mm === m ? 'on' : ''}>{mm === 'na' ? 'No date' : MONTHS[Number(mm) - 1]}</Link>)}</nav>
      {Object.entries(days).map(([day, ms]) => (
        <div key={day}>
          <div className="abd-day">{day} · {ms.length} {ms.length === 1 ? 'match' : 'matches'}</div>
          {ms.map((r) => (
            <Link key={r.no} href={`/archive/${r.no}`} className="abd-card">
              <span><b>{r.score.map((i) => `${i.team.replace(' XI', '')} ${i.runs}/${i.wkts}`).join(' vs ')}</b><br /><span className="muted">{r.winner ? `${r.winner} ${r.result.toLowerCase()}` : r.result}</span></span>
              <span className="muted" style={{ textAlign: 'right' }}>{r.overs} ov{r.pom ? <><br />⭐ {r.pom}</> : null}</span>
            </Link>
          ))}
        </div>
      ))}
      {(list || []).length >= 500 && <p className="muted">Showing the latest 500 matches of this month.</p>}
    </section>
  );
}
