import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import OwnerRoom from '@/components/OwnerRoom';

export const dynamic = 'force-dynamic';

export default async function OwnerPage({ params }) {
  const { data: a } = await supabaseServer().from('gz_auctions').select('id').eq('competition_id', params.id).maybeSingle();
  if (!a) notFound();
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <p><Link href={`/auction/${params.id}`}>← Auction</Link></p>
      <h1>Owner room</h1>
      <OwnerRoom auctionId={a.id} />
    </main>
  );
}
