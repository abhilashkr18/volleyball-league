import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Hall of Fame | Ground Zero Muri' };

const RECORDS = [
  ['🏏 Most Runs', '#22C55E', (c) => c.stats?.Runs],
  ['🎯 Most Wickets', '#22C55E', (c) => c.stats?.Wickets],
  ['🔥 Highest Score', '#22C55E', (c) => c.stats?.['Highest score']],
  ['💥 Most Sixes', '#22C55E', (c) => c.stats?.Sixes],
  ['🧤 Most Catches', '#22C55E', (c) => c.stats?.Catches],
  ['📅 Most Matches', '#22C55E', (c) => c.stats?.Matches],
  ['⭐ Cricket Man of the Match', '#F5B820', (c) => c.archive?.potm],
  ['🏐 Smash Points', '#FF6A00', (c) => c.other?.Volleyball?.['Smash points']],
  ['🏐 Service Aces', '#FF6A00', (c) => c.other?.Volleyball?.['Service aces']],
  ['🏐 Defensive Saves', '#FF6A00', (c) => c.other?.Volleyball?.['Defensive saves']],
  ['🏐 Setting Assists', '#FF6A00', (c) => c.other?.Volleyball?.['Setting assists']],
  ['🏐 Volleyball Man of the Match', '#FF6A00', (c) => c.other?.Volleyball?.['Player of Match']],
  ['⚽ Most Goals', '#38BDF8', (c) => c.other?.Football?.Goals],
];
const MEDAL = ['🥇', '🥈', '🥉'];
const CSS = `
.hf-hero{text-align:center;padding:1.8rem 1rem;border-radius:24px;margin-bottom:1rem;border:1px solid rgba(168,85,247,.5);background:radial-gradient(circle at 15% 0,rgba(168,85,247,.3),transparent 50%),radial-gradient(circle at 90% 100%,rgba(245,184,32,.22),transparent 50%),#0A0A0D}
.hf-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.4rem}
.hf-hero h1{font-size:clamp(2.2rem,8vw,3.6rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#A855F7 55%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
.hf-h{font-family:var(--font-head),Impact,sans-serif;font-size:1.8rem;margin:1.6rem 0 .6rem;color:#F5B820}
.hf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1rem}
.hf-card{padding:1rem;border-radius:20px;border:1px solid color-mix(in srgb,var(--a) 50%,transparent);border-top:4px solid var(--a);background:linear-gradient(160deg,color-mix(in srgb,var(--a) 18%,#121216),#09090B 75%)}
.hf-card h3{margin:0 0 .7rem;font-size:1.4rem;color:var(--a)}
.hf-row{display:flex;align-items:center;gap:.7rem;padding:.45rem .3rem;color:inherit;text-decoration:none;border-radius:10px}
.hf-row:hover{background:rgba(255,255,255,.06)}
.hf-row.first{padding:.7rem .4rem;background:rgba(255,255,255,.05)}
.hf-av{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;background:#222;display:flex;align-items:center;justify-content:center;flex:none;font-weight:800}
.first .hf-av{width:58px;height:58px;border:2px solid var(--a)}
.hf-n{flex:1;min-width:0;font-weight:700}
.hf-v{font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;color:var(--a)}
.first .hf-v{font-size:1.8rem}
.hf-legend{padding:1rem;border-radius:20px;border:1px solid rgba(245,184,32,.5);background:linear-gradient(160deg,rgba(245,184,32,.16),#09090B 75%)}
.hf-legend b{color:#F5B820;font-size:1.1rem}
.hf-legend .big{font-family:var(--font-head),Impact,sans-serif;font-size:1.8rem;margin:.2rem 0}
`;

export default async function HallOfFame() {
  const sb = supabaseServer();
  const [{ data: players }, { data: careers }, { data: legends }, { data: isAdmin }] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active'),
    sb.from('player_career').select('player_code,stats,other,archive'),
    sb.from('hall_of_fame').select('*').order('sort_order').order('id'),
    sb.rpc('is_admin'),
  ]);
  const by = new Map((players || []).map((p) => [p.player_code, p]));
  const boards = RECORDS.map(([title, color, pick]) => {
    const rows = (careers || [])
      .map((c) => ({ ...by.get(c.player_code), v: Number(pick(c)) || 0 }))
      .filter((r) => r.full_name && r.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3);
    return { title, color, rows };
  }).filter((b) => b.rows.length > 0);
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/hall-of-fame" />
      <section className="hf-hero">
        <div className="hf-script">Legends of Ground Zero</div>
        <h1>Hall of Fame</h1>
        <p className="muted" style={{ margin: 0 }}>Records that will be remembered. Includes estimated figures.</p>
        {isAdmin && <p style={{ marginTop: '.8rem' }}><Link className="btn" href="/admin/hall-of-fame">Manage Hall of Fame</Link></p>}
      </section>

      {(legends || []).length > 0 && (
        <>
          <div className="hf-h">👑 Legends &amp; Special Records</div>
          <div className="hf-grid">
            {legends.map((l) => (
              <div key={l.id} className="hf-legend">
                <b>{l.title}</b>
                {l.value && <div className="big">{l.value}</div>}
                <div>{l.player_code ? <Link href={`/players/${l.player_code}`}>{by.get(l.player_code)?.full_name || l.player_name || l.player_code}</Link> : l.player_name}</div>
                {l.note && <p className="muted" style={{ margin: '.4rem 0 0' }}>{l.note}</p>}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="hf-h">📊 All-time Records</div>
      <div className="hf-grid">
        {boards.map((b) => (
          <div key={b.title} className="hf-card" style={{ '--a': b.color }}>
            <h3>{b.title}</h3>
            {b.rows.map((r, i) => (
              <Link key={r.player_code} href={`/players/${r.player_code}`} className={`hf-row${i === 0 ? ' first' : ''}`}>
                <span>{MEDAL[i]}</span>
                {r.photo_url ? <img className="hf-av" src={r.photo_url} alt="" /> : <span className="hf-av">{r.full_name[0]}</span>}
                <span className="hf-n">{r.full_name}</span>
                <span className="hf-v">{r.v.toLocaleString('en-IN')}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
