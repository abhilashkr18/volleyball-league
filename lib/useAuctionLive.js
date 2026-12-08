'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { fetchAuction } from '@/lib/auction';

// Keeps the auction state fresh on a phone: Supabase Realtime pushes changes,
// and a slow poll runs as a safety net if the live connection drops.
export function useAuctionLive(auctionId, initial) {
  const [state, setState] = useState(initial);
  const [connected, setConnected] = useState(false);
  const sbRef = useRef(null);
  const liveRef = useRef(false);
  const lastRef = useRef(Date.now());

  const pull = useCallback(async () => {
    const sb = sbRef.current;
    if (!sb) return;
    try {
      const s = await fetchAuction(sb, auctionId);
      if (s) { setState(s); lastRef.current = Date.now(); }
    } catch {}
  }, [auctionId]);

  useEffect(() => {
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    sbRef.current = sb;
    let timer;
    const soon = () => { clearTimeout(timer); timer = setTimeout(pull, 120); };
    const ch = sb.channel(`auction-${auctionId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gz_auctions', filter: `id=eq.${auctionId}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gz_auction_lots', filter: `auction_id=eq.${auctionId}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gz_auction_bids', filter: `auction_id=eq.${auctionId}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gz_auction_teams', filter: `auction_id=eq.${auctionId}` }, soon)
      .subscribe((status) => { liveRef.current = status === 'SUBSCRIBED'; setConnected(liveRef.current); if (liveRef.current) pull(); });
    // Safety net: poll fast when the live link is down, rarely when it is up.
    const poll = setInterval(() => {
      if (!liveRef.current || Date.now() - lastRef.current > 30000) pull();
    }, 4000);
    const vis = () => { if (document.visibilityState === 'visible') pull(); };
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      document.removeEventListener('visibilitychange', vis);
      sb.removeChannel(ch);
    };
  }, [auctionId, pull]);

  return { state, connected, refresh: pull };
}
