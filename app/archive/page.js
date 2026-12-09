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
  { name: 'Football Archive', years: '2017', file: '/Ground_Zero_Football_2017.pdf' },
];

// Vault look: electric cyan and silver. These rules sit on top of the existing archive styles.
const CSS = `
.ax{--c:#22D3EE;--s:#E2E8F0;--d:#0E7490}
.ax .ar-hero{position:relative;overflow:hidden;text-align:center;padding:2.6rem 1rem 2.2rem;border-radius:28px;margin-bottom:1.6rem;border:2px solid rgba(34,211,238,.55);border-bottom:6px solid #0e7490;background:radial-gradient(circle at 10% 0,rgba(34,211,238,.4),transparent 50%),radial-gradient(circle at 95% 100%,rgba(148,163,184,.3),transparent 50%),repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 1px,transparent 1px 46px),#060d12;box-shadow:0 24px 50px -16px rgba(0,0,0,.8),0 0 40px rgba(34,211,238,.2)}
.ax .ar-kicker{display:inline-block;font-weight:800;letter-spacing:.24em;text-transform:uppercase;font-size:.72rem;color:#031418;background:linear-gradient(90deg,#67e8f9,#e2e8f0);padding:.3rem 1rem;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.4)}
.ax .ar-hero h1{font-size:clamp(2.6rem,11vw,5rem);line-height:.95;margin:.7rem 0 .4rem;font-style:italic;color:#fff;background:none;-webkit-text-fill-color:#fff;text-shadow:1px 1px 0 #cffafe,2px 2px 0 #67e8f9,3px 3px 0 #0891b2,4px 4px 0 #155e75,5px 5px 0 #083344,6px 12px 18px rgba(0,0,0,.7)}
.ax .ar-hero p{color:#cbd5e1;margin:.2rem 0}
.ax .ar-hero p:first-of-type{font-family:var(--font-head),Impact,sans-serif;font-size:1.35rem;letter-spacing:.06em;color:#67e8f9}
.ax .ar-year h2{display:flex;align-items:center;gap:.7rem;font-size:clamp(1.7rem,6vw,2.4rem);font-style:italic;text-shadow:2px 3px 0 rgba(0,0,0,.6);margin:2rem 0 1rem}
.ax .ar-year h2:before{content:"";width:8px;height:1.9rem;border-radius:4px;background:linear-gradient(180deg,#67e8f9,#0891b2);box-shadow:0 0 14px rgba(34,211,238,.7)}
.ax .ar-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.9rem;perspective:1000px}
.ax .ar-card{position:relative;border-radius:20px;padding:1rem 1rem .9rem;color:#fff;text-decoration:none;background:linear-gradient(150deg,rgba(34,211,238,.22),rgba(148,163,184,.08) 55%,rgba(255,255,255,.04));border:1.5px solid rgba(103,232,249,.5);border-bottom:5px solid #0e7490;box-shadow:0 18px 30px -14px rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.3) inset;transition:transform .2s,box-shadow .2s}
.ax a.ar-card:hover{transform:translateY(-5px) rotateX(4deg);box-shadow:0 22px 40px -12px rgba(34,211,238,.45);border-color:#a5f3fc}
.ax .ar-score{display:flex;justify-content:space-between;align-items:center;font-family:var(--font-head),Impact,sans-serif;font-size:1.9rem;letter-spacing:.03em;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.55)}
.ax .ar-score span:last-child{color:#67e8f9}
.ax .ar-res{margin-top:.3rem;font-weight:700;color:#cbd5e1;font-size:.85rem;letter-spacing:.06em;text-transform:uppercase}
.ax .ar-meta{display:flex;flex-direction:column;gap:.15rem;font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;letter-spacing:.03em}
.ax .ar-meta span:last-child{font-family:var(--font-body),sans-serif;font-size:.82rem;color:#94a3b8;letter-spacing:.06em}
.ax .ar-btns{display:flex;gap:.45rem;margin-top:.8rem}
.ax .ar-btn{flex:1;text-align:center;padding:.5rem .4rem;border-radius:12px;font-weight:800;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;color:#67e8f9;border:1.5px solid #22d3ee;background:rgba(34,211,238,.08);border-bottom-width:4px}
.ax .ar-btn.fill{color:#031418;background:linear-gradient(180deg,#a5f3fc,#22d3ee 60%,#0891b2);border-color:#22d3ee;box-shadow:0 0 16px rgba(34,211,238,.4)}
`;

export default async function Archive() {
  const { data, error } = await supabaseServer().from('archive_years').select('year,matches').order('year');
  const years = data || [];
  const total = years.reduce((sum, y) => sum + y.matches, 0);
  return (
    <main className="wrap ax">
      <ArchiveStyles />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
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
