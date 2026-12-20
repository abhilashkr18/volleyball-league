import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Player Awards | Ground Zero Muri' };

const fmt = (d, o) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', o);
const label = (a) => (a.kind === 'month' ? fmt(a.starts_on, { month: 'long', year: 'numeric' }) : `Week of ${fmt(a.starts_on, { day: 'numeric', month: 'short', year: 'numeric' })}`);
const CSS = `
body:has(.awx){background:radial-gradient(circle at 0 0,rgba(34,211,238,.17),transparent 42%),radial-gradient(circle at 100% 25%,rgba(244,114,182,.17),transparent 42%),radial-gradient(circle at 30% 100%,rgba(168,85,247,.16),transparent 48%),#050B16}
.awx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.aw-hero{position:relative;overflow:hidden;text-align:center;padding:2rem 1rem 1.8rem;border-radius:28px;margin-bottom:1.3rem;border:2px solid rgba(34,211,238,.6);border-bottom-width:6px;background:linear-gradient(115deg,transparent 56%,rgba(244,114,182,.35) 56% 60%,transparent 60% 63%,rgba(34,211,238,.28) 63% 65%,transparent 65%),radial-gradient(circle at 10% 0,rgba(34,211,238,.45),transparent 55%),radial-gradient(circle at 95% 100%,rgba(244,114,182,.4),transparent 55%),repeating-linear-gradient(90deg,rgba(103,232,249,.05) 0 1px,transparent 1px 46px),#061423;box-shadow:0 0 44px rgba(34,211,238,.25)}
.aw-trophy{display:block;font-size:2.4rem;line-height:1;animation:aw-float 2s ease-in-out infinite;filter:drop-shadow(0 0 14px #22D3EE)}
.aw-script{font-family:var(--font-script),cursive;color:#F472B6;font-size:1.5rem;text-shadow:0 0 14px rgba(244,114,182,.7)}
.aw-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2.3rem,10vw,3.9rem);color:#67E8F9;background:none;-webkit-text-fill-color:#67E8F9;text-shadow:2px 2px 0 #22D3EE,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 22px rgba(2,6,23,.8)}
.aw-hero .muted{color:var(--soft)}
.aw-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.6rem 1rem;padding-top:1.2rem}
.aw-big{--a:#22D3EE;position:relative;overflow:hidden;text-align:center;padding:1.5rem 1rem 1.4rem;border-radius:28px;color:inherit;text-decoration:none;border:2.5px solid var(--a);border-bottom-width:7px;background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--a) 30%,transparent),transparent 62%),linear-gradient(160deg,color-mix(in srgb,var(--a) 14%,#081423),#070F1D 78%);animation:aw-glow 2.4s ease-in-out infinite;transition:transform .2s}
.aw-big:hover{transform:translateY(-6px) scale(1.01)}
.aw-big:before{content:"";position:absolute;left:50%;top:150px;width:560px;height:560px;margin:-280px 0 0 -280px;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--a) 38%,transparent) 0 7deg,transparent 7deg 22deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 62%);mask-image:radial-gradient(circle,#000 0,transparent 62%);animation:aw-spin 22s linear infinite;pointer-events:none}
.aw-big>*{position:relative;z-index:1}
.aw-tag{display:inline-block;padding:.35rem 1.2rem;font-weight:900;font-style:italic;font-size:.85rem;text-transform:uppercase;letter-spacing:.1em;background:var(--a);color:var(--ink);transform:skewX(-10deg);box-shadow:0 0 20px var(--a),0 3px 0 rgba(2,6,23,.6)}
.aw-crown{position:absolute!important;top:-6px;left:50%;font-size:2rem;transform:translateX(-50%);animation:aw-float 2s ease-in-out infinite;filter:drop-shadow(0 0 12px var(--a))}
.aw-av{width:136px;height:136px;border-radius:50%;object-fit:cover;object-position:top;margin:1.1rem auto .6rem;display:flex;align-items:center;justify-content:center;font-size:3.2rem;font-weight:800;color:var(--a);background:#0B2236;border:4px solid var(--a);box-shadow:0 0 0 6px color-mix(in srgb,var(--a) 28%,transparent),0 0 44px color-mix(in srgb,var(--a) 75%,transparent)}
.aw-big h2{margin:.3rem 0;font-style:italic;text-transform:uppercase;font-size:1.9rem;color:var(--a);text-shadow:0 0 18px color-mix(in srgb,var(--a) 65%,transparent)}
.aw-per{display:inline-block;padding:.2rem .9rem;border-radius:999px;font-weight:800;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:var(--soft);border:1.5px solid color-mix(in srgb,var(--a) 45%,transparent);background:rgba(6,20,35,.7)}
.aw-hl{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;color:var(--a);margin-top:.7rem;text-shadow:0 0 16px color-mix(in srgb,var(--a) 60%,transparent)}
.aw-big .muted{color:var(--soft)}
.aw-big.empty{animation:none;opacity:.75}
.aw-h{display:flex;align-items:center;gap:.7rem;margin:1.9rem 0 .7rem;font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.7rem;color:#F472B6;text-shadow:0 0 16px rgba(236,72,153,.5)}
.aw-h:before{content:"";width:8px;height:1.8rem;border-radius:4px;background:linear-gradient(180deg,#22D3EE,#EC4899);box-shadow:0 0 14px rgba(34,211,238,.7)}
.aw-row{display:flex;align-items:center;gap:.8rem;padding:.7rem .9rem;margin:.5rem 0;border-radius:16px;color:inherit;text-decoration:none;border:1.5px solid color-mix(in srgb,var(--a) 40%,transparent);border-left:6px solid var(--a);background:linear-gradient(100deg,color-mix(in srgb,var(--a) 15%,#081423),#070F1D 72%);transition:transform .2s,box-shadow .2s}
.aw-row:hover{transform:translateX(6px);box-shadow:0 10px 24px -10px color-mix(in srgb,var(--a) 75%,transparent)}
.aw-row img,.aw-row .ph{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;background:#0B2236;color:var(--a);display:flex;align-items:center;justify-content:center;font-weight:800;flex:none;border:2px solid var(--a);box-shadow:0 0 14px color-mix(in srgb,var(--a) 55%,transparent)}
.aw-row .n{flex:1;min-width:0}
.aw-row .n b{color:var(--a)}
.aw-row .muted{color:var(--soft)}
@keyframes aw-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes aw-spin{to{transform:rotate(360deg)}}
@keyframes aw-glow{0%,100%{box-shadow:0 0 16px color-mix(in srgb,var(--a) 35%,transparent)}50%{box-shadow:0 0 42px color-mix(in srgb,var(--a) 85%,transparent)}}
@media (prefers-reduced-motion:reduce){.awx *,.awx *:before{animation:none!important}}
`;

