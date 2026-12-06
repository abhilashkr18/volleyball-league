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
.pm-hero{text-align:center;padding:1.8rem 1rem;border-radius:22px;margin:.6rem 0 1rem;border:1px solid rgba(245,184,32,.45);background:radial-gradient(circle at 10% 0,rgba(245,184,32,.25),transparent 50%),radial-gradient(circle at 95% 100%,rgba(255,106,0,.2),transparent 50%),#0A0A0D}
.pm-hero small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.12em}
.pm-hero h1{font-size:clamp(1.8rem,7vw,2.8rem);margin:.2rem 0;background:linear-gradient(90deg,#fff,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
.pm-big{font-family:var(--font-head),Impact,sans-serif;font-size:2.6rem;color:#F5B820}
.pm-tabs{display:flex;gap:.5rem;justify-content:center;margin:.4rem 0 1rem}
.pm-tabs a{padding:.45rem 1.1rem;border-radius:999px;font-weight:800;text-decoration:none;color:var(--ch);border:1.5px solid var(--ch)}
.pm-tabs a.on{background:var(--ch);color:#111}
.pm-row{display:flex;justify-content:space-between;align-items:center;gap:.6rem;padding:.8rem 1rem;margin:.5rem 0;border-radius:14px;color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.12);border-left:5px solid var(--a);background:#101014}
.pm-row:hover{border-color:var(--a)}
.pm-row b{color:var(--a)}
.pm-row small{color:#B4B4BE}
.pm-pg{display:flex;justify-content:center;gap:.6rem;margin:1rem 0}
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
  const col = sport === 'cricket' ? '#22C55E' : '#FF6A00';
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href={`/players/${code}`} className="muted">← {p?.full_name || code}</Link>
      <section className="pm-hero">
        <small>⭐ Man of the Match</small>
        <h1>{p?.full_name || code}</h1>
        <div className="pm-big">{total.toLocaleString('en-IN')}</div>
        <small>{sport} awards · estimated archive</small>
      </section>
      <nav className="pm-tabs">
        <Link href={`/players/${code}/potm?sport=cricket`} className={sport === 'cricket' ? 'on' : ''} style={{ '--ch': '#22C55E' }}>🏏 Cricket</Link>
        <Link href={`/players/${code}/potm?sport=volleyball`} className={sport === 'volleyball' ? 'on' : ''} style={{ '--ch': '#FF6A00' }}>🏐 Volleyball</Link>
      </nav>
      {errMsg && <p className="err">Could not load: {errMsg}</p>}
      {!errMsg && rows.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No Man of the Match awards found.</p>}
      {rows.map((m) => (
        <Link key={m.no} href={m.href} className="pm-row" style={{ '--a': col }}>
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
