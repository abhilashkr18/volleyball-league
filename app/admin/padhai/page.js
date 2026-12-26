import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import PadhaiForm from '@/components/PadhaiForm';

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
async function remove(fd) {
  'use server';
  const sb = await admin();
  await sb.from('gz_padhai').delete().eq('id', Number(fd.get('id')));
  done('Deleted');
}

export default async function PadhaiAdmin({ searchParams }) {
  const sb = await admin();
  const { data } = await sb.from('gz_padhai').select('*').order('created_at', { ascending: false });
  const item = (data || []).find((x) => String(x.id) === searchParams.edit) || null;
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/padhai">View page</Link></p>
      <h1>Padhai corner</h1>
      {searchParams.m && <p><b>{searchParams.m}</b></p>}
      <PadhaiForm key={item?.id || 'new'} item={item} />
      <h2>Added Items</h2>
      {(data || []).map((x) => (
        <form key={x.id} action={remove} style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem', marginBottom: '.4rem' }}>
          <input type="hidden" name="id" value={x.id} /><span style={{ flex: 1 }}>{x.title}</span><Link href={`/admin/padhai?edit=${x.id}`}>Edit</Link><button type="submit">Delete</button>
        </form>
      ))}
    </main>
  );
}
