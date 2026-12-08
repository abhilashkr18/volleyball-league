import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import HighlightForm from '@/components/HighlightForm';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const done = (err) => {
  revalidatePath('/');
  redirect('/admin/highlights' + (err ? `?error=${encodeURIComponent(err)}` : '?saved=1'));
};

async function addHighlight(fd) {
  'use server';
  const sb = await guard();
  const img = fd.get('image');
  if (!img || img.size === 0) done('Choose a photo first.');
  if (img.size > 3.5 * 1024 * 1024) done('Photo must be 3.5 MB or smaller.');
  const ext = (img.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `highlights/${Date.now()}.${ext}`;
  const up = await sb.storage.from('media').upload(path, img, { contentType: img.type });
  if (up.error) done('Upload failed. Try a smaller photo.');
  const { error } = await sb.from('home_highlights').insert({
    title: String(fd.get('title') || '').trim(),
    description: String(fd.get('description') || '').trim() || null,
    image_url: sb.storage.from('media').getPublicUrl(path).data.publicUrl,
    sort_order: Number(fd.get('sort_order') || 0),
  });
  done(error ? 'Could not save. Please try again.' : null);
}
async function saveHighlight(fd) {
  'use server';
  const sb = await guard();
  const { error } = await sb.from('home_highlights').update({
    title: String(fd.get('title') || '').trim(),
    description: String(fd.get('description') || '').trim() || null,
    sort_order: Number(fd.get('sort_order') || 0),
  }).eq('id', String(fd.get('id')));
  done(error ? 'Could not save. Please try again.' : null);
}
async function deleteHighlight(fd) {
  'use server';
  const sb = await guard();
  const id = String(fd.get('id'));
  const { data: row } = await sb.from('home_highlights').select('image_url').eq('id', id).maybeSingle();
  await sb.from('home_highlights').delete().eq('id', id);
  const stored = row?.image_url?.split('/media/')[1];
  if (stored) await sb.storage.from('media').remove([stored]);
  done(null);
}

export default async function AdminHighlights({ searchParams }) {
  const sb = await guard();
  const { data: list, error } = await sb.from('home_highlights').select('*').order('sort_order').order('id', { ascending: false });
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Home highlights</h1>
      <p className="muted">These photos appear in the 3D &quot;Ground Moments&quot; carousel on the home page, each with its title and description.</p>
      {searchParams?.saved && <div className="warn">Saved.</div>}
      {searchParams?.error && <div className="err">{searchParams.error}</div>}
      {error && <div className="err">Run the home_3d.sql file in Supabase first.</div>}
      <HighlightForm action={addHighlight} />
      <h3>All highlights</h3>
      {(list || []).length === 0 && <p className="muted">No highlights yet.</p>}
      {(list || []).map((h) => (
        <div className="panel" key={h.id}>
          <img src={h.image_url} alt={h.title} style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 10 }} />
          <form action={saveHighlight}>
            <input type="hidden" name="id" value={h.id} />
            <label>Title</label><input name="title" defaultValue={h.title} required />
            <label>Description</label>
            <textarea name="description" rows={3} defaultValue={h.description || ''} style={{ width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' }} />
            <label>Order</label><input name="sort_order" type="number" defaultValue={h.sort_order} />
            <p><button type="submit">Save</button></p>
          </form>
          <form action={deleteHighlight}><input type="hidden" name="id" value={h.id} /><button className="btn-line">Delete</button></form>
        </div>
      ))}
    </main>
  );
}
