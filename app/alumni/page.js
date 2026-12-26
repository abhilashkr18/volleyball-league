import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { CATS, CAT_KEYS, catOf, alumniStats, placeCounts } from '@/lib/alumni';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Alumni | Ground Zero Muri', description: 'Ground Zero Se Kahan Tak: where our old players are now, and how they can guide juniors.' };

const ASK_ERR = {
  name: 'Please write your name.', phone: 'Please write a correct 10-digit mobile number.', limit: 'Too many requests. Please try again later.',
  nomentor: 'This person is not taking requests right now.', x: 'Something went wrong. Please try again.',
};

async function ask(fd) {
  'use server';
  const sb = supabaseServer();
  const aid = Number(String(fd.get('alumni') || ''));
  const cat = String(fd.get('c') || '');
  const keep = CAT_KEYS.includes(cat) ? `&c=${cat}` : '';
  const { data } = await sb.rpc('gz_alumni_ask', {
    p_alumni: Number.isInteger(aid) && aid > 0 ? aid : 0,
    p_name: String(fd.get('name') || ''), p_phone: String(fd.get('phone') || ''), p_msg: String(fd.get('message') || ''),
  });
  if (data === 'ok') redirect(`/alumni?asked=${aid}${keep}#a${aid}`);
  redirect(`/alumni?err=${ASK_ERR[data] ? data : 'x'}&for=${aid || 0}${keep}#a${aid || 0}`);
}

const css = `
body:has(.al){background:radial-gradient(circle at 0 0,rgba(251,146,60,.18),transparent 42%),radial-gradient(circle at 100% 25%,rgba(56,189,248,.16),transparent 42%),#05070d}
.al{color:#EAF2FF;max-width:720px;margin-inline:auto;padding-bottom:3rem}.al .muted{color:#9DB2CF}
.al-hero{position:relative;overflow:hidden;text-align:center;padding:1.6rem 1rem 1.3rem;border-radius:28px;margin:.5rem 0 1rem;border:2px solid rgba(251,146,60,.65);border-bottom-width:6px;background:linear-gradient(160deg,rgba(40,22,8,.95),rgba(14,22,48,.92))}
.al-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(1.8rem,8vw,2.9rem);color:#FDBA74;-webkit-text-fill-color:#FDBA74;text-shadow:2px 2px 0 #7c2d12;background:none}
.al-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-top:.9rem}
.al-stat{border-radius:16px;padding:.6rem .2rem;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15)}.al-stat b{display:block;font-size:1.4rem;line-height:1.1}.al-stat small{font-size:.66rem;text-transform:uppercase;letter-spacing:.04em;color:#9DB2CF}
.al-chips{display:flex;flex-wrap:wrap;gap:.4rem;margin:0 0 1rem}
.al-chip{padding:.4rem .8rem;border-radius:999px;font-weight:800;font-size:.85rem;text-decoration:none;color:#EAF2FF;border:2px solid rgba(255,255,255,.25)}.al-chip.on{border-color:#FB923C;background:rgba(251,146,60,.22)}
.al-card{border-radius:22px;padding:1rem;margin-bottom:1rem;background:rgba(8,14,26,.76);border:2px solid rgba(255,255,255,.14);border-bottom-width:5px;scroll-margin-top:80px}
.al-top{display:flex;gap:.8rem;align-items:center}
.al-av{width:64px;height:64px;border-radius:50%;flex:none;object-fit:cover;display:grid;place-items:center;font-size:1.7rem;font-weight:900;border:3px solid #FB923C;background:rgba(251,146,60,.15)}
.al-card h2{margin:0;font-size:1.15rem}.al-tag{display:inline-block;margin-top:.25rem;padding:.15rem .55rem;border-radius:999px;font-size:.78rem;font-weight:800;background:rgba(251,146,60,.18);border:1px solid rgba(251,146,60,.6)}
.al-story{margin:.7rem 0 0;line-height:1.55}
.al-mentor{margin-top:.8rem;padding:.7rem;border-radius:16px;background:rgba(74,222,128,.1);border:2px solid rgba(74,222,128,.55)}
.al-mentor summary{cursor:pointer;font-weight:800;color:#86EFAC}
.al-mentor input,.al-mentor textarea{width:100%;box-sizing:border-box;margin:.25rem 0 .6rem;padding:.65rem;border-radius:10px;border:2px solid rgba(255,255,255,.25);background:#0b1220;color:#fff;font:inherit}
.al-go{width:100%;padding:.8rem;border-radius:12px;border:0;font-weight:900;text-transform:uppercase;background:linear-gradient(90deg,#4ADE80,#38BDF8);color:#04141c;font-family:inherit;font-size:1rem}
.al-ok{padding:.7rem;border-radius:12px;margin-top:.7rem;background:rgba(74,222,128,.14);border:2px solid #4ADE80;font-weight:800}.al-bad{padding:.7rem;border-radius:12px;margin-top:.7rem;background:rgba(255,77,109,.14);border:2px solid #ff4d6d;font-weight:800}
`;

