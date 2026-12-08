'use client';
import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

// Small red LIVE pill in the menu while an auction is running.
export default function AuctionNavBadge() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    let alive = true;
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const check = async () => {
      try {
        const { data } = await sb.from('gz_auctions').select('id').eq('status', 'live').limit(1);
        if (alive) setLive(!!(data && data.length));
      } catch {}
    };
    check();
    const t = setInterval(check, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return live ? <span className="live-pill">LIVE</span> : null;
}
