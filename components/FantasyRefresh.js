'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Refreshes the page data every 20 seconds while a match is live.
export default function FantasyRefresh({ every = 20000 }) {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), every); return () => clearInterval(t); }, [router, every]);
  return null;
}
