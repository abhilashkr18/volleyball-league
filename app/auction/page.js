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

  return (
    <main className="wrap">
      <h1>Player <em style={{ color: 'var(--or)', fontStyle: 'normal' }}>Auction</em></h1>
      <p className="muted">Watch teams bid for players live, right from your phone.</p>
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
