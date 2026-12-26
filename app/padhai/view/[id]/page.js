import { notFound } from 'next/navigation';
import { FIELDS } from '@/lib/padhai';
import { supabaseServer } from '@/lib/supabase/server';
import { Style, nice, daysLeft } from '@/lib/padhaiView';

export const dynamic = 'force-dynamic';

const LOOK = { dates: ['📅', '#f59e0b'], fee: ['💰', '#22c55e'], age: ['🎂', '#ec4899'], posts: ['👥', '#06b6d4'], batch: ['🧾', '#8b5cf6'], qualification: ['🎓', '#3b82f6'], apply: ['✍️', '#f97316'], selection: ['✅', '#10b981'], links: ['🔗', '#0ea5e9'], questions: ['❓', '#f43f5e'] };

const CSS = `
.vw{max-width:640px}
.vw .hero{border-radius:24px;padding:1.2rem;margin-bottom:1rem;background:linear-gradient(135deg,#1d4ed8,#7c3aed 55%,#db2777);box-shadow:0 10px 34px rgba(124,58,237,.45)}
.vw .hero h1{font-size:clamp(1.9rem,8vw,2.8rem);line-height:1.15;margin:.5rem 0 0;color:#fff}
.vw .tag{display:inline-block;background:#fff;color:#1e1b4b;border-radius:999px;padding:.25rem .8rem;font-weight:900;font-size:.9rem}
.vw .left{display:block;text-align:center;font-weight:900;font-size:1.35rem;padding:.8rem;border-radius:18px;margin-bottom:1rem;border:3px solid var(--c);color:var(--c);background:color-mix(in srgb,var(--c) 14%,#0b0716)}
.vw a.apply{display:block;text-align:center;font-weight:900;font-size:1.3rem;padding:1.05rem;border-radius:999px;margin-bottom:1.2rem;color:#052e16;text-decoration:none;background:linear-gradient(90deg,#4ade80,#22d3ee);box-shadow:0 0 26px rgba(34,211,238,.6)}
.vw .card{border:3px solid var(--c);border-radius:22px;overflow:hidden;margin-bottom:1.1rem;background:#0d1224;box-shadow:0 0 18px color-mix(in srgb,var(--c) 35%,transparent)}
.vw .card h2{margin:0;padding:.8rem 1rem;font-size:1.4rem;letter-spacing:.03em;color:#fff;background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 30%,#0d1224))}
.vw .body{padding:.6rem 1rem .9rem;font-size:1.12rem;font-weight:600;line-height:1.65;color:#f8fafc;overflow-wrap:anywhere}
.vw .line{padding:.45rem 0;border-bottom:1px dashed #334155}.vw .line:last-child{border:0}
.vw .line b{font-weight:900;color:#fde68a}
.vw .sub{font-weight:900;font-size:1.2rem;color:var(--c);margin-top:.6rem}
.vw .body a{color:#67e8f9;font-weight:900}
.vw img{width:100%;border-radius:22px;margin-bottom:1.1rem}
`;

const linkify = (t) => t.split(/(https?:\/\/\S+)/g).map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a> : p));

// "Label : value" wali line me label chamke, ':' par khatam line sub-heading bane
function Lines({ text }) {
  return String(text).split('\n').map((s) => s.trim()).filter(Boolean).map((s, i) => {
    if (s.length < 60 && s.endsWith(':')) return <div key={i} className="sub">{s}</div>;
    const m = s.match(/^([^:]{2,70}?)\s*:\s+(.+)$/);
    return <div key={i} className="line">{m ? <>{m[1]}: <b>{linkify(m[2])}</b></> : linkify(s)}</div>;
  });
}

export default async function View({ params }) {
  if (!/^\d+$/.test(params.id)) notFound();
  const { data: x } = await supabaseServer().from('gz_padhai').select('*').eq('id', params.id).maybeSingle();
  if (!x) notFound();
  const n = x.kind === 'form' && x.last_date ? daysLeft(x.last_date) : null;
  const card = (key, icon, color, title, text) => (
    <section key={key} className="card" style={{ '--c': color }}>
      <h2>{icon} {title}</h2>
      <div className="body"><Lines text={text} /></div>
    </section>
  );
  return (
    <main className="wrap vw">
      <Style />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <header className="hero">
        {(x.exam || x.category) && <span className="tag">{x.exam || x.category}</span>}
        <h1>{x.title}</h1>
      </header>
      {n !== null && <div className="left" style={{ '--c': n <= 3 ? '#f87171' : '#4ade80' }}>{n < 0 ? 'Applications closed' : n === 0 ? '⏳ Last day today' : `⏳ ${n} day${n > 1 ? 's' : ''} left`}<br /><small>Last date: {nice(x.last_date)}</small></div>}
      {x.link && <a className="apply" href={x.link} target="_blank" rel="noopener noreferrer">🔗 {x.kind === 'paper' ? 'OPEN PAPER' : 'OFFICIAL WEBSITE'} ›</a>}
      {x.photo_url && <a href={x.photo_url} target="_blank" rel="noopener noreferrer"><img src={x.photo_url} alt={x.title} /></a>}
      {x.body && card('body', '📋', '#6366f1', 'Overview', x.body)}
      {FIELDS.filter(([k]) => x.sections?.[k]).map(([k, l]) => card(k, LOOK[k]?.[0] || '📌', LOOK[k]?.[1] || '#3b82f6', l, x.sections[k]))}
    </main>
  );
}
