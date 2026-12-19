import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import OverlayBuilder from '@/components/OverlayBuilder';

export const dynamic = 'force-dynamic';

export default async function OverlayAdmin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const h = headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'volleyball-league-omega.vercel.app';
  const origin = `https://${host}`;
  const { data: ms } = await sb.from('matches').select('id,status,team_a_id,team_b_id,cr_overs').not('cr_overs', 'is', null).order('id', { ascending: false }).limit(25);
  const ids = [...new Set((ms || []).flatMap((m) => [m.team_a_id, m.team_b_id]).filter(Boolean))];
  const { data: tn } = ids.length ? await sb.from('teams').select('id,name').in('id', ids) : { data: [] };
  const nm = (id) => (tn || []).find((t) => String(t.id) === String(id))?.name || 'Team';
  const matches = (ms || []).map((m) => ({ id: String(m.id), status: m.status, title: `${nm(m.team_a_id)} vs ${nm(m.team_b_id)} · ${m.cr_overs} over` }));
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>📡 Live-Stream Overlay</h1>
      <p className="muted">YouTube, Facebook aur Instagram live par IPL jaisa score-bar. Score aapke scoring console se apne aap badalta hai.</p>
      <div className="panel">
        <b>OBS me kaise lagayein (laptop/PC)</b>
        <ol style={{ margin: '.5rem 0 0', paddingLeft: '1.2rem', lineHeight: 1.6 }}>
          <li>OBS Studio kholo (free hai) aur apna camera / phone camera source lagao.</li>
          <li>Sources me <b>+</b> dabao → <b>Browser</b> chuno.</li>
          <li>URL me neeche se match ka link paste karo. Width <b>1920</b>, Height <b>1080</b>.</li>
          <li>Background transparent rehta hai, kuch aur karne ki zaroorat nahi.</li>
          <li>OBS se YouTube ya Facebook par Stream shuru karo. Instagram ke liye alag tarika chahiye, wo niche likha hai.</li>
        </ol>
      </div>
      <div className="panel">
        <b>Ek zaroori baat</b>
        <p style={{ margin: '.4rem 0 0' }}>Agar OBS me overlay blank dikhe, to Vercel ka Bot Protection use rok raha hai. Vercel → Firewall me ek rule banao jo <code>/overlay/</code> aur <code>/api/overlay/</code> ko Bypass karne de. Match se pehle ek baar test zaroor karo.</p>
      </div>
      <OverlayBuilder origin={origin} matches={matches} />
    </main>
  );
}
