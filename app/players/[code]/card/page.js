import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import PlayerCard from '@/components/PlayerCard';
import { getPlayerKpl } from '@/lib/kplPlayer';

export const dynamic = 'force-dynamic';

export default async function CardPage({ params }) {
  const sb = supabaseServer();
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url,player_sports(sports(name))').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('stats,card,is_estimate,other,archive').eq('player_code', code).maybeSingle();
  const { data: isAdmin } = await sb.rpc('is_admin');
  const stats = ['Matches', 'Runs', 'Wickets', 'Highest score', 'Sixes', 'Catches']
      const kpl = await getPlayerKpl(sb, code).catch(() => null);
  const vbs = c?.other?.Volleyball;
  const years = Object.keys(c?.archive?.years || {}).sort();
  const hasCricket = c?.stats?.Matches > 0 || c?.archive;
  const sports = [...new Set([...(hasCricket ? ['Cricket'] : []), ...(p.player_sports || []).map((s) => s.sports?.name)])].filter(Boolean);
    .map((k) => [k, c?.stats?.[k]?.toLocaleString('en-IN') ?? '-']);
  const card = {
    code,
    name: p.full_name,
    photo: c?.card?.photo || p.photo_url || '',
    title: c?.card?.title || '',
    tagline: c?.card?.tagline || '',
    estimate: c?.is_estimate ?? false,
       sports,
    since: years[0] || '',
    kpl: kpl ? { seasons: kpl.length, titles: kpl.filter((k) => k.champion).length, runs: kpl.reduce((a, k) => a + k.me.runs, 0), wkts: kpl.reduce((a, k) => a + k.me.wk, 0), motm: kpl.reduce((a, k) => a + (k.me.motm || 0), 0) } : null,
    vb: vbs ? { matches: vbs.Matches, wins: vbs.Wins, rate: vbs['Win rate'], potm: vbs['Player of Match'] } : null, 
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
