import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import CharShare from '@/components/CharShare';
import { CHAR_CSS, Fx, CharCard } from '@/components/CharTags';
import { resolveChars } from '@/lib/characters';

export const dynamic = 'force-dynamic';

async function load(code) {
  const sb = supabaseServer();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url').eq('player_code', code.toUpperCase()).maybeSingle();
  if (!p) return null;
  const { data: career } = await sb.from('player_career').select('stats,other,archive,card').eq('player_code', p.player_code).maybeSingle();
  const { data: as } = await sb.from('gz_player_chars').select('chars').eq('player_code', p.player_code).maybeSingle();
  return { p, data: resolveChars(p.player_code, career, as?.chars) };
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
  const [main, s1, s2] = data.chars;
  const x = data.x;
  const text = `${p.full_name} = ${main.e} ${main.name} (${data.rarity.name}) 💀 Tumhara character kaun? Ground Zero Muri`;
  return (
    <main className="wrap gcp" style={{ '--c1': main.c1 }}>
      <style>{CHAR_CSS + `
.gcp{max-width:560px;padding-top:1rem}
.gcp .hero{padding:1.1rem 1rem 1.2rem;text-align:center;position:relative;z-index:3}
.gcp-top{display:flex;justify-content:space-between;font-size:.62rem;letter-spacing:.24em;text-transform:uppercase;opacity:.85;font-weight:800}
.gcp-photo{width:140px;height:140px;object-fit:cover;border:3px solid var(--c1);border-radius:14px;box-shadow:0 0 24px var(--c1);margin:1rem auto .6rem;display:block}
.gcp-init{display:flex;align-items:center;justify-content:center;font-size:4rem;background:#0008}
.gcp-nm{font-size:1.1rem;margin:0;opacity:.95}
.gcp-eq{font-size:.75rem;letter-spacing:.35em;margin:.3rem 0;opacity:.8}
.gcp-sides{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;margin:2.6rem .2rem 0}
.gcp-rar{margin:1.3rem auto 0;display:table;padding:.3rem .9rem;border:3px solid currentColor;border-radius:6px;font-weight:900;letter-spacing:.3em;font-size:.8rem;box-shadow:0 0 18px currentColor}
.gcp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem;margin-top:1rem}
.gcp-stats div{border:1px solid #ffffff30;border-radius:8px;padding:.4rem .2rem;background:#0006}
.gcp-stats b{display:block;font-size:1.05rem}.gcp-stats small{font-size:.58rem;letter-spacing:.12em;opacity:.7}
.gcp-foot{font-size:.58rem;letter-spacing:.3em;opacity:.55;margin-top:1rem}
.gcp-actions{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.6rem;align-items:center}
.gcp-actions button{flex:1;min-width:130px;padding:.85rem 1rem;font-weight:900;border:0;border-radius:10px;background:linear-gradient(135deg,#ff3d00,#ffb300);color:#000;cursor:pointer;letter-spacing:.06em}
`}</style>
      <p><Link href={`/players/${p.player_code}`}>← {p.full_name} ka profile</Link></p>
      <div style={{ marginTop: '3.4rem' }}>
        <Fx c={main} kind="lg">
          <div className="hero">
            <div className="gcp-top"><span>Ground Zero Muri</span><span>Character Card</span></div>
            {p.photo_url ? <Avatar thumb="md" className="gcp-photo" src={p.photo_url} alt={p.full_name} /> : <div className="gcp-photo gcp-init">{p.full_name[0]}</div>}
            <p className="gcp-nm">{p.full_name}</p>
            <div className="gcp-eq">= IS =</div>
            <div className="main"><CharCard c={main} main /></div>
            <div className="gcp-rar" style={{ color: data.rarity.c }}>{data.rarity.name}</div>
            {x.has && (
              <div className="gcp-stats">
                <div><b>{x.M}</b><small>MATCH</small></div><div><b>{x.runs}</b><small>RUN</small></div>
                <div><b>{x.wk}</b><small>WICKET</small></div><div><b>{x.sixes}</b><small>SIX</small></div>
              </div>
            )}
            <div className="gcp-foot">{p.player_code}</div>
          </div>
        </Fx>
      </div>
      <div className="gcp-sides">
        <Fx c={s1} kind="sm"><CharCard c={s1} /></Fx>
        <Fx c={s2} kind="sm"><CharCard c={s2} /></Fx>
      </div>
      <CharShare text={text} />
    </main>
  );
}
