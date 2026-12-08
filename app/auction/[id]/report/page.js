import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchAuction } from '@/lib/auction';
import AuctionReport from '@/components/AuctionReport';
import ReportActions from '@/components/ReportActions';

export const dynamic = 'force-dynamic';

// The id in the address is the competition id.
export default async function AuctionReportPage({ params }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,venue,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: a } = await sb.from('gz_auctions').select('id,status').eq('competition_id', comp.id).maybeSingle();
  if (!a) notFound();
  const { data: isAdmin } = await sb.rpc('is_admin');

  if (a.status !== 'completed' && !isAdmin) {
    return (
      <main className="wrap">
        <p><Link href={`/auction/${comp.id}`}>← Back to the auction</Link></p>
        <h1>Auction report</h1>
        <p className="muted">The full report will be ready as soon as the auction is complete.</p>
      </main>
    );
  }

  const s = await fetchAuction(sb, a.id);
  // Count every bid per player (page through, the API returns at most 1000 rows at a time).
  const bidCounts = {};
  for (let from = 0; from < 10000; from += 1000) {
    const { data: rows } = await sb.from('gz_auction_bids').select('lot_id').eq('auction_id', a.id).order('created_at').range(from, from + 999);
    (rows || []).forEach((r) => { bidCounts[r.lot_id] = (bidCounts[r.lot_id] || 0) + 1; });
    if (!rows || rows.length < 1000) break;
  }

  return (
    <main className="wrap">
      <p className="rp-bar" style={{ marginBottom: '.4rem' }}><Link href={`/auction/${comp.id}`}>← Back to the auction</Link></p>
      {a.status !== 'completed' && <div className="warn rp-bar">Preview: the auction is not finished yet, so this report is incomplete. Only admins can see it now.</div>}
      <ReportActions title={`${comp.name} auction report`} />
      <AuctionReport comp={comp} auction={s.auction} teams={s.teams} lots={s.lots} bidCounts={bidCounts} generatedAt={new Date().toISOString()} />
    </main>
  );
}
