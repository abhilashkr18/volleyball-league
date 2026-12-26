import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { FIELDS } from '@/lib/padhai';
import { CATEGORIES } from '@/lib/exams';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Padhai Corner | Ground Zero Muri' };

const TABS = [['jobs', 'form', '📝 Jobs', '#22c55e'], ['upcoming', 'upcoming', '🗓️ Upcoming', '#f59e0b'], ['papers', 'paper', '📄 Papers', '#3b82f6'], ['advice', 'tip', '💡 Advice', '#ec4899'], ['exams', null, '🎓 All Exams', '#a855f7']];
const CSS = `
.pc{max-width:680px}.pc h1{font-size:clamp(2.2rem,10vw,3.4rem);margin:.4rem 0}
.pc .box{border:3px solid #3b82f6;border-radius:18px;padding:.9rem;margin-bottom:1rem;background:#0b1020}
.pc .chips{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.7rem}
.pc a.chip{padding:.45rem .75rem;border-radius:999px;border:2px solid #475569;font-weight:700;font-size:.9rem;text-decoration:none;color:#fff;background:#111827}
.pc a.chip.on{background:#2563eb;border-color:#93c5fd}
.pc summary{cursor:pointer;font-weight:800}
.pc .tabs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:1rem 0}
.pc a.tab{display:flex;align-items:center;justify-content:center;gap:.4rem;min-height:60px;border-radius:16px;border:3px solid var(--c);font-weight:900;font-size:1.15rem;color:#fff;background:#0b0716;text-decoration:none}
.pc a.tab.on{background:var(--c);color:#0b0716}
.pc a.tab:last-child{grid-column:1/-1}
.pc a.tab.blink{animation:pcb 1s ease-in-out infinite}
@keyframes pcb{0%,100%{box-shadow:0 0 4px var(--c)}50%{box-shadow:0 0 24px 4px var(--c)}}
@media(prefers-reduced-motion:reduce){.pc a.tab.blink{animation:none;box-shadow:0 0 14px var(--c)}}
.pc .txt{white-space:pre-line;overflow-wrap:anywhere}
.pc .sec{border-top:2px solid #1e3a8a;padding:.6rem 0}.pc .sec summary{color:#60a5fa}
`;
const nice = (d) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
const linkify = (t) => String(t).split(/(https?:\/\/\S+)/g).map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a> : p));
const url = (q) => `/padhai?${new URLSearchParams(Object.entries(q).filter(([, v]) => v))}`;

export default async function Padhai({ searchParams }) {
  const { data } = await supabaseServer().from('gz_padhai').select('*').order('created_at', { ascending: false });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const all = (data || []).filter((x) => x.kind !== 'form' || !x.last_date || x.last_date >= today);
  const exam = searchParams.exam || '';
  const cat = CATEGORIES.find((c) => c.name === searchParams.cat);
  const scoped = all.filter((x) => (exam ? x.exam === exam : cat ? x.category === cat.name : true));
  const tab = TABS.find((t) => t[0] === searchParams.tab) || TABS[0];
  const items = scoped.filter((x) => x.kind === tab[1]).sort((a, b) => (tab[1] === 'form' ? String(a.last_date || '9999').localeCompare(String(b.last_date || '9999')) : 0));
  const open = scoped.some((x) => x.kind === 'form');
  const keep = { cat: cat?.name, exam };
  const examHref = (c, x) => {
    const first = TABS.find((t) => t[1] && all.some((i) => i.exam === x && i.kind === t[1]));
    return url({ tab: first?.[0] || 'jobs', cat: c.name, exam: x });
  };

  return (
    <main className="wrap pc">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h1>📚 Padhai Corner</h1>
      <p className="muted">Always verify dates on the official website before applying.</p>

      <div className="box">
        <details>
          <summary>🎯 {exam || cat?.name || 'Choose your field'}</summary>
          <div className="chips">
            <Link className={`chip${!cat && !exam ? ' on' : ''}`} href={url({ tab: tab[0] })}>Everything</Link>
            {CATEGORIES.map((c) => <Link key={c.name} className={`chip${cat?.name === c.name ? ' on' : ''}`} href={url({ tab: tab[0], cat: c.name })}>{c.name}</Link>)}
          </div>
        </details>
        {cat && (
          <div className="chips">
            <Link className={`chip${!exam ? ' on' : ''}`} href={url({ tab: tab[0], cat: cat.name })}>All {cat.name}</Link>
            {cat.exams.map((x) => <Link key={x} className={`chip${exam === x ? ' on' : ''}`} href={url({ tab: tab[0], cat: cat.name, exam: x })}>{x}</Link>)}
          </div>
        )}
      </div>

      <nav className="tabs">
        {TABS.map(([k, kind, label, c]) => (
          <Link key={k} style={{ '--c': c }} className={`tab${tab[0] === k ? ' on' : ''}${k === 'jobs' && open ? ' blink' : ''}`} href={url({ tab: k, ...keep })}>
            {label}{kind && <span>({scoped.filter((x) => x.kind === kind).length})</span>}
          </Link>
        ))}
      </nav>

      {tab[0] === 'exams' ? CATEGORIES.map((c, n) => (
        <details key={c.name} className="box">
          <summary>{n + 1}. {c.name} ({c.exams.length})</summary>
          <div className="chips">{c.exams.map((x) => <Link key={x} className="chip" href={examHref(c, x)}>{x}</Link>)}</div>
        </details>
      )) : items.length === 0 ? <p className="muted">Nothing here yet.</p> : items.map((x) => {
        const n = x.kind === 'form' && x.last_date ? Math.round((new Date(x.last_date) - new Date(today)) / 86400000) : null;
        return (
          <article key={x.id} className="box" style={{ borderColor: tab[3] }}>
            {(x.exam || x.category) && <small style={{ color: tab[3], fontWeight: 800 }}>{x.exam || x.category}</small>}
            <h2 style={{ margin: '.2rem 0', fontSize: '1.4rem' }}>{x.title}</h2>
            {n !== null && <p style={{ fontWeight: 900, color: n <= 3 ? '#f87171' : '#22c55e' }}>⏳ {n === 0 ? 'Last day today!' : `${n} ${n === 1 ? 'day' : 'days'} left`} · Last date: {nice(x.last_date)}</p>}
            {x.photo_url && <a href={x.photo_url} target="_blank" rel="noopener noreferrer"><img src={x.photo_url} alt={x.title} style={{ width: '100%', borderRadius: 12 }} /></a>}
            {x.body && <p className="txt">{x.body}</p>}
            {FIELDS.filter(([k]) => x.sections?.[k]).map(([k, l]) => (
              <details key={k} className="sec"><summary>{l}</summary><div className="txt">{linkify(x.sections[k])}</div></details>
            ))}
            {x.link && <p><a href={x.link} target="_blank" rel="noopener noreferrer"><b>🔗 {x.kind === 'paper' ? 'Open paper' : 'Official website'}</b></a></p>}
          </article>
        );
      })}
    </main>
  );
}
