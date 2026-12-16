import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import CharShare from '@/components/CharShare';
import { CHAR_CSS } from '@/components/CharTags';
import { resolveChars } from '@/lib/characters';

export const dynamic = 'force-dynamic';

async function load(code) {
  const sb = supabaseServer();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url').eq('player_code', code.toUpperCase()).maybeSingle();
  if (!p) return null;
  const { data: career } = await sb.from('player_career').select('stats,other,archive,card').eq('player_code', p.player_code).maybeSingle();
  return { p, data: resolveChars(p.player_code, career), career };
}

export async function generateMetadata({ params }) {
  const r = await load(params.code);
  if (!r) return { title: 'Character' };
  return { title: `${r.p.full_name} = ${r.data.chars[0].e} ${r.data.chars[0].name} | Ground Zero Muri`, description: r.data.chars.map((c) => c.name).join(' · ') };
}

export default async function CharacterCard({ params }) {
  const r = await load(params.code);
  if (!r) notFound();
  const { p, data } = r;
  const [main, ...side] = data.chars;
  const x = data.x;
  const text = `${p.full_name} = ${main.e} ${main.name} (${data.rarity.name}) 💀 Tumhara character kaun? Ground Zero Muri`;
  return (
    <main className="wrap gcp" style={{ '--c1': main.c1, '--c2': main.c2 }}>
      <style>{CHAR_CSS}{`
.gcp{max-width:560px}
.gcp-card{margin-top:1rem;border:4px solid var(--c1);padding:1.2rem;position:relative;overflow:hidden;
 background:radial-gradient(circle at 70% 0%,color-mix(in srgb,var(--c1) 35%,transparent),transparent 55%),linear-gradient(160deg,color-mix(in srgb,var(--c2) 70%,#000),#05050c 70%);
 box-shadow:0 0 40px color-mix(in srgb,var(--c1) 50%,transparent),10px 10px 0 var(--c1);
 clip-path:polygon(0 0,calc(100% - 26px) 0,100% 26px,100% 100%,26px 100%,0 calc(100% - 26px))}
.gcp-top{display:flex;justify-content:space-between;font-size:.66rem;letter-spacing:.24em;text-transform:uppercase;opacity:.9;font-weight:800}
.gcp-photo{width:150px;height:150px;border-radius:0;object-fit:cover;border:4px solid var(--c1);box-shadow:6px 6px 0 var(--c1);margin:1rem auto .6rem;display:block;
 clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,18px 100%,0 calc(100% - 18px))}
.gcp-init{display:flex;align-items:center;justify-content:center;font-size:4rem;background:#0008}
.gcp-nm{text-align:center;font-size:1.1rem;opacity:.9;margin:0}
.gcp-eq{text-align:center;font-size:.8rem;letter-spacing:.3em;margin:.2rem 0}
.gcp-main{text-align:center;font-size:2.4rem;font-weight:900;text-transform:uppercase;line-height:1.05;text-shadow:0 0 22px var(--c1),3px 3px 0 #000;margin:.3rem 0}
.gcp-e{text-align:center;font-size:4rem;filter:drop-shadow(0 0 18px var(--c1));line-height:1.1}
.gcp-u{text-align:center;color:var(--c1);letter-spacing:.3em;font-size:.75rem;font-weight:900;text-transform:uppercase}
.gcp-why{text-align:center;font-size:.9rem;margin:.5rem 0 1rem;opacity:.9}
.gcp-side{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
.gcp-rar{margin:1rem auto 0;display:table;padding:.3rem .9rem;border:3px solid currentColor;font-weight:900;letter-spacing:.3em;font-size:.8rem}
.gcp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem;margin-top:1rem;text-align:center}
.gcp-stats div{border:2px solid #ffffff30;padding:.4rem .2rem;background:#0006}
.gcp-stats b{display:block;font-size:1.05rem}.gcp-stats small{font-size:.6rem;letter-spacing:.12em;opacity:.7}
.gcp-foot{text-align:center;font-size:.6rem;letter-spacing:.3em;opacity:.55;margin-top:1rem}
.gcp-actions{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem;align-items:center}
.gcp-actions button{flex:1;min-width:130px;padding:.8rem 1rem;font-weight:900;border:3px solid var(--c1);background:var(--c1);color:#000;cursor:pointer;letter-spacing:.06em}
`}</style>
      <p><Link href={`/players/${p.player_code}`}>← {p.full_name} ka profile</Link></p>
      <div className="gcp-card">
        <div className="gcp-top"><span>Ground Zero Muri</span><span>Character Card</span></div>
        {p.photo_url ? <Avatar thumb="md" className="gcp-photo" src={p.photo_url} alt={p.full_name} /> : <div className="gcp-photo gcp-init">{p.full_name[0]}</div>}
        <p className="gcp-nm">{p.full_name}</p>
        <div className="gcp-eq">= IS =</div>
        <div className="gcp-e">{main.e}</div>
        <div className="gcp-main">{main.name}</div>
        <div className="gcp-u">{main.uni}</div>
        <div className="gcp-why">{main.reason}</div>
        <div className="gcp-side">
          {side.map((c) => (
            <div key={c.id} className="gc-b" style={{ '--c1': c.c1, '--c2': c.c2 }}>
              <div className="e">{c.e}</div><div className="u">{c.uni}</div><div className="nm" style={{ fontSize: '1rem' }}>{c.name}</div><div className="why">{c.reason}</div>
            </div>
          ))}
        </div>
        <div className="gcp-rar" style={{ color: data.rarity.c }}>{data.rarity.name}</div>
        {x.has && (
          <div className="gcp-stats">
            <div><b>{x.M}</b><small>MATCH</small></div><div><b>{x.runs}</b><small>RUN</small></div>
            <div><b>{x.wk}</b><small>WICKET</small></div><div><b>{x.sixes}</b><small>SIX</small></div>
          </div>
        )}
        <div className="gcp-foot">{p.player_code}</div>
      </div>
      <CharShare text={text} />
    </main>
  );
}
