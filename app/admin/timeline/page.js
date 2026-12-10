import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
async function add(fd) {
  'use server';
  const sb = await guard();
  const year = parseInt(String(fd.get('year')), 10);
  const title = String(fd.get('title') || '').trim();
  if (!year || !title) redirect('/admin/timeline?error=' + encodeURIComponent('Year aur title zaroori hain.'));
  const { error } = await sb.from('club_milestones').insert({ year, title, body: String(fd.get('body') || '').trim() || null });
  revalidatePath('/arena/time-machine');
  redirect('/admin/timeline' + (error ? '?error=' + encodeURIComponent('Save nahi hua. Pehle milestones.sql run karo.') : '?saved=1'));
}
async function del(fd) {
  'use server';
  const sb = await guard();
  await sb.from('club_milestones').delete().eq('id', String(fd.get('id')));
  revalidatePath('/arena/time-machine');
  redirect('/admin/timeline?saved=1');
}
export default async function AdminTimeline({ searchParams }) {
  const sb = await guard();
  const { data, error } = await sb.from('club_milestones').select('*').order('year').order('sort_order');
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/arena/time-machine">Time Machine dekho</Link></p>
      <h1>Time Machine</h1>
      <p className="muted">KPL seasons aur trophies khud aate hain. Yahan sirf club ke khaas pal (jaise "Ground Zero ki shuruaat") daalo.</p>
      {searchParams?.saved && <div className="warn">Done</div>}
      {(searchParams?.error || error) && <div className="err">{searchParams?.error || 'Pehle milestones.sql Supabase me run karo.'}</div>}
      <form action={add} className="panel">
        <h3>Naya milestone</h3>
        <label htmlFor="year">Saal</label><input id="year" name="year" type="number" min="1990" max="2100" required placeholder="2005" />
        <label htmlFor="title">Title</label><input id="title" name="title" required maxLength={80} placeholder="Ground Zero ki shuruaat" />
        <label htmlFor="body">Kahani (optional)</label><input id="body" name="body" maxLength={240} />
        <p><button type="submit">Add</button></p>
      </form>
      {(data || []).map((m) => (
        <div className="panel" key={m.id}>
          <b>{m.year} · {m.title}</b>
          {m.body && <p className="muted" style={{ margin: '.3rem 0' }}>{m.body}</p>}
          <form action={del}><input type="hidden" name="id" value={m.id} /><button className="btn-line">Delete</button></form>
        </div>
      ))}
    </main>
  );
}
