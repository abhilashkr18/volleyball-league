import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import KplHistory from '@/components/KplHistory';
import Tilt from '@/components/Tilt';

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
.cx{--e:#10B981;--g:#F5B820}
.cp-hero{position:relative;overflow:hidden;text-align:center;padding:2.8rem 1rem 2.2rem;border-radius:28px;margin-bottom:1.4rem;border:2px solid rgba(16,185,129,.6);border-bottom:6px solid #047857;background:radial-gradient(circle at 12% 0,rgba(16,185,129,.42),transparent 50%),radial-gradient(circle at 92% 100%,rgba(245,184,32,.3),transparent 50%),linear-gradient(115deg,transparent 60%,rgba(245,184,32,.22) 60% 64%,transparent 64% 67%,rgba(16,185,129,.2) 67% 69%,transparent 69%),#05100c;box-shadow:0 24px 50px -16px rgba(0,0,0,.8),0 0 40px rgba(16,185,129,.22)}
.cp-hero:after{content:"🏆";position:absolute;right:4%;top:6%;font-size:7rem;opacity:.12;transform:rotate(12deg)}
.cp-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.6rem;transform:rotate(-3deg);display:inline-block}
.cp-hero h1{font-size:clamp(2.6rem,11vw,5rem);line-height:.95;margin:.2rem 0;font-style:italic;color:#fff;background:none;-webkit-text-fill-color:#fff;text-shadow:1px 1px 0 #d1fae5,2px 2px 0 #6ee7b7,3px 3px 0 #059669,4px 4px 0 #065f46,5px 5px 0 #022c22,6px 12px 18px rgba(0,0,0,.7)}
.cp-stats{display:flex;justify-content:center;gap:.8rem;flex-wrap:wrap;margin-top:1.1rem}
.cp-stats>div{min-width:105px;padding:.6rem 1rem;border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1.5px solid rgba(255,255,255,.25);border-bottom:4px solid rgba(0,0,0,.45);backdrop-filter:blur(8px)}
.cp-stats b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:2.3rem;font-weight:400;line-height:1;text-shadow:0 3px 0 rgba(0,0,0,.5)}
.cp-stats small{color:#cfd8d3;text-transform:uppercase;letter-spacing:.12em;font-size:.7rem;font-weight:700}
.cp-chips{display:flex;gap:.6rem;overflow-x:auto;padding:.4rem 0 1.2rem;justify-content:center;flex-wrap:wrap}
.cp-chips a{padding:.6rem 1.4rem;border-radius:14px;font-family:var(--font-head),Impact,sans-serif;font-size:1.1rem;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;color:var(--ch);border:2px solid var(--ch);border-bottom-width:5px;background:linear-gradient(180deg,#1b1b1f,#0e0e10);transition:.2s}
.cp-chips a.on,.cp-chips a:hover{background:linear-gradient(180deg,color-mix(in srgb,var(--ch) 85%,#fff),var(--ch));color:#111;box-shadow:0 0 22px var(--ch);transform:translateY(-2px)}
.cp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1.1rem;perspective:1100px}
.cp-card{position:relative;overflow:hidden;display:block;padding:1.3rem 1.2rem 1.1rem 1.5rem;border-radius:22px;color:inherit;text-decoration:none;border:1.5px solid color-mix(in srgb,var(--a) 65%,transparent);border-bottom:6px solid color-mix(in srgb,var(--a) 70%,#000);background:linear-gradient(160deg,color-mix(in srgb,var(--a) 26%,#131317),#09090B 72%);box-shadow:0 20px 34px -14px rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.25) inset}
.cp-card:hover{border-color:var(--a);box-shadow:0 16px 44px color-mix(in srgb,var(--a) 40%,transparent)}
.cp-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:8px;background:linear-gradient(180deg,var(--a),color-mix(in srgb,var(--a) 50%,#000))}
.cp-big{position:absolute;right:-8px;top:-12px;font-size:6.5rem;opacity:.17;transform:rotate(10deg)}
.cp-card h3{font-size:2.1rem;margin:.2rem 0 .5rem;color:#fff;font-style:italic;text-shadow:0 4px 0 rgba(0,0,0,.55);transform:translateZ(30px)}
.cp-tags{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.6rem}
.cp-tag{padding:.22rem .75rem;border-radius:999px;font-size:.76rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--t);border:1.5px solid var(--t);background:color-mix(in srgb,var(--t) 16%,transparent)}
.cp-meta{color:#C4C4CE;font-size:.92rem;margin:.2rem 0;text-transform:capitalize}
.cp-go{margin-top:.9rem;display:flex;justify-content:space-between;align-items:center;font-family:var(--font-head),Impact,sans-serif;font-size:1.1rem;letter-spacing:.08em;text-transform:uppercase;color:var(--a)}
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
    <main className="wrap cx">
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
      <p style={{ textAlign: 'center', margin: '0 0 1.4rem' }}>
        <Link href="/trophies" style={{ display: 'inline-block', padding: '.85rem 1.8rem', borderRadius: 16, fontFamily: 'var(--font-head),Impact,sans-serif', fontSize: '1.25rem', letterSpacing: '.08em', textTransform: 'uppercase', textDecoration: 'none', color: '#1a1200', background: 'linear-gradient(180deg,#FFE27A,#F5B820 60%,#C98A00)', border: '2px solid #FFE9A0', borderBottom: '6px solid #8f6700', boxShadow: '0 0 28px rgba(245,184,32,.5)' }}>🏆 Enter the Trophy Room</Link>
      </p>
  <p style={{ textAlign: 'center' }}><Link className="btn" href="/fund">💰 Club Fund</Link></p>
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
            <Tilt key={c.id} max={9}><Link href={`/competitions/${c.id}`} className="cp-card" style={{ '--a': sp.c }}>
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
            </Link></Tilt>
          );
        })}
      </div>
    </main>
  );
  }
