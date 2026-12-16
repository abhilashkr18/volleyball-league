import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { CHARS, UNIVERSES, charById } from '@/lib/characters';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Character Wall | Ground Zero Muri' };

async function allRows(make) {
  const out = [];
  for (let from = 0; from < 20000; from += 500) {
    const { data, error } = await make().range(from, from + 499);
    if (error) break;
    out.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return out;
}

export default async function CharacterWall() {
  const sb = supabaseServer();
  const [asg, careers, players] = await Promise.all([
    allRows(() => sb.from('gz_player_chars').select('player_code,chars').order('player_code')),
    allRows(() => sb.from('player_career').select('player_code,card').not('card', 'is', null).order('player_code')),
    allRows(() => sb.from('players').select('player_code,full_name').order('player_code')),
  ]);
  const name = Object.fromEntries(players.map((p) => [p.player_code, p.full_name]));
  const manual = Object.fromEntries(careers.filter((c) => Array.isArray(c.card?.chars)).map((c) => [c.player_code, c.card.chars]));
  const owner = {};
  for (const r of asg) {
    const used = new Set();
    for (let i = 0; i < 3; i++) {
      const id = [manual[r.player_code]?.[i], r.chars?.[i]].find((v) => v && charById(v) && !used.has(v));
      if (id) { used.add(id); if (!owner[id] || i < owner[id].slot) owner[id] = { code: r.player_code, slot: i }; }
    }
  }
  const claimed = CHARS.filter((c) => owner[c.id]).length;
  return (
    <main className="wrap cw" style={{ maxWidth: 1100 }}>
      <style>{`
.cw h1{text-align:center;letter-spacing:.12em;text-transform:uppercase;background:linear-gradient(90deg,#ff3d00,#ffd54a,#ff3d00);-webkit-background-clip:text;background-clip:text;color:transparent;margin:.4rem 0}
.cw-sub{text-align:center;opacity:.8;margin-bottom:1rem}
.cw-bar{height:12px;border-radius:6px;background:#ffffff14;overflow:hidden;max-width:420px;margin:.5rem auto 1.4rem}.cw-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff3d00,#ffd54a)}
.cw h2{margin:1.6rem 0 .6rem;font-size:1rem;letter-spacing:.22em;text-transform:uppercase;border-bottom:2px solid #ffffff22;padding-bottom:.3rem}
.cw-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:.7rem}
.cw-t{--c1:#fff;position:relative;padding:.7rem .6rem;border-radius:12px;border:2px solid var(--c1);text-align:center;
 background:linear-gradient(160deg,color-mix(in srgb,var(--c1) 28%,#000),#07070f 80%);box-shadow:0 0 18px color-mix(in srgb,var(--c1) 40%,transparent);display:block;color:#fff;text-decoration:none}
.cw-t .e{font-size:1.8rem;filter:drop-shadow(0 0 8px var(--c1))}
.cw-t .n{font-weight:900;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase}
.cw-t .o{font-size:.72rem;margin-top:.25rem;color:var(--c1);font-weight:800}
.cw-t.open{filter:grayscale(1);opacity:.45;box-shadow:none;border-style:dashed}
.cw-t.open .o{color:#fff}
`}</style>
      <p><Link href="/">← Home</Link></p>
      <h1>🧬 Character Wall</h1>
      <p className="cw-sub">{claimed} / {CHARS.length} characters kisi na kisi ke naam. <Link href="/battle">⚔️ Battle karo</Link></p>
      <div className="cw-bar"><i style={{ width: `${(claimed / CHARS.length) * 100}%` }} /></div>
      {claimed === 0 && <p className="panel">Abhi characters baante nahi gaye. Admin ko /admin/characters par "Shuffle" dabana hai.</p>}
      {UNIVERSES.map((u) => (
        <section key={u}>
          <h2>{u}</h2>
          <div className="cw-g">
            {CHARS.filter((c) => c.uni === u).map((c) => {
              const o = owner[c.id];
              const inner = (<><div className="e">{c.e}</div><div className="n">{c.name}</div><div className="o">{o ? `${name[o.code] || o.code}${o.slot === 0 ? ' 👑' : ''}` : 'OPEN'}</div></>);
              return o
                ? <Link key={c.id} href={`/players/${o.code}/character`} className="cw-t" style={{ '--c1': c.c1 }}>{inner}</Link>
                : <div key={c.id} className="cw-t open" style={{ '--c1': c.c1 }}>{inner}</div>;
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
