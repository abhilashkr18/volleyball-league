import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import Tilt from '@/components/Tilt';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Players | Ground Zero Muri' };

const SPORT = { Cricket: ['🏏', '#22C55E'], Volleyball: ['🏐', '#FF6A00'], Football: ['⚽', '#3B82F6'], Badminton: ['🏸', '#FACC15'], Kabaddi: ['🤼', '#EF4444'] };

const CSS = `
.pl{--v:#A855F7;--m:#EC4899;--g:#F5B820}
.pl-hero{position:relative;overflow:hidden;text-align:center;padding:2.6rem 1rem 2.2rem;border-radius:28px;margin-bottom:1.4rem;border:2px solid rgba(168,85,247,.55);border-bottom:6px solid #5b21b6;background:radial-gradient(circle at 12% 0,rgba(168,85,247,.45),transparent 50%),radial-gradient(circle at 92% 100%,rgba(236,72,153,.38),transparent 50%),linear-gradient(115deg,transparent 62%,rgba(245,184,32,.2) 62% 65%,transparent 65% 68%,rgba(236,72,153,.2) 68% 70%,transparent 70%),#0b0710;box-shadow:0 24px 50px -16px rgba(0,0,0,.8),0 0 40px rgba(168,85,247,.25)}
.pl-script{font-family:var(--font-script),cursive;color:var(--g);font-size:1.6rem;transform:rotate(-3deg);display:inline-block}
.pl-hero h1{font-size:clamp(2.8rem,12vw,5.2rem);line-height:.95;margin:.2rem 0;font-style:italic;color:#fff;text-shadow:1px 1px 0 #e9d5ff,2px 2px 0 #c084fc,3px 3px 0 #9333ea,4px 4px 0 #6b21a8,5px 5px 0 #3b0764,6px 12px 18px rgba(0,0,0,.7)}
.pl-hero h1 em{font-style:italic;color:var(--m)}
.pl-count{display:inline-flex;gap:.6rem;align-items:center;margin-top:.7rem;padding:.35rem 1.1rem;border-radius:999px;background:rgba(0,0,0,.45);border:1px solid rgba(245,184,32,.6);font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:.78rem;color:var(--g)}
.pl-search{display:flex;gap:.6rem;margin:0 auto 1.6rem;max-width:620px;padding:.45rem;border-radius:999px;background:linear-gradient(145deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:2px solid rgba(168,85,247,.6);border-bottom:5px solid #5b21b6;backdrop-filter:blur(12px);box-shadow:0 14px 30px -10px rgba(0,0,0,.7)}
.pl-search input{flex:1;min-width:0;border:0!important;background:transparent!important;color:#fff;font:inherit;font-weight:600;padding:.6rem 1rem;outline:none;box-shadow:none!important}
.pl-search button{border:0;border-radius:999px;padding:.6rem 1.6rem;font-family:var(--font-head),Impact,sans-serif;font-size:1.1rem;letter-spacing:.1em;color:#fff;cursor:pointer;background:linear-gradient(180deg,#c084fc,#9333ea 55%,#6b21a8);box-shadow:0 4px 0 #3b0764,0 8px 18px rgba(147,51,234,.5)}
.pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:1.1rem;perspective:1100px}
.pl-card{display:block;position:relative;border-radius:24px;padding:9px;color:#fff;text-decoration:none;background:linear-gradient(150deg,rgba(168,85,247,.28),rgba(236,72,153,.1) 45%,rgba(255,255,255,.05));border:1.5px solid rgba(216,180,254,.5);border-bottom:5px solid #5b21b6;backdrop-filter:blur(10px);box-shadow:0 22px 36px -14px rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.35) inset}
.pl-card .ph{position:relative;aspect-ratio:1;border-radius:17px;overflow:hidden;display:grid;place-items:center;font-family:var(--font-head),Impact,sans-serif;font-size:4.5rem;background:linear-gradient(135deg,#2e1065,#701a75);transform:translateZ(24px);box-shadow:0 0 0 1px rgba(255,255,255,.2),0 14px 22px -10px rgba(0,0,0,.8)}
.pl-card .ph img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.pl-card .cd{position:absolute;left:8px;bottom:8px;padding:.15rem .6rem;border-radius:999px;background:rgba(0,0,0,.65);color:var(--g);border:1px solid rgba(245,184,32,.7);font-family:var(--font-head),Impact,sans-serif;font-size:.85rem;letter-spacing:.08em}
.pl-card .bd{padding:.7rem .4rem .45rem;transform:translateZ(32px)}
.pl-card b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.5rem;line-height:1.1;letter-spacing:.02em;text-transform:uppercase;text-shadow:0 3px 0 rgba(0,0,0,.55)}
.pl-chips{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.45rem}
.pl-chips i{font-style:normal;font-size:.68rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:.15rem .55rem;border-radius:999px;color:var(--c);border:1px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
.pl-card:hover{border-color:#f0abfc}
`;

export default async function Players({ searchParams }) {
  const q = (searchParams.q || '').trim();
  let query = supabaseServer().from('players').select('player_code,full_name,photo_url,player_sports(position,preferred_jersey,sports(name))').eq('is_guest', false).order('player_code');
  if (q) query = /^gzm/i.test(q) ? query.ilike('player_code', `%${q}%`) : query.ilike('full_name', `%${q}%`);
  const { data: list } = await query.limit(100);
  const items = list || [];
  return (
    <main className="wrap pl">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="pl-hero">
        <div className="pl-script">The Ground Zero Squad</div>
        <h1>Our <em>Players</em></h1>
        <div className="pl-count">👑 {items.length} {q ? 'found' : 'players'}</div>
      </section>
      <form className="pl-search">
        <input name="q" defaultValue={q} placeholder="Search by name or Player ID" aria-label="Search players" />
        <button>SEARCH</button>
      </form>
      {items.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No players found.</p>}
      <div className="pl-grid">
        {items.map((p) => (
          <Tilt key={p.player_code} max={11}>
            <Link href={`/players/${p.player_code}`} className="pl-card">
              <div className="ph">
                {p.photo_url ? <Avatar thumb="md" src={p.photo_url} alt={p.full_name} /> : p.full_name[0]}
                <span className="cd">{p.player_code}</span>
              </div>
              <div className="bd">
                <b>{p.full_name}</b>
                <div className="pl-chips">
                  {(p.player_sports || []).length
                    ? p.player_sports.map((s, i) => { const m = SPORT[s.sports?.name] || ['🏅', '#A855F7']; return <i key={i} style={{ '--c': m[1] }}>{m[0]} {s.sports?.name}</i>; })
                    : <i style={{ '--c': '#9CA3AF' }}>No sport yet</i>}
                </div>
              </div>
            </Link>
          </Tilt>
        ))}
      </div>
    </main>
  );
}
