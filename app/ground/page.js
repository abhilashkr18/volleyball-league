import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { STATES } from '@/lib/groundStates';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ground Diary and Status | Ground Zero Muri', description: 'Is the ground open today? What is happening at Ground Zero Muri.' };

const ago = (s) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  if (m < 43200) return `${Math.round(m / 1440)} d ago`;
  return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
};

export default async function GroundPage() {
  const { data } = await supabaseServer().rpc('gz_ground_get', { p_limit: 40 });
  const st = data && data.status ? data.status : null;
  const diary = (data && data.diary) || [];
  const s = st && STATES[st.state] ? STATES[st.state] : STATES.open;
  return (
    <main className="wrap" style={{ maxWidth: 680, paddingBottom: '3rem' }}>
      <style>{`
.gd-hero{position:relative;text-align:center;border-radius:26px;padding:1.6rem 1rem;margin:.6rem 0 1.2rem;background:linear-gradient(160deg,rgba(14,30,52,.95),rgba(30,12,40,.92));border:3px solid var(--c);box-shadow:0 0 28px var(--c2);overflow:hidden}
.gd-hero:before{content:"";position:absolute;inset:-60%;background:conic-gradient(from 0deg,transparent 0 72%,var(--c2),transparent);animation:gdspin 6s linear infinite;opacity:.5}
.gd-hero>*{position:relative}
@keyframes gdspin{to{transform:rotate(360deg)}}
.gd-big{font-size:clamp(1.7rem,8vw,2.6rem);font-weight:900;font-style:italic;text-transform:uppercase;line-height:1.05;margin:.2rem 0;color:var(--c);text-shadow:2px 2px 0 rgba(0,0,0,.6)}
.gd-card{padding:.85rem 1rem;border-radius:18px;margin-bottom:.7rem;background:rgba(8,14,26,.7);border:2px solid rgba(255,255,255,.12);border-left:6px solid #38bdf8}
.gd-card:nth-child(3n+2){border-left-color:#f472b6}.gd-card:nth-child(3n+3){border-left-color:#facc15}
.gd-meta{display:flex;justify-content:space-between;gap:.5rem;font-size:.78rem;color:#9DB2CF;margin-top:.35rem}
      `}</style>
      <section className="gd-hero" style={{ '--c': s.color, '--c2': `${s.color}88` }}>
        <div style={{ fontSize: '3rem', lineHeight: 1 }}>{s.icon}</div>
        <div className="gd-big">{s.text}</div>
        {st && st.note ? <div style={{ fontWeight: 700 }}>{st.note}</div> : null}
        {st ? <div className="muted" style={{ fontSize: '.8rem', marginTop: '.4rem' }}>Updated {ago(st.updated_at)}{st.by && st.by !== 'system' ? ` by ${st.by}` : ''}</div> : null}
      </section>
      <h2 style={{ fontStyle: 'italic', textTransform: 'uppercase' }}>📓 Ground Diary</h2>
      {diary.length === 0 && <p className="muted">No lines yet. The volunteers will write here.</p>}
      {diary.map((d) => (
        <div className="gd-card" key={d.id}>
          <div style={{ overflowWrap: 'anywhere' }}>{d.body}</div>
          <div className="gd-meta"><span>✍️ {d.author_name}</span><span>{ago(d.created_at)}</span></div>
        </div>
      ))}
      <p style={{ marginTop: '1.5rem' }}><Link href="/volunteer/register" className="btn btn-line">Become a volunteer</Link></p>
    </main>
  );
}
