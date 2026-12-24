import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchAuction } from '@/lib/auction';
import AuctionRoom from '@/components/AuctionRoom';

export const dynamic = 'force-dynamic';

// The id in the address is the competition id.
export default async function AuctionPage({ params }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: a } = await sb.from('gz_auctions').select('id').eq('competition_id', comp.id).maybeSingle();
  if (!a) {
    return (
      <main className="wrap">
        <p><Link href="/auction">← Auctions</Link></p>
        <h1>{comp.name}</h1>
        <p className="muted">The auction for this competition has not been set up yet.</p>
      </main>
    );
  }
  const initial = await fetchAuction(sb, a.id);
  const { data: isAdmin } = await sb.rpc('is_admin');
  return (
    <main className="wrap">
      <p style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link href="/auction">← Auctions</Link>
        <Link href={`/competitions/${comp.id}`}>Competition page</Link>
        <Link href={`/auction/${comp.id}/top5`}>🏆 Top 5</Link>
        <Link href={`/auction/${comp.id}/warroom`}>⚔️ War room</Link>
        <Link href={`/auction/${comp.id}/andaza`}>🎯 Boli ka andaza</Link>
        <Link href={`/auction/${comp.id}/owner`}>👑 Owners</Link>
        {isAdmin && <Link href={`/admin/auctions/${comp.id}`}>Open control panel</Link>}
        {isAdmin && <Link href={`/admin/owner-room/${comp.id}`}>Owner PIN aur ON/OFF</Link>}
      </p>
      <AuctionRoom auctionId={a.id} initial={initial} compName={comp.name} sportName={comp.sports?.name} isAdmin={false} />
    </main>
  );
}
