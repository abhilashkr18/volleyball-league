import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { loadTournament, playerStats } from '@/lib/tournament';
import { rupee } from '@/lib/auction';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Paisa vasool meter | Ground Zero Muri' };

const tag = (r) => (r >= 1.2 ? ['🔥 Paisa vasool', '#22c55e'] : r <= 0.6 ? ['💀 Mehenga flop', '#f87171'] : ['👍 Theek-thaak', '#FFC83D']);

export default async function VasoolPage({ params }) {
  const sb = supabaseServer();
  const T = await loadTournament(sb, params.id);
  if (!T) notFound();
  const { data: a } = await sb.from('gz_auctions').select('id').eq('competition_id', params.id).maybeSingle();
  if (!a) notFound();
  const { data: lots } = await sb.from('gz_auction_lots').select('player_id,foreign_name,sold_price,sold_team_id').eq('auction_id', a.id).eq('status', 'sold');
  const byId = new Map(), byName = new Map();
  for (const l of lots || []) {
    if (l.player_id != null) byId.set(String(l.player_id), l);
    else if (l.foreign_name) byName.set(l.foreign_name.trim().toLowerCase(), l);
  }
  // Sirf wahi jo auction me bike aur kam se kam ek match khele
  const rows = playerStats(T).list.map((s) => {
    const p = T.pmap[String(s.id)];
    const lot = byId.get(String(s.id)) || byName.get(String(p?.full_name || '').trim().toLowerCase());
    if (!p || !lot || !(Number(lot.sold_price) > 0) || !s.mats.size) return null;
    return { id: s.id, name: p.full_name, team: T.tname[String(lot.sold_team_id)]?.name || '', price: Number(lot.sold_price), pts: s.mvp, mats: s.mats.size };
  }).filter(Boolean);
  const allPts = rows.reduce((n, r) => n + r.pts, 0), allPrice = rows.reduce((n, r) => n + r.price, 0);
  rows.forEach((r) => { r.ratio = allPts ? (r.pts / allPts) / (r.price / allPrice) : 0; });
  rows.sort((x, y) => y.ratio - x.ratio || y.pts - x.pts);

  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <p><Link href={`/tournament/${params.id}`}>← {T.comp.name}</Link></p>
      <h1>💰 Paisa vasool meter</h1>
      <p className="muted">Boli ke hisaab se kaun kitna de raha hai. Points batting, bowling aur fielding se bante hain. Har match ke saath badalta hai.</p>
      {!allPts && <p className="muted">Match shuru hone aur points aane ke baad meter chalega.</p>}
      {allPts > 0 && rows.map((r, i) => {
        const [label, color] = tag(r.ratio);
        return (
          <div key={r.id} style={{ border: `1px solid ${color}`, borderRadius: 12, padding: '.7rem', marginBottom: '.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem' }}><b>{i + 1}. {r.name}</b><b style={{ color }}>{label}</b></div>
            <small className="muted">{r.team} · {rupee(r.price)} · {r.pts} points · {r.mats} match</small>
            <div style={{ height: 8, borderRadius: 8, background: '#8883', marginTop: '.4rem' }}><div style={{ height: 8, borderRadius: 8, background: color, width: `${Math.min(100, r.ratio * 50)}%` }} /></div>
          </div>
        );
      })}
    </main>
  );
}
