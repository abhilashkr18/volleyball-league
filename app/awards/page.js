import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Player Awards | Ground Zero Muri' };

const fmt = (d, o) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', o);
const label = (a) => (a.kind === 'month' ? fmt(a.starts_on, { month: 'long', year: 'numeric' }) : `Week of ${fmt(a.starts_on, { day: 'numeric', month: 'short', year: 'numeric' })}`);
const CSS = `
.aw-hero{text-align:center;padding:1.8rem 1rem;border-radius:24px;margin-bottom:1rem;border:1px solid rgba(34,197,94,.5);background:radial-gradient(circle at 12% 0,rgba(34,197,94,.28),transparent 50%),radial-gradient(circle at 92% 100%,rgba(245,184,32,.24),transparent 50%),#0A0A0D}
.aw-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.4rem}
.aw-hero h1{font-size:clamp(2.2rem,8vw,3.4rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#22C55E 55%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
.aw-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1rem}
.aw-big{position:relative;overflow:hidden;text-align:center;padding:1.4rem 1rem;border-radius:24px;color:inherit;text-decoration:none;border:1px solid color-mix(in srgb,var(--a) 60%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--a) 26%,#121216),#09090B 75%)}
.aw-big:hover{box-shadow:0 10px 36px color-mix(in srgb,var(--a) 40%,transparent)}
.aw-tag{display:inline-block;padding:.25rem .9rem;border-radius:999px;font-weight:800;font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;background:var(--a);color:#111}
.aw-av{width:130px;height:130px;border-radius:50%;object-fit:cover;object-position:top;margin:.9rem auto .5rem;display:flex;align-items:center;justify-content:center;font-size:3rem;font-weight:800;background:#222;border:4px solid var(--a);box-shadow:0 0 28px color-mix(in srgb,var(--a) 55%,transparent)}
.aw-big h2{margin:.2rem 0;font-size:1.9rem}
.aw-per{color:#B4B4BE}
.aw-hl{font-family:var(--font-head),Impact,sans-serif;font-size:1.4rem;color:var(--a);margin-top:.4rem}
.aw-h{font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;margin:1.6rem 0 .5rem;color:#F5B820}
.aw-row{display:flex;align-items:center;gap:.7rem;padding:.6rem .8rem;margin:.4rem 0;border-radius:14px;color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.1);border-left:5px solid var(--a);background:#101014}
.aw-row img,.aw-row .ph{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;background:#222;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}
.aw-row .n{flex:1;min-width:0}
`;

function Big({ a, p, color, title }) {
  if (!a || !p) return <div className="aw-big" style={{ '--a': color }}><span className="aw-tag">{title}</span><p className="muted">Not announced yet.</p></div>;
  return (
    <Link href={`/players/${p.player_code}`} className="aw-big" style={{ '--a': color }}>
      <span className="aw-tag">{title}</span>
      {p.photo_url ? <img className="aw-av" src={p.photo_url} alt="" /> : <span className="aw-av">{p.full_name[0]}</span>}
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
        {p?.photo_url ? <img src={p.photo_url} alt="" /> : <span className="ph">{(p?.full_name || '?')[0]}</span>}
        <span className="n"><b>{p?.full_name || a.player_code}</b><br /><span className="muted">{label(a)}{a.highlight ? ` · ${a.highlight}` : ''}</span></span>
      </Link>
    );
  });
  return (
    <main className="wrap" style={{ maxWidth: 820 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/awards" />
      <section className="aw-hero">
        <div className="aw-script">Stars of Ground Zero</div>
        <h1>Player Awards</h1>
        <p className="muted" style={{ margin: 0 }}>Player of the Week and Player of the Month</p>
        {isAdmin && <p style={{ marginTop: '.8rem' }}><Link className="btn" href="/admin/awards">Manage awards</Link></p>}
      </section>
      <div className="aw-top">
        <Big a={week} p={week && by.get(week.player_code)} color="#22C55E" title="Player of the Week" />
        <Big a={month} p={month && by.get(month.player_code)} color="#F5B820" title="Player of the Month" />
      </div>
      {list.filter((a) => a.kind === 'month').length > 1 && <div className="aw-h">Previous Players of the Month</div>}
      <History kind="month" color="#F5B820" />
      {list.filter((a) => a.kind === 'week').length > 1 && <div className="aw-h">Previous Players of the Week</div>}
      <History kind="week" color="#22C55E" />
    </main>
  );
}
