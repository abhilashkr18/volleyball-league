import { supabaseServer } from '@/lib/supabase/server';
import { FIELDS } from '@/lib/padhai';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Padhai corner | Ground Zero Muri' };

const box = { border: '2px solid #3b82f6', borderRadius: 14, padding: '.8rem', marginBottom: '.7rem' };
const nice = (d) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

const wrap = { whiteSpace: 'pre-line', overflowWrap: 'anywhere' };
const linkify = (t) => String(t).split(/(https?:\/\/\S+)/g).map((part, i) => (/^https?:\/\//.test(part) ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a> : part));

export default async function Padhai() {
  const { data } = await supabaseServer().from('gz_padhai').select('*').order('created_at', { ascending: false });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const all = data || [];
  const forms = all.filter((x) => x.kind === 'form' && (!x.last_date || x.last_date >= today)).sort((a, b) => String(a.last_date || '9999').localeCompare(String(b.last_date || '9999')));
  const left = (d) => Math.round((new Date(d) - new Date(today)) / 86400000);
  const card = (x) => {
    const n = x.kind === 'form' && x.last_date ? left(x.last_date) : null;
    return (
      <div key={x.id} style={box}>
        <b style={{ fontSize: '1.1rem' }}>{x.title}</b>
        {n !== null && <p style={{ margin: '.3rem 0', fontWeight: 800, color: n <= 3 ? '#f87171' : '#22c55e' }}>⏳ {n === 0 ? 'Last day today!' : `${n} days left`} · Last date: {nice(x.last_date)}</p>}
        {x.photo_url && <a href={x.photo_url} target="_blank" rel="noopener noreferrer"><img src={x.photo_url} alt={x.title} style={{ width: '100%', borderRadius: 10, margin: '.4rem 0' }} /></a>}
        {x.body && <p style={{ margin: '.3rem 0', ...wrap }}>{x.body}</p>}
        {FIELDS.filter(([k]) => x.sections?.[k]).map(([k, l]) => (
          <details key={k} style={{ borderTop: '1px solid #3b82f666', padding: '.5rem 0' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#60a5fa' }}>{l}</summary>
            <div style={{ marginTop: '.4rem', ...wrap }}>{linkify(x.sections[k])}</div>
          </details>
        ))}
        {x.link && <p><a href={x.link} target="_blank" rel="noopener noreferrer">{x.kind === 'paper' ? '📄 Open paper' : '🔗 Official website / Apply'}</a></p>}
      </div>
    );
  };
  const section = (title, list, empty) => (<><h2>{title}</h2>{list.length ? list.map(card) : <p className="muted">{empty}</p>}</>);
  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <h1>📚 Padhai corner</h1>
      <p className="muted">Always verify the dates on the official website before applying.</p>
      {section('📝 Job and Admission Forms', forms, 'No forms available right now.')}
      {section('📄 Previous Year Papers', all.filter((x) => x.kind === 'paper'), 'No papers yet.')}
      {section('💡 Advice from Seniors', all.filter((x) => x.kind === 'tip'), 'No advice yet.')}
    </main>
  );
}
