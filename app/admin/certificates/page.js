import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import CertificateMaker from '@/components/CertificateMaker';

export const dynamic = 'force-dynamic';

export default async function CertificatesPage() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const { data: pl } = await sb.from('players').select('player_code,full_name,photo_url').order('full_name').limit(3000);
  const { data: tm } = await sb.from('teams').select('name,logo_url').order('name').limit(1000);
  const seen = new Set();
  const teams = (tm || []).filter((t) => t.name && !seen.has(t.name.toLowerCase()) && seen.add(t.name.toLowerCase()));
  const players = (pl || []).filter((p) => p.full_name && p.player_code);
  return (
    <main className="wrap">
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Certificates</h1>
      <p className="muted">Pick the type and the player or team, check the preview, then download or share it. Players with a photo get it on the certificate automatically.</p>
      <CertificateMaker players={players} teams={teams} />
    </main>
  );
}
