import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function admin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin');
  return sb;
}
function done(msg) {
  revalidatePath('/padhai');
  revalidatePath('/admin/padhai');
  redirect(`/admin/padhai?m=${encodeURIComponent(msg)}`);
}
async function add(fd) {
  'use server';
  const sb = await admin();
  const g = (k) => String(fd.get(k) || '').trim();
  const { error } = await sb.from('gz_padhai').insert({ kind: g('kind'), title: g('title').slice(0, 120), body: g('body').slice(0, 2000) || null, link: g('link') || null, last_date: g('last_date') || null });
  done(error ? 'Save nahi hua. Link https:// se shuru karo.' : '✅ Jud gaya');
}
async function remove(fd) {
  'use server';
  const sb = await admin();
  await sb.from('gz_padhai').delete().eq('id', Number(fd.get('id')));
  done('Hata diya');
}

export default async function PadhaiAdmin({ searchParams }) {
  const sb = await admin();
  const { data } = await sb.from('gz_padhai').select('id,title').order('created_at', { ascending: false });
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/padhai">Padhai corner dekho</Link></p>
      <h1>Padhai corner</h1>
      {searchParams.m && <p><b>{searchParams.m}</b></p>}
      <form action={add}>
        <label>Kya jodna hai</label>
        <select name="kind"><option value="form">Naukri / admission form</option><option value="paper">Purana paper</option><option value="tip">Senior ki salah</option></select>
        <label>Title</label><input name="title" required minLength={2} maxLength={120} />
        <label>Detail (salah me senior ka naam bhi likho)</label><textarea name="body" rows={4} maxLength={2000} />
        <label>Link (official site ya Drive)</label><input name="link" type="url" placeholder="https://" />
        <label>Last date (sirf form ke liye)</label><input name="last_date" type="date" />
        <button type="submit" style={{ marginTop: '.8rem' }}>Jodo</button>
      </form>
      <h2>Judi hui cheezein</h2>
      {(data || []).map((x) => (
        <form key={x.id} action={remove} style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem', marginBottom: '.4rem' }}>
          <input type="hidden" name="id" value={x.id} /><span>{x.title}</span><button type="submit">Hatao</button>
        </form>
      ))}
    </main>
  );
}
