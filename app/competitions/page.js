import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import KplHistory from '@/components/KplHistory';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Competitions | Ground Zero Muri' };

const dt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : null);
const SPORT = {
  cricket: { c: '#22C55E', i: '🏏' },
  volleyball: { c: '#FF6A00', i: '🏐' },
  football: { c: '#3B82F6', i: '⚽' },
  badminton: { c: '#A855F7', i: '🏸' },
  kabaddi: { c: '#EF4444', i: '🤼' },
};
const STATUS = {
  upcoming: ['#38BDF8', 'Upcoming'],
  live: ['#FF3B3B', '● Live'],
  ongoing: ['#FF3B3B', '● Live'],
  completed: ['#A3E635', 'Completed'],
};
const CHIP = ['#F5B820', '#22C55E', '#38BDF8', '#A855F7', '#FF6A00', '#EC4899'];

const CSS = `
.cp-hero{position:relative;overflow:hidden;text-align:center;padding:2.4rem 1rem 2rem;border-radius:24px;margin-bottom:1.4rem;border:1px solid rgba(245,184,32,.4);background:linear-gradient(115deg,transparent 60%,rgba(245,184,32,.22) 60% 64%,transparent 64% 67%,rgba(255,106,0,.18) 67% 69%,transparent 69%),radial-gradient(circle at 15% 0,rgba(34,197,94,.22),transparent 45%),radial-gradient(circle at 90% 100%,rgba(168,85,247,.22),transparent 45%),#0A0A0D}
.cp-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.5rem}
.cp-hero h1{font-size:clamp(2.4rem,9vw,4rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#F5B820 55%,#FF6A00);-webkit-background-clip:text;background-clip:text;color:transparent}
.cp-stats{display:flex;justify-content:center;gap:1.6rem;flex-wrap:wrap;margin-top:1rem}
.cp-stats b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:2.2rem;font-weight:400}
.cp-stats small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.12em}
.cp-chips{display:flex;gap:.5rem;overflow-x:auto;padding:.2rem 0 1rem;justify-content:center;flex-wrap:wrap}
.cp-chips a{padding:.55rem 1.2rem;border-radius:999px;font-weight:800;text-decoration:none;color:var(--ch);border:1.5px solid var(--ch);background:transparent;transition:.2s}
.cp-chips a.on,.cp-chips a:hover{background:var(--ch);color:#111;box-shadow:0 0 18px var(--ch)}
.cp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1rem}
.cp-card{position:relative;overflow:hidden;display:block;padding:1.2rem 1.2rem 1rem;border-radius:20px;color:inherit;text-decoration:none;border:1px solid color-mix(in srgb,var(--a) 55%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--a) 22%,#121216),#09090B 72%);transition:.2s}
.cp-card:hover{transform:translateY(-5px);box-shadow:0 10px 36px color-mix(in srgb,var(--a) 35%,transparent);border-color:var(--a)}
.cp-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--a)}
.cp-big{position:absolute;right:-6px;top:-10px;font-size:5.5rem;opacity:.16}
.cp-card h3{font-size:2rem;margin:.2rem 0 .5rem;color:#fff}
.cp-tags{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.6rem}
.cp-tag{padding:.2rem .7rem;border-radius:999px;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--t);border:1px solid var(--t);background:color-mix(in srgb,var(--t) 14%,transparent)}
.cp-meta{color:#B4B4BE;font-size:.9rem;margin:.2rem 0}
.cp-go{margin-top:.8rem;display:flex;justify-content:space-between;align-items:center;font-weight:800;color:var(--a)}
`;

export default async function Competitions({ searchParams }) {
  const sb = supabaseServer();
  const { data: cats } = await sb.from('categories').select('id,name').eq('is_active', true).order('sort_order');
  const cur = (cats || []).find((c) => String(c.id) === searchParams.category);
  let q = sb.from('competitions').select('id,name,format,status,start_date,venue,sports(name,slug),categories(name)').order('created_at', { ascending: false });
  if (cur) q = q.eq('category_id', cur.id);
  const [{ data: list }, { count: total }] = await Promise.all([
    q,
    sb.from('competitions').select('id', { count: 'exact', head: true }),
  ]);
  const items = list || [];
  const upcoming = items.filter((c) => c.status === 'upcoming').length;
  const sportsCount = new Set(items.map((c) => c.sports?.name).filter(Boolean)).size;
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="cp-hero">
        <div className="cp-script">Game on, Muri</div>
        <h1>Our Competitions</h1>
        <p className="muted" style={{ margin: 0 }}>Tournaments, leagues and special matches</p>
        <div className="cp-stats">
          <div><b style={{ color: '#F5B820' }}>{total ?? items.length}</b><small>Competitions</small></div>
          <div><b style={{ color: '#38BDF8' }}>{upcoming}</b><small>Upcoming</small></div>
          <div><b style={{ color: '#22C55E' }}>{sportsCount}</b><small>Sports</small></div>
        </div>
      </section>
  <KplHistory />
      <nav className="cp-chips">
        <Link href="/competitions" className={cur ? '' : 'on'} style={{ '--ch': '#F5B820' }}>All</Link>
        {(cats || []).map((c, i) => (
          <Link key={c.id} href={`/competitions?category=${c.id}`} className={cur?.id === c.id ? 'on' : ''} style={{ '--ch': CHIP[(i + 1) % CHIP.length] }}>{c.name}</Link>
        ))}
      </nav>
      {items.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No competitions yet. Check back soon.</p>}
      <div className="cp-grid">
        {items.map((c) => {
          const sp = SPORT[c.sports?.slug] || { c: '#F5B820', i: '🏆' };
          const st = STATUS[c.status] || ['#A9A9B2', c.status];
          return (
            <Link key={c.id} href={`/competitions/${c.id}`} className="cp-card" style={{ '--a': sp.c }}>
              <div className="cp-big">{sp.i}</div>
              <div className="cp-tags">
                <span className="cp-tag" style={{ '--t': sp.c }}>{sp.i} {c.sports?.name}</span>
                {c.categories?.name && <span className="cp-tag" style={{ '--t': '#F5B820' }}>{c.categories.name}</span>}
                <span className="cp-tag" style={{ '--t': st[0] }}>{st[1]}</span>
              </div>
              <h3>{c.name}</h3>
              <p className="cp-meta">🎯 {(c.format || '').replace('_', ' ')}</p>
              {(c.start_date || c.venue) && <p className="cp-meta">📅 {[dt(c.start_date), c.venue].filter(Boolean).join(' · ')}</p>}
              <div className="cp-go"><span>View details</span><span>→</span></div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
