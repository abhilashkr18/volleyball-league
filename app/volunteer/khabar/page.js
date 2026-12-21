import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol, getToken } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';
import { StoryForm } from '@/components/VolPlus';
import { Sure } from '@/components/VolAdmin';
import { vStoryDelete } from '../plus-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Write Khabar | Ground Zero Muri' };

export default async function VolunteerKhabar() {
  const sb = supabaseServer();
  const me = await getVol(sb);
  if (!me) redirect('/volunteer/login');
  if (!me.perms.includes('khabar')) redirect('/volunteer');
  const { data } = await sb.rpc('gz_vol_story_mine', { p_token: getToken() });
  const mine = data || [];
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero"><h1>Write Khabar</h1><p className="muted" style={{ margin: '.5rem 0 0' }}>Stories for Kasigoda Khabar</p></section>
      <p><Link href="/volunteer" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem' }}>← My profile</Link></p>
      <section className="vl-box b"><h3>✍️ New story</h3><StoryForm /></section>
      <section className="vl-box p">
        <h3>My stories ({mine.length})</h3>
        {mine.length === 0 && <p className="muted">You have not written a story yet.</p>}
        {mine.map((s) => (
          <div key={s.key} className="vl-box" style={{ marginBottom: '.7rem' }}>
            <b>{s.headline_en || s.headline_hi}</b>
            <div className="muted" style={{ fontSize: '.8rem' }}>{s.happened_on || ''}{s.hidden ? ' · hidden by admin' : ''}</div>
            <div style={{ display: 'flex', gap: '.5rem', margin: '.5rem 0', flexWrap: 'wrap' }}>
              <Link href={`/khabar/${s.key}`} className="vl-btn line" style={{ width: 'auto', padding: '.4rem .8rem', fontSize: '.75rem' }}>View</Link>
              <form action={vStoryDelete}><input type="hidden" name="key" value={s.key} /><Sure text="Delete this story?" className="vl-btn line">Delete</Sure></form>
            </div>
            <details><summary style={{ cursor: 'pointer', fontWeight: 800 }}>✏️ Edit</summary><StoryForm story={s} /></details>
          </div>
        ))}
      </section>
    </main>
  );
}
