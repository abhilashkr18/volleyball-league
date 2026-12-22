import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import Andaza from '@/components/Andaza';

export const dynamic = 'force-dynamic';

export default async function AndazaPage({ params }) {
  const sb = supabaseServer();
  const { data: a } = await sb.from('gz_auctions').select('id').eq('competition_id', params.id).maybeSingle();
  if (!a) notFound();
  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <p><Link href={`/auction/${params.id}`}>← Auction</Link></p>
      <h1>🎯 Boli ka andaza</h1>
      <p className="muted">Batao kaun kitne mein bikega. Boli shuru hote hi us player ka andaza band. Jitna paas, utne points (max 100).</p>
      <Andaza auctionId={a.id} />
    </main>
  );
}
