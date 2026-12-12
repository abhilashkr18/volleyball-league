'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@supabase/ssr';

// Shows the Admin link only when the person looking at the site is signed in as an admin.
// Everyone else sees nothing. (The admin pages stay locked either way.)
export default function AdminLink() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    try {
      const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      sb.rpc('is_admin').then(({ data }) => { if (alive && data === true) setOk(true); }, () => {});
    } catch {}
    return () => { alive = false; };
  }, []);
  return ok ? <Link href="/admin">Admin</Link> : null;
}
