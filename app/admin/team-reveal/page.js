import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import GzTeamReveal from '@/components/GzTeamReveal';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Team Reveal Cards | Admin' };

export default async function TeamReveal({ searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');

  const { data: auctions } = await sb.from('gz_auctions').select('id,status,competition_id,created_at,competitions(name)').order('created_at', { ascending: false }).limit(8);
  const list = auctions || [];
  const pick = list.find((a) => String(a.id) === String(searchParams && searchParams.a)) || list.find((a) => a.status === 'completed') || list[0];

  let teams = [];
  if (pick) {
    const [t, l] = await Promise.all([
      sb.from('gz_auction_teams').select('id,team_id,owner_name,purse,turn_pos,teams(name,logo_url)').eq('auction_id', pick.id).order('turn_pos'),
      sb.from('gz_auction_lots').select('id,skill,status,sold_team_id,sold_price,is_foreign,foreign_name,players(full_name,photo_url)').eq('auction_id', pick.id).eq('status', 'sold'),
    ]);
    const lots = l.data || [];
    teams = (t.data || []).map((x) => ({
      id: x.id,
      name: (x.teams && x.teams.name) || 'Team',
      logo: (x.teams && x.teams.logo_url) || null,
      owner: x.owner_name || '',
      purse: x.purse,
      comp: (pick.competitions && pick.competitions.name) || '',
      path: `/auction/${pick.competition_id}`,
      players: lots.filter((p) => String(p.sold_team_id) === String(x.team_id)).map((p) => ({
        name: (p.players && p.players.full_name) || p.foreign_name || 'Player',
        photo: (p.players && p.players.photo_url) || null,
        skill: p.skill || '',
        price: Number(p.sold_price) || 0,
        foreign: !!p.is_foreign,
      })),
    }));
  }

  return (
    <main className="wrap">
      <p><Link href="/admin">← Admin</Link></p>
      <h1>🛡️ Team Reveal Cards</h1>
      <p className="muted">Har team ka squad poster: logo, owner, saare players (sabse mehenge pehle), kul kharcha aur bacha purse, saath me QR code. Instagram par share ya PNG download. Rang aur Story/Post size badal sakte ho.</p>
      {list.length > 1 && (
        <p>Auction chuno: {list.map((a) => (
          <Link key={a.id} href={`/admin/team-reveal?a=${a.id}`} style={{ marginRight: '.7rem', fontWeight: pick && a.id === pick.id ? 900 : 500 }}>
            {(a.competitions && a.competitions.name) || 'Auction'} ({a.status})
          </Link>
        ))}</p>
      )}
      {!pick && <p className="muted">Abhi koi auction nahi mila.</p>}
      {pick && teams.length === 0 && <p className="muted">Is auction me abhi koi team nahi hai.</p>}
      {teams.length > 0 && teams.every((t) => t.players.length === 0) && <p className="muted">Abhi koi player sold nahi hua, cards khali dikhenge. Auction ke baad dobara kholo.</p>}
      {teams.length > 0 && <GzTeamReveal events={teams} />}
    </main>
  );
}
