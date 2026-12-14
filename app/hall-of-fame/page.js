import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Hall of Fame | Ground Zero Muri' };

const RECORDS = [
  ['🏏 Most Runs', '#4ADE80', (c) => c.stats?.Runs],
  ['🎯 Most Wickets', '#4ADE80', (c) => c.stats?.Wickets],
  ['🔥 Highest Score', '#4ADE80', (c) => c.stats?.['Highest score']],
  ['💥 Most Sixes', '#4ADE80', (c) => c.stats?.Sixes],
  ['🧤 Most Catches', '#4ADE80', (c) => c.stats?.Catches],
  ['📅 Most Matches', '#4ADE80', (c) => c.stats?.Matches],
  ['⭐ Cricket Man of the Match', '#C084FC', (c) => c.archive?.potm],
  ['🏐 Smash Points', '#FB923C', (c) => c.other?.Volleyball?.['Smash points']],
  ['🏐 Service Aces', '#FB923C', (c) => c.other?.Volleyball?.['Service aces']],
  ['🏐 Defensive Saves', '#FB923C', (c) => c.other?.Volleyball?.['Defensive saves']],
  ['🏐 Setting Assists', '#FB923C', (c) => c.other?.Volleyball?.['Setting assists']],
  ['🏐 Volleyball Man of the Match', '#FB923C', (c) => c.other?.Volleyball?.['Player of Match']],
  ['⚽ Most Goals', '#60A5FA', (c) => c.other?.Football?.Goals],
];
const CSS = `
body:has(.hfx){background:radial-gradient(circle at 0 0,rgba(168,85,247,.2),transparent 42%),radial-gradient(circle at 100% 30%,rgba(236,72,153,.16),transparent 42%),radial-gradient(circle at 20% 95%,rgba(34,211,238,.14),transparent 45%),#050B16}
.hfx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.hf-hero{position:relative;overflow:hidden;text-align:center;padding:2rem 1rem 1.8rem;border-radius:28px;margin-bottom:1rem;border:2px solid rgba(192,132,252,.65);border-bottom-width:6px;background:linear-gradient(115deg,transparent 58%,rgba(236,72,153,.35) 58% 62%,transparent 62% 65%,rgba(34,211,238,.25) 65% 67%,transparent 67%),radial-gradient(circle at 12% 0,rgba(168,85,247,.5),transparent 55%),radial-gradient(circle at 92% 100%,rgba(236,72,153,.4),transparent 55%),repeating-linear-gradient(90deg,rgba(103,232,249,.05) 0 1px,transparent 1px 46px),#061423;box-shadow:0 0 44px rgba(168,85,247,.3)}
.hf-crown{display:block;font-size:2.4rem;line-height:1;animation:hf-float 2s ease-in-out infinite;filter:drop-shadow(0 0 14px #EC4899)}
.hf-script{font-family:var(--font-script),cursive;color:#67E8F9;font-size:1.5rem;text-shadow:0 0 14px rgba(34,211,238,.7)}
.hf-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2.4rem,11vw,4.2rem);color:#67E8F9;background:none;-webkit-text-fill-color:#67E8F9;text-shadow:2px 2px 0 #22D3EE,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 22px rgba(2,6,23,.8)}
.hf-hero .muted{color:var(--soft)}
.hf-h{display:flex;align-items:center;gap:.7rem;margin:1.8rem 0 .8rem;font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.8rem;color:#F472B6;text-shadow:0 0 16px rgba(236,72,153,.5)}
.hf-h:before{content:"";width:8px;height:1.9rem;border-radius:4px;background:linear-gradient(180deg,#22D3EE,#EC4899);box-shadow:0 0 14px rgba(34,211,238,.7)}
.hf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1rem}
.hf-card{position:relative;padding:1rem;border-radius:22px;border:1.5px solid color-mix(in srgb,var(--a) 55%,transparent);border-top:5px solid var(--a);background:radial-gradient(circle at 100% 0,color-mix(in srgb,var(--a) 22%,transparent),transparent 55%),linear-gradient(160deg,color-mix(in srgb,var(--a) 12%,#081423),#070F1D 75%);box-shadow:0 14px 30px -14px color-mix(in srgb,var(--a) 50%,transparent);transition:transform .2s,box-shadow .2s}
.hf-card:hover{transform:translateY(-4px);box-shadow:0 18px 36px -12px color-mix(in srgb,var(--a) 75%,transparent)}
.hf-card h3{margin:0 0 .7rem;font-size:1.25rem;font-style:italic;text-transform:uppercase;color:var(--a);text-shadow:0 0 14px color-mix(in srgb,var(--a) 55%,transparent)}
.hf-row{display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem;color:inherit;text-decoration:none;border-radius:12px;transition:background .2s}
.hf-row:hover{background:color-mix(in srgb,var(--a) 14%,transparent)}
.hf-row.first{padding:.8rem .5rem;margin-bottom:.3rem;background:linear-gradient(100deg,color-mix(in srgb,var(--a) 28%,transparent),transparent 85%);border:1.5px solid color-mix(in srgb,var(--a) 60%,transparent);animation:hf-glow 2.4s ease-in-out infinite}
.hf-rk{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.85rem;color:var(--ink);background:#22D3EE}
.hf-row:nth-of-type(3) .hf-rk{background:#C084FC}
.hf-row.first .hf-rk{position:relative;background:#F472B6;box-shadow:0 0 14px #F472B6}
.hf-av{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;background:#0B2236;color:var(--a);display:flex;align-items:center;justify-content:center;flex:none;font-weight:800;border:2px solid color-mix(in srgb,var(--a) 50%,transparent)}
.first .hf-av{width:60px;height:60px;border:3px solid var(--a);box-shadow:0 0 20px color-mix(in srgb,var(--a) 65%,transparent)}
.hf-n{flex:1;min-width:0;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hf-v{font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;color:var(--a);text-shadow:0 0 12px color-mix(in srgb,var(--a) 50%,transparent)}
.first .hf-v{font-size:1.9rem}
.hf-legend{position:relative;padding:1.1rem;border-radius:22px;border:2px solid #C084FC;border-bottom-width:6px;background:radial-gradient(circle at 100% 0,rgba(236,72,153,.3),transparent 55%),radial-gradient(circle at 0 100%,rgba(34,211,238,.18),transparent 55%),#081423;animation:hf-legend 2.6s ease-in-out infinite}
.hf-legend:before{content:"\\1F451";position:absolute;top:-16px;right:14px;font-size:1.6rem;filter:drop-shadow(0 0 10px #EC4899)}
.hf-legend b{color:#67E8F9;font-size:1.05rem;text-transform:uppercase;letter-spacing:.06em}
.hf-legend .big{font-family:var(--font-head),Impact,sans-serif;font-size:2.1rem;margin:.2rem 0;color:#F472B6;text-shadow:0 0 18px rgba(236,72,153,.6)}
.hf-legend a{color:#E0F2FE;font-weight:800}
.hf-legend .muted{color:var(--soft)}
.hf-edit{display:inline-block;margin-top:.6rem;padding:.35rem .8rem;border-radius:999px;font-size:.78rem;font-weight:800;color:#67E8F9;text-decoration:none;border:1.5px solid #22D3EE;background:rgba(34,211,238,.1);box-shadow:0 0 12px rgba(34,211,238,.3)}
.hf-edit:hover{background:#22D3EE;color:var(--ink)}
.hf-edits{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.4rem;padding-top:.5rem;border-top:1px dashed rgba(103,232,249,.25)}
.hf-edits .hf-edit{margin-top:0}
@keyframes hf-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes hf-glow{0%,100%{box-shadow:0 0 8px color-mix(in srgb,var(--a) 30%,transparent)}50%{box-shadow:0 0 24px color-mix(in srgb,var(--a) 75%,transparent)}}
@keyframes hf-legend{0%,100%{box-shadow:0 0 14px rgba(168,85,247,.35)}50%{box-shadow:0 0 34px rgba(236,72,153,.7)}}
@media (prefers-reduced-motion:reduce){.hfx *{animation:none!important}}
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
    <main className="wrap hfx">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/hall-of-fame" />
      <section className="hf-hero">
        <span className="hf-crown">👑</span>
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
                {isAdmin && <Link className="hf-edit" href={`/admin/hall-of-fame#rec-${l.id}`}>✏️ Edit this record</Link>}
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
                <span className="hf-rk">{i + 1}</span>
                {r.photo_url ? <Avatar className="hf-av" src={r.photo_url} alt="" /> : <span className="hf-av">{r.full_name[0]}</span>}
                <span className="hf-n">{r.full_name}</span>
                <span className="hf-v">{r.v.toLocaleString('en-IN')}</span>
              </Link>
            ))}
            {isAdmin && (
              <div className="hf-edits">
                {b.rows.map((r) => <Link key={r.player_code} className="hf-edit" href={`/admin/players/${r.player_code}/stats`}>✏️ {r.full_name}</Link>)}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
