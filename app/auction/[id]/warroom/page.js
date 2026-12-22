import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchAuction } from '@/lib/auction';
import WarRoom from '@/components/WarRoom';

export const dynamic = 'force-dynamic';

export default async function WarRoomPage({ params }) {
  const sb = supabaseServer();
  const { data: a } = await sb.from('gz_auctions').select('id').eq('competition_id', params.id).maybeSingle();
  if (!a) notFound();
  const initial = await fetchAuction(sb, a.id);
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href={`/auction/${params.id}`}>← Auction</Link></p>
      <h1>⚔️ Owner war room</h1>
      <WarRoom auctionId={a.id} initial={initial} />
    </main>
  );
}
