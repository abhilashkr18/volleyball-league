import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Player code -> name used inside the match archives. Add a line when a new player appears.
const CRICKET_NAMES = {
  'GZM-000001': 'Raj (Chutu)',
  'GZM-000002': 'Abhilash (Don)',
  'GZM-000003': 'Barun',
  'GZM-000004': 'Rajeev (Fuchi)',
  'GZM-000005': 'Dhruv',
  'GZM-000006': 'Zeeshan',
  'GZM-000007': 'Rehan',
  'GZM-000008': 'Rizwan',
  'GZM-000009': 'Sajid',
  'GZM-000010': 'MD Suhaib',
  'GZM-000011': 'Sarfaraz',
  'GZM-000012': 'AD (Tahsin)',
  'GZM-000013': 'Manan',
  'GZM-000014': 'Arman',
  'GZM-000015': 'Vishnu',
  'GZM-000016': 'Numaan',
  'GZM-000017': 'Aadil',
  'GZM-000018': 'Wahid',
  'GZM-000020': 'Nikhil',
  'GZM-000021': 'Rabul',
  'GZM-000022': 'Sayyad',
  'GZM-000023': 'Sarovar',
  'GZM-000024': 'Nayyar',
  'GZM-000026': 'Akash Kumar',
  'GZM-000027': 'Nilkant',
  'GZM-000029': 'Kalu',
  'GZM-000030': 'Arbind',
  'GZM-000031': 'Vivek Pal',
  'GZM-000032': 'Mahesh (Balle)',
  'GZM-000033': 'Firoz',
  'GZM-000034': 'Razul',
  'GZM-000035': 'Rehmad',
  'GZM-000036': 'Raza',
  'GZM-000037': 'Rameez',
  'GZM-000045': 'Varunesh (Banty)',
  'GZM-000048': 'Farhan',
  'GZM-000049': 'Naveen',
  'GZM-000050': 'Samsher (Arbind)',
  'GZM-000051': 'Tillu (Mohit)',
  'GZM-000052': 'Mohan (Geda)',
  'GZM-000053': 'Deepak (Deepu)',
  'GZM-000054': 'Durgesh',
  'GZM-000055': 'Chandra Prakash',
  'GZM-000056': 'Golu',
};

const VOLLEYBALL_NAMES = {
  'GZM-000012': 'AD',
  'GZM-000017': 'Adil',
  'GZM-000014': 'Arman',
  'GZM-000050': 'Arvind (Samsher)',
  'GZM-000003': 'Barun',
  'GZM-000001': 'Chutu',
  'GZM-000005': 'Dhruv',
  'GZM-000002': 'Don',
  'GZM-000056': 'Golu',
  'GZM-000010': 'MD Suhaib',
  'GZM-000013': 'Manan',
  'GZM-000020': 'Nikhil',
  'GZM-000016': 'Numan',
  'GZM-000021': 'Rabul',
  'GZM-000004': 'Rajeev',
  'GZM-000034': 'Razul',
  'GZM-000007': 'Rehan',
  'GZM-000008': 'Rizwan',
  'GZM-000009': 'Sajid',
  'GZM-000011': 'Sarfaraz',
  'GZM-000022': 'Sayyad',
  'GZM-000015': 'Vishnu',
  'GZM-000006': 'Zeeshan',
};

