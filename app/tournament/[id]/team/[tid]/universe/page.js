import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import CharShare from '@/components/CharShare';
import { CHAR_CSS, Fx, CharCard } from '@/components/CharTags';
import { resolveChars } from '@/lib/characters';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const sb = supabaseServer();
  const { data: t } = await sb.from('teams').select('name').eq('id', params.tid).maybeSingle();
  return { title: `${t?.name || 'Team'} Universe | Ground Zero Muri` };
}

export default async function TeamUniverse({ params }) {
  const sb = supabaseServer();
  const { data: team } = await sb.from('teams').select('id,name,logo_url,competition_id').eq('id', params.tid).maybeSingle();
  if (!team) notFound();
  const { data: sq } = await sb.from('competition_players').select('player_id,players(id,player_code,full_name,is_guest)').eq('competition_id', team.competition_id).eq('team_id', team.id);
  const list = (sq || []).map((r) => r.players).filter(Boolean);
  const codes = list.filter((p) => !p.is_guest).map((p) => p.player_code);
  const { data: cr } = codes.length ? await sb.from('player_career').select('player_code,stats,other,archive,card').in('player_code', codes) : { data: [] };
  const { data: as } = codes.length ? await sb.from('gz_player_chars').select('player_code,chars').in('player_code', codes) : { data: [] };
  const cm = Object.fromEntries((cr || []).map((c) => [c.player_code, c]));
  const am = Object.fromEntries((as || []).map((c) => [c.player_code, c.chars]));
  const rows = list.map((p) => {
    const d = resolveChars(p.player_code, p.is_guest ? null : cm[p.player_code], p.is_guest ? null : am[p.player_code]);
    return { p, d, main: d.chars[0] };
  });
  const cnt = {};
  rows.forEach((r) => { cnt[r.main.uni] = (cnt[r.main.uni] || 0) + 1; });
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const first = rows.find((r) => r.main.uni === top?.[0])?.main;
  const text = `${team.name} ka Universe: ${top ? top[0].toUpperCase() : ''} 🔥 ${rows.slice(0, 4).map((r) => `${r.p.full_name.split(' ')[0]}=${r.main.name}`).join(', ')}… Ground Zero Muri`;
  return (
    <main className="wrap tu" style={{ maxWidth: 980 }}>
      <style>{CHAR_CSS + `
.tu h1{margin:.3rem 0;letter-spacing:.1em;text-transform:uppercase}
.tu-uni{display:inline-block;margin:.4rem 0 .2rem;padding:.4rem .9rem;border:3px solid #ffd54a;border-radius:8px;font-weight:900;letter-spacing:.2em;text-transform:uppercase;box-shadow:0 0 22px #ff3d0066}
.tu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:2.2rem 1.2rem;padding-top:42px;margin-top:.5rem}
.tu-pn{font-size:.78rem;opacity:.9;font-weight:800;letter-spacing:.06em;margin-bottom:34px;position:relative;z-index:5}
.tu-g{display:inline-block;font-size:.55rem;letter-spacing:.2em;border:1px solid #fff6;padding:.05rem .3rem;margin-left:.3rem;border-radius:3px}
.tu .cc .e{font-size:2.1rem}.tu .cc .nm{font-size:1rem}
`}</style>
      <p><Link href={`/tournament/${team.competition_id}/team/${team.id}`}>← {team.name}</Link></p>
      <h1>🎭 {team.name} · Team Universe</h1>
      {top && <div className="tu-uni" style={{ color: first?.c1 }}>🔥 {top[0]} Squad · {top[1]} / {rows.length}</div>}
      {rows.length === 0 && <p className="panel">Is team ke players abhi add nahi hue.</p>}
      <div className="tu-grid">
        {rows.map(({ p, main }) => (
          <div key={p.id}>
            <div className="tu-pn">{p.full_name}{p.is_guest && <span className="tu-g">GUEST</span>}</div>
            <Fx c={main} kind="sm"><CharCard c={main} /></Fx>
          </div>
        ))}
      </div>
      {rows.length > 0 && <CharShare text={text} />}
    </main>
  );
}
