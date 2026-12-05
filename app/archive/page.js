import Link from 'next/link';
import matches from '@/content/vol01.json';
import ArchiveStyles from '@/components/ArchiveStyles';

export const metadata = { title: 'Match Archive | Ground Zero Muri' };
const PDF = '/ground-zero-archive-vol-01.pdf';

export default function Archive() {
  const years = [...new Set(matches.map((m) => m.year))];
  return (
    <main className="wrap">
      <ArchiveStyles />
      <section className="ar-hero">
        <div className="ar-kicker">Founding Era · Volume 01</div>
        <h1>The Match Archive</h1>
        <p>{matches.length} local matches · {years[0]}–{years[years.length - 1]}</p>
        <div className="ar-btns">
          <a className="ar-btn" href={PDF} target="_blank" rel="noopener noreferrer">Open PDF</a>
          <a className="ar-btn fill" href={PDF} download>Download PDF</a>
        </div>
        <p className="ar-note">Scorecards reconstructed from member recollections, not original scorebooks.</p>
      </section>
      <nav className="ar-years" aria-label="Years">
        {years.map((y) => <a key={y} href={`#y${y}`}>{y}</a>)}
      </nav>
      {years.map((y) => (
        <section key={y} id={`y${y}`} className="ar-year">
          <h2>{y}</h2>
          <div className="ar-grid">
            {matches.filter((m) => m.year === y).map((m) => (
              <Link key={m.no} href={`/archive/${m.no}`} className="ar-card">
                <div className="ar-meta"><span>Match {String(m.no).padStart(3, '0')}</span><span>{m.season} · {m.overs} ov</span></div>
                {m.innings.map((i) => (
                  <div key={i.team} className={`ar-score${i.team === m.winner ? ' win' : ''}`}>
                    <span>Team {i.team}</span><span>{i.runs}/{i.wkts} <small>({i.overs})</small></span>
                  </div>
                ))}
                <div className="ar-res">Team {m.winner} {m.result.toLowerCase()} · ⭐ {m.pom}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
