import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import PlayerCard from '@/components/PlayerCard';
import { computeRatings, tierOf } from '@/lib/playerRating';

const CSS = `
body:has(.pcx){background:radial-gradient(circle at 0 0,rgba(244,114,182,.18),transparent 42%),radial-gradient(circle at 100% 30%,rgba(34,211,238,.16),transparent 42%),radial-gradient(circle at 30% 100%,rgba(168,85,247,.16),transparent 48%),#050B16}
.pcx{color:#E0F2FE}
.pcx .pc-back{display:inline-block;margin-bottom:.8rem;padding:.45rem 1rem;border-radius:999px;font-weight:800;text-decoration:none;color:#67E8F9;border:1.5px solid #22D3EE;background:rgba(34,211,238,.1);box-shadow:0 0 14px rgba(34,211,238,.3)}
.pcx .pc-edit{display:inline-block;padding:.6rem 1.3rem;border-radius:999px;font-weight:800;text-decoration:none;color:#FDF2F8;background:linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 18px rgba(168,85,247,.5)}
`;

export const dynamic = 'force-dynamic';

export default async function CardPage({ params }) {
  const sb = supabaseServer();
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('stats,card,is_estimate').eq('player_code', code).maybeSingle();
  const { data: isAdmin } = await sb.rpc('is_admin');
  const { data: everyone } = await sb.from('player_career').select('player_code,stats,other,archive');
  const rating = computeRatings(everyone).get(code);
  const [, tier, tierColor] = tierOf(rating?.ovr ?? null);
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
    ovr: rating?.ovr ?? null,
    tier: rating?.ovr != null ? tier : '',
    tierColor,
  };
  return (
    <main className="wrap pcx" style={{ maxWidth: 520 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p><Link className="pc-back" href={`/players/${code}`}>← Back to profile</Link></p>
      <PlayerCard card={card} />
      {isAdmin && <p style={{ textAlign: 'center' }}><Link className="pc-edit" href={`/admin/players/${code}/card`}>✏️ Edit card</Link></p>}
    </main>
  );
}
