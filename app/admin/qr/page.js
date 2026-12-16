import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import QrPosterMaker from '@/components/QrPosterMaker';

export const dynamic = 'force-dynamic';

const dt = (s) => { if (!s) return ''; try { return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function QrPage() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const [{ data: ms }, { data: tm }, { data: cs }] = await Promise.all([
    sb.from('matches').select('id,status,scheduled_at,competition_id,team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name),competitions(name)').order('scheduled_at', { ascending: false, nullsFirst: false }).limit(300),
    sb.from('teams').select('team_code,name').order('name').limit(1500),
    sb.from('competitions').select('id,name').order('name').limit(300),
  ]);
  const matches = (ms || []).filter((m) => m.team_a && m.team_b).map((m) => ({ id: m.id, a: m.team_a.name, b: m.team_b.name, live: m.status === 'live', comp: m.competitions ? m.competitions.name : '', when: dt(m.scheduled_at) }))
    .sort((x, y) => Number(y.live) - Number(x.live));
  const seen = new Set();
  const teams = (tm || []).filter((t) => t.team_code && t.name && !seen.has(t.team_code) && seen.add(t.team_code));
  const comps = (cs || []).filter((c) => c.name);
  return (
    <main className="wrap">
      <p><Link href="/admin">← Admin</Link></p>
      <h1>QR posters</h1>
      <p className="muted">Make a printable poster with a QR code for a live match, a team, a league, registration or any page. Print it and stick it at the ground.</p>
      <QrPosterMaker matches={matches} teams={teams} comps={comps} />
    </main>
  );
}