const PER = 30;
const CSS = `
body:has(.pmx){background:radial-gradient(circle at 0 0,rgba(168,85,247,.2),transparent 42%),radial-gradient(circle at 100% 25%,rgba(244,114,182,.16),transparent 42%),radial-gradient(circle at 30% 100%,rgba(34,211,238,.15),transparent 48%),#050B16}
.pmx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.pmx .pm-back{display:inline-block;margin-bottom:.8rem;padding:.45rem 1rem;border-radius:999px;font-weight:800;text-decoration:none;color:#67E8F9;border:1.5px solid #22D3EE;background:rgba(34,211,238,.1);box-shadow:0 0 14px rgba(34,211,238,.3)}
.pm-hero{position:relative;overflow:hidden;text-align:center;padding:2rem 1rem 1.7rem;border-radius:28px;margin:.4rem 0 1.1rem;border:2px solid rgba(192,132,252,.65);border-bottom-width:6px;background:linear-gradient(115deg,transparent 56%,rgba(244,114,182,.35) 56% 60%,transparent 60% 63%,rgba(34,211,238,.28) 63% 65%,transparent 65%),radial-gradient(circle at 10% 0,rgba(168,85,247,.5),transparent 55%),radial-gradient(circle at 95% 100%,rgba(244,114,182,.42),transparent 55%),repeating-linear-gradient(90deg,rgba(103,232,249,.05) 0 1px,transparent 1px 46px),#061423;box-shadow:0 0 44px rgba(168,85,247,.28)}
.pm-star{display:block;font-size:2.4rem;line-height:1;animation:pm-float 2s ease-in-out infinite;filter:drop-shadow(0 0 14px #C084FC)}
.pm-hero small{display:block;color:var(--soft);text-transform:uppercase;letter-spacing:.14em;font-weight:800}
.pm-hero h1{font-size:clamp(2rem,9vw,3.4rem);margin:.2rem 0;font-style:italic;text-transform:uppercase;line-height:1;color:#67E8F9;background:none;-webkit-text-fill-color:#67E8F9;text-shadow:2px 2px 0 #22D3EE,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 22px rgba(2,6,23,.8)}
.pm-big{display:inline-block;margin:.6rem 0 .2rem;padding:.1rem 1.6rem;font-family:var(--font-head),Impact,sans-serif;font-size:3.6rem;line-height:1.1;color:#F472B6;border:2px solid #F472B6;border-radius:18px;background:rgba(244,114,182,.1);text-shadow:0 0 22px rgba(244,114,182,.8);animation:pm-glow 2s ease-in-out infinite}
.pm-tabs{display:flex;gap:.7rem;justify-content:center;margin:.8rem 0 1.2rem;padding:.4rem}
.pm-tabs a{padding:.7rem 1.5rem;border-radius:12px;font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:.05em;text-decoration:none;color:var(--ch);border:2px solid var(--ch);border-bottom-width:5px;transform:skewX(-9deg);background:color-mix(in srgb,var(--ch) 13%,#061423);text-shadow:0 0 12px color-mix(in srgb,var(--ch) 70%,transparent);transition:transform .2s}
.pm-tabs a:hover{transform:skewX(-9deg) translateY(-3px)}
.pm-tabs a.on{background:var(--ch);color:var(--ink);text-shadow:none;transform:skewX(-9deg) translateY(-3px) scale(1.07);animation:pm-pulse 1.4s ease-in-out infinite}
.pm-row{display:flex;justify-content:space-between;align-items:center;gap:.6rem;padding:.8rem 1rem;margin:.55rem 0;border-radius:16px;color:inherit;text-decoration:none;border:1.5px solid color-mix(in srgb,var(--a) 40%,transparent);border-left:6px solid var(--a);background:linear-gradient(100deg,color-mix(in srgb,var(--a) 15%,#081423),#070F1D 72%);transition:transform .2s,box-shadow .2s;animation:pm-in .5s var(--d,0ms) both}
.pm-row:hover{transform:translateX(6px);box-shadow:0 10px 24px -10px color-mix(in srgb,var(--a) 75%,transparent)}
.pm-row b{color:var(--a);text-shadow:0 0 12px color-mix(in srgb,var(--a) 55%,transparent)}
.pm-row small{color:var(--soft)}
.pm-row>div:last-child{font-weight:800;color:#E0F2FE}
.pm-pg{display:flex;justify-content:center;gap:.6rem;margin:1.2rem 0}
.pm-pg .btn{border-radius:999px;color:#67E8F9;background:rgba(34,211,238,.1);border:1.5px solid #22D3EE;box-shadow:0 0 14px rgba(34,211,238,.3)}
.pm-pg .muted,.pmx .muted{color:var(--soft)}
@keyframes pm-float{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6px) rotate(4deg)}}
@keyframes pm-glow{0%,100%{box-shadow:0 0 14px rgba(244,114,182,.4)}50%{box-shadow:0 0 34px rgba(244,114,182,.95)}}
@keyframes pm-pulse{0%,100%{box-shadow:0 0 12px color-mix(in srgb,var(--ch) 40%,transparent)}50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--ch) 22%,transparent),0 0 30px color-mix(in srgb,var(--ch) 90%,transparent)}}
@keyframes pm-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pmx *{animation:none!important}}
`;

