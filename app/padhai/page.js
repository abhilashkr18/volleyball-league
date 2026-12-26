import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Padhai corner | Ground Zero Muri' };

const box = { border: '2px solid #3b82f6', borderRadius: 14, padding: '.8rem', marginBottom: '.7rem' };
const nice = (d) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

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
        {n !== null && <p style={{ margin: '.3rem 0', fontWeight: 800, color: n <= 3 ? '#f87171' : '#22c55e' }}>⏳ {n === 0 ? 'Aaj aakhri din!' : `${n} din baaki`} · {nice(x.last_date)}</p>}
        {x.body && <p style={{ margin: '.3rem 0', whiteSpace: 'pre-line' }}>{x.body}</p>}
        {x.link && <a href={x.link} target="_blank" rel="noopener noreferrer">{x.kind === 'paper' ? '📄 Paper kholo' : '🔗 Link kholo'}</a>}
      </div>
    );
  };
  const section = (title, list, empty) => (<><h2>{title}</h2>{list.length ? list.map(card) : <p className="muted">{empty}</p>}</>);
  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <h1>📚 Padhai corner</h1>
      <p className="muted">Form bharne se pehle official website pe date zaroor check karo.</p>
      {section('📝 Naukri aur admission form', forms, 'Abhi koi form nahi.')}
      {section('📄 Purane paper', all.filter((x) => x.kind === 'paper'), 'Abhi koi paper nahi.')}
      {section('💡 Seniors ki salah', all.filter((x) => x.kind === 'tip'), 'Abhi koi salah nahi.')}
    </main>
  );
}
