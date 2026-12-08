import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const LABEL = { setup: 'Setting up', live: 'LIVE', paused: 'Paused', completed: 'Completed' };

export default async function AdminAuctions() {
  const sb = supabaseServer();
  const { data: comps } = await sb.from('competitions').select('id,name,status,sports(name),categories(name)').order('created_at', { ascending: false });
  const { data: auctions } = await sb.from('gz_auctions').select('competition_id,status');
  const by = Object.fromEntries((auctions || []).map((a) => [String(a.competition_id), a.status]));
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Auctions</h1>
      <p className="muted">Pick a competition to set up or run its auction. Create the competition and its teams first in Competitions.</p>
      {(comps || []).length === 0 && <p className="muted">No competitions yet.</p>}
      {(comps || []).map((c) => {
        const st = by[String(c.id)];
        return (
          <div className="panel" key={c.id} style={{ display: 'flex', gap: '.8rem', alignItems: 'center' }}>
            <span style={{ flex: 1 }}><b>{c.name}</b><br /><span className="muted">{c.sports?.name} · {c.categories?.name} · {st ? `Auction: ${LABEL[st]}` : 'No auction yet'}</span></span>
            <Link className="btn" href={`/admin/auctions/${c.id}`}>{st ? 'Open' : 'Create'}</Link>
          </div>
        );
      })}
    </main>
  );
}