function Big({ a, p, color, title, icon }) {
  if (!a || !p) return <div className="aw-big empty" style={{ '--a': color }}><span className="aw-tag">{title}</span><p className="muted">Not announced yet.</p></div>;
  return (
    <Link href={`/players/${p.player_code}`} className="aw-big" style={{ '--a': color }}>
      <span className="aw-crown">{icon}</span>
      <span className="aw-tag">{title}</span>
      {p.photo_url ? <Avatar className="aw-av" src={p.photo_url} alt="" /> : <span className="aw-av">{p.full_name[0]}</span>}
      <h2>{p.full_name}</h2>
      <div className="aw-per">{label(a)}</div>
      {a.highlight && <div className="aw-hl">{a.highlight}</div>}
      {a.reason && <p className="muted" style={{ margin: '.5rem 0 0' }}>{a.reason}</p>}
    </Link>
  );
}

export default async function Awards() {
  const sb = supabaseServer();
  const [{ data: awards }, { data: players }, { data: isAdmin }] = await Promise.all([
    sb.from('player_awards').select('*').order('starts_on', { ascending: false }).limit(200),
    sb.from('players').select('player_code,full_name,photo_url'),
    sb.rpc('is_admin'),
  ]);
  const by = new Map((players || []).map((p) => [p.player_code, p]));
  const list = awards || [];
  const week = list.find((a) => a.kind === 'week');
  const month = list.find((a) => a.kind === 'month');
  const History = ({ kind, color }) => list.filter((a) => a.kind === kind).slice(1).map((a) => {
    const p = by.get(a.player_code);
    return (
      <Link key={a.id} href={`/players/${a.player_code}`} className="aw-row" style={{ '--a': color }}>
        {p?.photo_url ? <Avatar src={p.photo_url} alt="" /> : <span className="ph">{(p?.full_name || '?')[0]}</span>}
        <span className="n"><b>{p?.full_name || a.player_code}</b><br /><span className="muted">{label(a)}{a.highlight ? ` · ${a.highlight}` : ''}</span></span>
      </Link>
    );
  });
  return (
    <main className="wrap awx" style={{ maxWidth: 820 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/awards" />
      <section className="aw-hero">
        <span className="aw-trophy">🏆</span>
        <div className="aw-script">Stars of Ground Zero</div>
        <h1>Player Awards</h1>
        <p className="muted" style={{ margin: 0 }}>Player of the Week and Player of the Month</p>
        <p style={{ marginTop: '.8rem' }}><Link className="btn" href="/awards/night">🎬 GZ Awards Night</Link></p>
        {isAdmin && <p style={{ marginTop: '.8rem' }}><Link className="btn" href="/admin/awards">Manage awards</Link></p>}
      </section>
      <div className="aw-top">
        <Big a={week} p={week && by.get(week.player_code)} color="#22D3EE" title="Player of the Week" icon="⚡" />
        <Big a={month} p={month && by.get(month.player_code)} color="#F472B6" title="Player of the Month" icon="👑" />
      </div>
      {list.filter((a) => a.kind === 'month').length > 1 && <div className="aw-h">Previous Players of the Month</div>}
      <History kind="month" color="#F472B6" />
      {list.filter((a) => a.kind === 'week').length > 1 && <div className="aw-h">Previous Players of the Week</div>}
      <History kind="week" color="#22D3EE" />
    </main>
  );
}
