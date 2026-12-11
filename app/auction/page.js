import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Auction | Ground Zero Muri' };

const LABEL = { live: 'LIVE NOW', paused: 'Paused', setup: 'Starting soon', completed: 'Completed' };
const RANK = { live: 0, paused: 1, setup: 2, completed: 3 };

export default async function AuctionHome() {
  const sb = supabaseServer();
  const { data } = await sb.from('gz_auctions').select('id,status,competition_id,sport_pool,competitions(id,name,sports(name),categories(name))');
  const list = (data || []).filter((x) => x.competitions).sort((x, y) => RANK[x.status] - RANK[y.status]);
  const live = list.filter((x) => x.status === 'live');
  if (live.length === 1) redirect(`/auction/${live[0].competition_id}`);

  // Open player registrations (nayi cheez)
  const { data: wins } = await sb.from('reg_windows').select('competition_id,closes_at,auction_at').eq('is_open', true);
  const openWins = (wins || []).filter((w) => !w.closes_at || new Date(w.closes_at) > new Date());
  const wids = openWins.map((w) => w.competition_id);
  const [{ data: rcomps }, { data: rcounts }] = await Promise.all([
    wids.length ? sb.from('competitions').select('id,name,sports(name)').in('id', wids) : Promise.resolve({ data: [] }),
    wids.length ? sb.rpc('reg_counts') : Promise.resolve({ data: {} }),
  ]);

  return (
    <main className="wrap">
      <h1>Player <em style={{ color: 'var(--or)', fontStyle: 'normal' }}>Auction</em></h1>
      <p className="muted">Watch teams bid for players live, right from your phone.</p>
      {(rcomps || []).map((c) => (
        <Link key={c.id} href={`/register/${c.id}`} className="box" style={{ display: 'block', textDecoration: 'none', color: 'inherit', borderColor: '#22E58B', margin: '1rem 0', boxShadow: '0 0 26px rgba(34,229,139,.25)' }}>
          <p className="muted" style={{ margin: 0 }}>📝 PLAYER REGISTRATION OPEN · {c.sports?.name}</p>
          <h3 style={{ margin: '.3rem 0' }}>{c.name}</h3>
          <span className="code" style={{ color: '#22E58B' }}>{(rcounts || {})[c.id] || 0} registered · Abhi register karo →</span>
        </Link>
      ))}
      {list.length === 0 && <p className="muted">No auction has been scheduled yet. Check back soon.</p>}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))' }}>
        {list.map((x) => (
          <Link key={x.id} href={`/auction/${x.competition_id}`} className="box" style={{ textDecoration: 'none', color: 'inherit', borderColor: x.status === 'live' ? '#FF2D55' : undefined }}>
            <p className="muted" style={{ margin: 0 }}>{x.competitions.sports?.name} · {x.competitions.categories?.name}</p>
            <h3 style={{ margin: '.3rem 0' }}>{x.competitions.name}</h3>
            <span className="code" style={{ color: x.status === 'live' ? '#FF5C7A' : undefined }}>{LABEL[x.status]}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
