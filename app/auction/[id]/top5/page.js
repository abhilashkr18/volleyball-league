import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchAuction, rupee } from '@/lib/auction';
import TopFive from '@/components/TopFive';

export const dynamic = 'force-dynamic';

export default async function TopFivePage({ params }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: a } = await sb.from('gz_auctions').select('id,status').eq('competition_id', comp.id).maybeSingle();
  if (!a) notFound();
  const { data: isAdmin } = await sb.rpc('is_admin');
  const s = await fetchAuction(sb, a.id);
  const teams = Object.fromEntries(s.teams.map((t) => [String(t.team_id), t.teams?.name]));
  const top = s.lots.filter((l) => l.status === 'sold')
    .sort((x, y) => Number(y.sold_price) - Number(x.sold_price) || new Date(x.resolved_at) - new Date(y.resolved_at))
    .slice(0, 5)
    .map((l) => ({ name: l.players?.full_name || l.foreign_name || 'Player', photo: l.players?.photo_url || '', price: rupee(l.sold_price), team: teams[String(l.sold_team_id)] || '' }));
  const ready = top.length > 0 && (a.status === 'completed' || isAdmin);
  return (
    <main className="wrap">
      <p><Link href={`/auction/${comp.id}`}>← Auction</Link></p>
      {ready ? <TopFive top={top} comp={comp.name} /> : <p className="muted">Top 5 auction khatam hone ke baad khulega.</p>}
    </main>
  );
}
