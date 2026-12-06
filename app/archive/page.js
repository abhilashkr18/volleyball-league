import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import ArchiveStyles from '@/components/ArchiveStyles';
import VolleyballArchiveSection from '@/components/VolleyballArchiveSection';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Match Archive | Ground Zero Muri' };

const VOLUME_3_YEARS = ['2013–2014', '2014–2015', '2015–2016', '2016–2017', '2017–2018', '2018–2019', '2019–2020', '2020–2021', '2021–2022', '2022–2024'];

const VOLUMES = [
  { name: 'Volume 01', years: '2005–2009', file: '/ground-zero-archive-vol-01.pdf' },
  { name: 'Volume 02', years: '2010–2014', file: '/ground-zero-archive-vol-02.pdf' },
  ...VOLUME_3_YEARS.map((years, i) => {
    const part = String(i + 1).padStart(2, '0');
    return { name: `Volume 03 · Part ${part}`, years, file: `/Ground_Zero_Volume_03_Part_${part}.pdf` };
  }),
  { name: 'Volleyball Archive', years: '2023–2026', file: '/Ground_Zero_Volleyball_Archive.pdf' },
];

export default async function Archive() {
  const { data, error } = await supabaseServer().from('archive_years').select('year,matches').order('year');
  const years = data || [];
  const total = years.reduce((sum, y) => sum + y.matches, 0);
  return (
    <main className="wrap">
      <ArchiveStyles />
      <section className="ar-hero">
        <div className="ar-kicker">Ground Zero Muri</div>
        <h1>The Match Archive</h1>
        <p>{total.toLocaleString('en-IN')} local cricket matches{years.length > 0 && ` · ${years[0].year}–${years[years.length - 1].year}`}</p>
        <p className="ar-note">Scorecards are estimated reconstructions, not original scorebooks.</p>
      </section>
      {error && <p className="err">Could not load the archive. Please try again.</p>}
      <section className="ar-year">
        <h2>🏏 Cricket Seasons</h2>
        <div className="ar-grid">
          {years.map((y) => (
            <Link key={y.year} href={`/archive/year/${y.year}`} className="ar-card">
              <div className="ar-score win"><span>{y.year}</span><span>→</span></div>
              <div className="ar-res">{y.matches} matches</div>
            </Link>
          ))}
        </div>
      </section>
      <VolleyballArchiveSection />
      <section className="ar-year">
        <h2>PDF Books</h2>
        <div className="ar-grid">
          {VOLUMES.map((v) => (
            <div key={v.name} className="ar-card">
              <div className="ar-meta"><span>{v.name}</span><span>{v.years}</span></div>
              <div className="ar-btns">
                <a className="ar-btn" href={v.file} target="_blank" rel="noopener noreferrer">Open</a>
                <a className="ar-btn fill" href={v.file} download>Download</a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