export async function generateMetadata() { return { title: 'Man of the Match | Ground Zero Muri' }; }

export default async function Potm({ params, searchParams }) {
  const code = params.code.toUpperCase();
  const sb = supabaseServer();
  let errMsg = '';
  let p = null;
  let rows = [], total = 0;
  const sport = searchParams?.sport === 'volleyball' ? 'volleyball' : 'cricket';
  const page = Math.max(1, Number(searchParams?.page) || 1);
  try {
    const r0 = await sb.from('players').select('player_code,full_name').eq('player_code', code).maybeSingle();
    if (r0.error) throw new Error(r0.error.message);
    p = r0.data;
    const from = (page - 1) * PER;
    const name = (sport === 'cricket' ? CRICKET_NAMES : VOLLEYBALL_NAMES)[code];
    if (p && name) {
      if (sport === 'cricket') {
        const r = await sb.from('archive_matches').select('no,match_date,year,score,result', { count: 'exact' }).eq('pom', name).order('no', { ascending: false }).range(from, from + PER - 1);
        if (r.error) throw new Error(r.error.message);
        rows = (r.data || []).map((m) => ({ no: m.no, href: `/archive/${m.no}`, date: String(m.match_date || m.year || ''), line: Array.isArray(m.score) ? m.score.map((s) => `${s?.runs}/${s?.wkts}`).join(' vs ') : '', sub: String(m.result || '') }));
        total = r.count || 0;
      } else {
        const r = await sb.from('volleyball_matches').select('no,match_date,sets,winner', { count: 'exact' }).eq('pom', name).order('no', { ascending: false }).range(from, from + PER - 1);
        if (r.error) throw new Error(r.error.message);
        rows = (r.data || []).map((m) => ({ no: m.no, href: `/volleyball-archive/${m.no}`, date: String(m.match_date || ''), line: Array.isArray(m.sets) ? m.sets.map((s) => (Array.isArray(s) ? s.join('-') : String(s))).join(' | ') : '', sub: `${m.winner} won` }));
        total = r.count || 0;
      }
    }
  } catch (e) {
    errMsg = String(e?.message || e);
  }
  if (!p && !errMsg) notFound();
  const pages = Math.ceil(total / PER);
  const base = `/players/${code}/potm?sport=${sport}`;
  const col = sport === 'cricket' ? '#4ADE80' : '#FB923C';
  return (
    <main className="wrap pmx">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href={`/players/${code}`} className="pm-back">← {p?.full_name || code}</Link>
      <section className="pm-hero">
        <span className="pm-star">⭐</span>
        <small>Man of the Match</small>
        <h1>{p?.full_name || code}</h1>
        <div className="pm-big">{total.toLocaleString('en-IN')}</div>
        <small>{sport} awards · estimated archive</small>
      </section>
      <nav className="pm-tabs">
        <Link href={`/players/${code}/potm?sport=cricket`} className={sport === 'cricket' ? 'on' : ''} style={{ '--ch': '#4ADE80' }}>🏏 Cricket</Link>
        <Link href={`/players/${code}/potm?sport=volleyball`} className={sport === 'volleyball' ? 'on' : ''} style={{ '--ch': '#FB923C' }}>🏐 Volleyball</Link>
      </nav>
      {errMsg && <p className="err">Could not load: {errMsg}</p>}
      {!errMsg && rows.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No Man of the Match awards found.</p>}
      {rows.map((m, i) => (
        <Link key={m.no} href={m.href} className="pm-row" style={{ '--a': col, '--d': `${Math.min(i, 12) * 40}ms` }}>
          <div><b>Match {m.no}</b><br /><small>{m.date} · {m.sub}</small></div>
          <div style={{ textAlign: 'right' }}>{m.line} →</div>
        </Link>
      ))}
      {pages > 1 && (
        <div className="pm-pg">
          {page > 1 && <Link className="btn btn-line" href={`${base}&page=${page - 1}`}>← Newer</Link>}
          <span className="muted" style={{ alignSelf: 'center' }}>Page {page} of {pages}</span>
          {page < pages && <Link className="btn btn-line" href={`${base}&page=${page + 1}`}>Older →</Link>}
        </div>
      )}
    </main>
  );
}
