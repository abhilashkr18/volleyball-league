import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import SongUpload from '@/components/SongUpload';

export const dynamic = 'force-dynamic';

export default async function Songs() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin');
  const [{ data: players }, { data: songs }] = await Promise.all([
    sb.from('players').select('id,full_name').eq('status', 'active').order('full_name').limit(1000),
    sb.from('gz_player_songs').select('player_id'),
  ]);
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Theme songs</h1>
      <SongUpload players={players || []} have={(songs || []).map((s) => s.player_id)} />
    </main>
  );
}