export default async function Alumni({ searchParams }) {
  const sb = supabaseServer();
  const cat = CAT_KEYS.includes(searchParams?.c) ? searchParams.c : '';
  const { data } = await sb.from('gz_alumni').select('*').eq('active', true).order('batch_year', { ascending: true });
  const all = data || [];
  const codes = all.map((a) => a.player_code).filter(Boolean);
  const { data: pl } = codes.length ? await sb.from('players').select('player_code,photo_url').in('player_code', codes) : { data: [] };
  const photoOf = Object.fromEntries((pl || []).map((p) => [p.player_code, p.photo_url]));
  const st = alumniStats(all);
  const shown = all.filter((a) => !cat || a.cat === cat);
  const places = placeCounts(all).slice(0, 8);
  const asked = Number(searchParams?.asked) || 0;
  const errFor = Number(searchParams?.for) || 0;
  const errKey = searchParams?.err;

  return (
    <main className="wrap al">
      <style>{css}</style>
      <section className="al-hero">
        <div style={{ fontSize: '2.2rem' }}>🧭</div>
        <h1>Ground Zero Se Kahan Tak</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Players who started here and where life took them.</p>
        <div className="al-stats">
          <div className="al-stat"><b>{st.total}</b><small>Alumni</small></div>
          <div className="al-stat"><b>{st.uniform}</b><small>Army / Police</small></div>
          <div className="al-stat"><b>{st.abroad}</b><small>Abroad</small></div>
          <div className="al-stat"><b>{st.mentors}</b><small>Mentors</small></div>
        </div>
      </section>

      {places.length > 0 && <p className="muted" style={{ margin: '0 0 .8rem' }}>📍 {places.map(([p, n]) => `${p}${n > 1 ? ` (${n})` : ''}`).join(' · ')}</p>}

      <div className="al-chips">
        <Link href="/alumni" className={`al-chip${cat ? '' : ' on'}`}>All</Link>
        {CATS.filter(([k]) => all.some((a) => a.cat === k)).map(([k, l, i]) => <Link key={k} href={`/alumni?c=${k}`} className={`al-chip${cat === k ? ' on' : ''}`}>{i} {l}</Link>)}
      </div>

      {shown.length === 0 && <p className="muted">{all.length ? 'Nobody in this group yet.' : 'The first alumni stories are coming soon.'}</p>}

      {shown.map((a) => {
        const [, label, icon] = catOf(a.cat);
        const photo = photoOf[a.player_code] || a.photo_url;
        return (
          <article key={a.id} id={`a${a.id}`} className="al-card">
            <div className="al-top">
              {photo ? <img className="al-av" src={photo} alt={a.name} /> : <div className="al-av">{String(a.name || '?')[0]}</div>}
              <div style={{ minWidth: 0 }}>
                <h2>{a.name}</h2>
                <div className="muted" style={{ fontSize: '.88rem' }}>{[a.role_title, a.place].filter(Boolean).join(' · ')}{a.batch_year ? `${a.role_title || a.place ? ' · ' : ''}played ${a.batch_year}` : ''}</div>
                <span className="al-tag">{icon} {label}</span>
              </div>
            </div>
            {a.story ? <p className="al-story">{a.story}</p> : null}
            {a.player_code ? <p style={{ margin: '.6rem 0 0' }}><Link href={`/players/${a.player_code}`} className="al-chip">👤 Player profile</Link></p> : null}

            {a.mentor && (
              <details className="al-mentor" open={asked === a.id || errFor === a.id}>
                <summary>🤝 Ask {String(a.name).split(' ')[0]} for guidance</summary>
                {a.mentor_note ? <p className="muted" style={{ margin: '.5rem 0' }}>Can help with: {a.mentor_note}</p> : null}
                {asked === a.id ? (
                  <div className="al-ok">✅ Request sent. Ground Zero will connect you soon.</div>
                ) : (
                  <form action={ask}>
                    <input type="hidden" name="alumni" value={a.id} />
                    <input type="hidden" name="c" value={cat} />
                    <label>Your name</label><input name="name" required minLength={2} maxLength={60} />
                    <label>Your mobile number</label><input name="phone" type="tel" inputMode="numeric" required maxLength={15} />
                    <label>What do you want to ask? (optional)</label><textarea name="message" rows={2} maxLength={300} />
                    <button className="al-go">Send request</button>
                    <p className="muted" style={{ margin: '.5rem 0 0', fontSize: '.8rem' }}>Your number is seen only by the Ground Zero admin, not shown on the site.</p>
                    {errFor === a.id && errKey ? <div className="al-bad">{ASK_ERR[errKey] || ASK_ERR.x}</div> : null}
                  </form>
                )}
              </details>
            )}
          </article>
        );
      })}
    </main>
  );
}
