import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Score matches | Ground Zero Muri' };

const ist = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function VolunteerScore() {
  const sb = supabaseServer();
  const me = await getVol(sb);
  if (!me) redirect('/volunteer/login');
  if (!me.perms.includes('score')) redirect('/volunteer');
  const { data: ids } = await sb.rpc('gz_vs_my_matches');
  const open = Array.isArray(ids) ? ids : [];
  let matches = [];
  if (open.length) {
    const { data } = await sb.from('matches')
      .select('id,status,round_label,scheduled_at,cr_overs,competitions(name),team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)')
      .in('id', open);
    matches = data || [];
  }
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero"><h1>Score matches</h1><p className="muted" style={{ margin: '.5rem 0 0' }}>Cricket and volleyball matches the admin has opened for you</p></section>
      <p><Link href="/volunteer" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem' }}>← My profile</Link></p>
      <section className="vl-box y">
        <h3>🎯 Open for scoring ({matches.length})</h3>
        {matches.length ? matches.map((m) => {
          const cricket = !!m.cr_overs;
          const a = m.team_a && m.team_a.name ? m.team_a.name : 'Team A';
          const b = m.team_b && m.team_b.name ? m.team_b.name : 'Team B';
          return (
            <div key={m.id} style={{ padding: '.7rem 0', borderTop: '1px solid rgba(255,255,255,.12)' }}>
              <div style={{ fontWeight: 900 }}>{cricket ? '🏏' : '🏐'} {a} <span className="muted">vs</span> {b}</div>
              <div className="muted" style={{ fontSize: '.78rem', marginBottom: '.5rem' }}>
                {m.competitions && m.competitions.name ? `${m.competitions.name} · ` : ''}{m.round_label ? `${m.round_label} · ` : ''}{m.scheduled_at ? ist(m.scheduled_at) : ''} · {m.status === 'live' ? '🔴 LIVE' : m.status}
              </div>
              <Link href={`/volunteer/score/${cricket ? 'cricket' : 'volleyball'}/${m.id}`} className="vl-btn" style={{ width: 'auto', padding: '.6rem 1.2rem' }}>Open scoring</Link>
            </div>
          );
        }) : <p className="muted" style={{ margin: 0 }}>No match is open for you right now. When a match is about to start, the admin will open it here.</p>}
      </section>
      <section className="vl-box b">
        <p className="muted" style={{ margin: 0, fontSize: '.85rem' }}>You can only score. Match setup, teams, tournaments and auctions are done by the admin. If a button does nothing, the admin may have closed the match.</p>
      </section>
    </main>
  );
}
