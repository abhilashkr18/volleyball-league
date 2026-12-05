import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import PlayerCard from '@/components/PlayerCard';

export const dynamic = 'force-dynamic';

export default async function CardPage({ params }) {
  const sb = supabaseServer();
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('stats,card,is_estimate').eq('player_code', code).maybeSingle();
  const { data: isAdmin } = await sb.rpc('is_admin');
  const stats = ['Matches', 'Runs', 'Wickets', 'Highest score', 'Sixes', 'Catches']
    .map((k) => [k, c?.stats?.[k]?.toLocaleString('en-IN') ?? '-']);
  const card = {
    code,
    name: p.full_name,
    photo: c?.card?.photo || p.photo_url || '',
    title: c?.card?.title || '',
    tagline: c?.card?.tagline || '',
    estimate: c?.is_estimate ?? false,
    stats,
  };
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <p><Link href={`/players/${code}`}>← Back to profile</Link></p>
      <PlayerCard card={card} />
      {isAdmin && <p style={{ textAlign: 'center' }}><Link className="btn" href={`/admin/players/${code}/card`}>Edit card</Link></p>}
    </main>
  );
}
