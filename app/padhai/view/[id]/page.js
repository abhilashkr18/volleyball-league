import { notFound } from 'next/navigation';
import { FIELDS } from '@/lib/padhai';
import { supabaseServer } from '@/lib/supabase/server';
import { Style, nice, daysLeft } from '@/lib/padhaiView';

export const dynamic = 'force-dynamic';

const linkify = (t) => String(t).split(/(https?:\/\/\S+)/g).map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a> : p));

export default async function View({ params }) {
  if (!/^\d+$/.test(params.id)) notFound();
  const { data: x } = await supabaseServer().from('gz_padhai').select('*').eq('id', params.id).maybeSingle();
  if (!x) notFound();
  const n = x.kind === 'form' && x.last_date ? daysLeft(x.last_date) : null;
  return (
    <main className="wrap pd">
      <Style />
      <p style={{ color: '#60a5fa', fontWeight: 800 }}>{x.exam || x.category || ''}</p>
      <h1 style={{ fontSize: 'clamp(1.8rem,8vw,2.6rem)' }}>{x.title}</h1>
      {n !== null && <p style={{ fontWeight: 900, fontSize: '1.2rem', color: n <= 3 ? '#f87171' : '#22c55e' }}>{n < 0 ? 'Applications closed' : n === 0 ? '⏳ Last day today' : `⏳ ${n} day${n > 1 ? 's' : ''} left`} · {nice(x.last_date)}</p>}
      {x.photo_url && <a href={x.photo_url} target="_blank" rel="noopener noreferrer"><img src={x.photo_url} alt={x.title} style={{ width: '100%', borderRadius: 16, marginBottom: '1rem' }} /></a>}
      {x.body && <div className="sec"><h2>Overview</h2><div className="txt">{linkify(x.body)}</div></div>}
      {FIELDS.filter(([k]) => x.sections?.[k]).map(([k, l]) => <div key={k} className="sec"><h2>{l}</h2><div className="txt">{linkify(x.sections[k])}</div></div>)}
      {x.link && <a className="row" style={{ '--c': '#22c55e' }} href={x.link} target="_blank" rel="noopener noreferrer"><span className="ic">🔗</span><span className="nm"><b>{x.kind === 'paper' ? 'Open Paper' : 'Official Website'}</b><small>Verify details before applying</small></span><span className="num">›</span></a>}
    </main>
  );
}
