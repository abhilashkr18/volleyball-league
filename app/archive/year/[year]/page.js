import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ArchiveStyles from '@/components/ArchiveStyles';

export const dynamic = 'force-dynamic';
const PER_PAGE = 30;

export default async function Season({ params, searchParams }) {
  const year = Number(params.year);
  if (!Number.isInteger(year)) notFound();
  const page = Math.max(1, parseInt(searchParams?.page, 10) || 1);
  const from = (page - 1) * PER_PAGE;
  const { data, count } = await supabaseServer().from('archive_matches')
    .select('no,year,match_date,season,overs,score,winner,result,pom', { count: 'exact' })
    .eq('year', year).order('no').range(from, from + PER_PAGE - 1);
  if (!data?.length) notFound();
  const pages = Math.ceil(count / PER_PAGE);
  const pager = (
    <div className="ar-nav">
      {page > 1 ? <Link className="ar-btn" href={`/archive/year/${year}?page=${page - 1}`}>← Previous</Link> : <span />}
      <span className="muted">Page {page} / {pages}</span>
      {page < pages ? <Link className="ar-btn" href={`/archive/year/${year}?page=${page + 1}`}>Next →</Link> : <span />}
    </div>
  );
  return (
    <main className="wrap">
      <ArchiveStyles />
      <p><Link href="/archive">← All seasons</Link></p>
      <section className="ar-year">
        <h2>{year}</h2>
        <p className="muted">{count} matches</p>
        <div className="ar-grid">
          {data.map((m) => (
            <Link key={m.no} href={`/archive/${m.no}`} className="ar-card">
              <div className="ar-meta"><span>Match {String(m.no).padStart(3, '0')}</span><span>{m.match_date || m.season} · {m.overs} ov</span></div>
              {m.score.map((i) => (
                <div key={i.team} className={`ar-score${i.team === m.winner ? ' win' : ''}`}>
                  <span>{i.team}</span><span>{i.runs}/{i.wkts} <small>({i.overs})</small></span>
                </div>
              ))}
              <div className="ar-res">{m.winner ? `${m.winner} ${m.result.toLowerCase()}` : m.result} · ⭐ {m.pom}</div>
            </Link>
          ))}
        </div>
      </section>
      {pager}
    </main>
  );
}
