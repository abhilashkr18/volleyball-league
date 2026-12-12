'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@supabase/ssr';

// 1) Shows the Admin link only when the visitor is signed in as an admin.
// 2) Secret door: tap the footer logo or the copyright line 5 times quickly
//    and you land on the login page (or the admin dashboard if already signed in).
export default function AdminLink() {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let alive = true;
    let admin = false;
    try {
      const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      sb.rpc('is_admin').then(({ data }) => { if (alive && data === true) { admin = true; setOk(true); } }, () => {});
    } catch {}

    let taps = [];
    const onTap = (e) => {
      const el = e.target && e.target.closest ? e.target.closest('.foot .copy, .foot .logo-img') : null;
      if (!el) return;
      const now = Date.now();
      taps = taps.filter((t) => now - t < 2500).concat(now);
      if (taps.length >= 5) {
        taps = [];
        window.location.assign(admin ? '/admin' : '/login');
      }
    };
    document.addEventListener('click', onTap);
    return () => { alive = false; document.removeEventListener('click', onTap); };
  }, []);

  return ok ? <Link href="/admin">Admin</Link> : null;
}
