import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import PlayerPass from '@/components/PlayerPass';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Member Pass | Ground Zero Muri' };

export default async function PassPage({ params }) {
  const sb = supabaseServer();
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url,player_sports(sports(name))').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('stats,card,archive').eq('player_code', code).maybeSingle();
  const years = Object.keys(c?.archive?.years || {}).sort();
  const hasCricket = Number(c?.stats?.Matches) > 0 || c?.archive;
  const sports = [...new Set([...(hasCricket ? ['Cricket'] : []), ...(p.player_sports || []).map((s) => s.sports?.name)])].filter(Boolean);
  const pass = { code, name: p.full_name, photo: c?.card?.photo || p.photo_url || '', sports, since: years[0] || '' };
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <p><Link href={`/players/${code}`}>← Back to profile</Link></p>
      <PlayerPass pass={pass} />
      <p className="muted" style={{ textAlign: 'center' }}>Scan the QR with any phone camera to open this player&apos;s profile.</p>
    </main>
  );
}
