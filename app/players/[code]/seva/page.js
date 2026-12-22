import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const day = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default async function SevaRecord({ params }) {
  const sb = supabaseServer();
  const { data: p } = await sb.from('players').select('player_code,full_name').eq('player_code', params.code.toUpperCase()).maybeSingle();
  if (!p) notFound();
  const { data: log } = await sb.from('gz_seva_log').select('id,work,note,coins,created_at').eq('player_code', p.player_code).order('created_at', { ascending: false });
  const total = (log || []).reduce((n, r) => n + r.coins, 0);
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href={`/players/${p.player_code}`}>← {p.full_name}</Link></p>
      <h1>Seva Record</h1>
      <p style={{ fontSize: '1.6rem', fontWeight: 900, color: '#FFC83D' }}>🪙 {total} coins</p>
      {(log || []).length === 0 && <p className="muted">Abhi koi seva coin nahi mila.</p>}
      {(log || []).map((l) => (
        <div key={l.id} style={{ border: '1px solid #FFC83D66', borderRadius: 12, padding: '.7rem', marginBottom: '.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem' }}><b>{l.work}</b><b style={{ color: '#FFC83D' }}>+{l.coins}</b></div>
          {l.note && <p style={{ margin: '.3rem 0' }}>{l.note}</p>}
          <small className="muted">{day(l.created_at)}</small>
        </div>
      ))}
    </main>
  );
}
