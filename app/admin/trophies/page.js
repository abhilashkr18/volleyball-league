import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import TrophyForm from '@/components/TrophyForm';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const done = (err) => {
  revalidatePath('/trophies');
  redirect('/admin/trophies' + (err ? `?error=${encodeURIComponent(err)}` : '?saved=1'));
};
const s = (fd, k) => String(fd.get(k) || '').trim() || null;

async function addTrophy(fd) {
  'use server';
  const sb = await guard();
  let image_url = null;
  const img = fd.get('image');
  if (img && img.size > 0) {
    if (img.size > 3.5 * 1024 * 1024) done('Photo must be 3.5 MB or smaller.');
    const ext = (img.name.split('.').pop() || 'jpg').toLowerCase();
    const path = `trophies/${Date.now()}.${ext}`;
    const up = await sb.storage.from('media').upload(path, img, { contentType: img.type });
    if (up.error) done('Upload failed. Try a smaller photo.');
    image_url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  }
  const { error } = await sb.from('trophies').insert({
    title: String(fd.get('title') || '').trim(), winner: s(fd, 'winner'), runner_up: s(fd, 'runner_up'),
    year: s(fd, 'year'), description: s(fd, 'description'), image_url, sort_order: Number(fd.get('sort_order') || 0),
  });
  done(error ? 'Could not save. Run trophies.sql in Supabase first.' : null);
}
async function saveTrophy(fd) {
  'use server';
  const sb = await guard();
  const { error } = await sb.from('trophies').update({
    title: String(fd.get('title') || '').trim(), winner: s(fd, 'winner'), runner_up: s(fd, 'runner_up'),
    year: s(fd, 'year'), description: s(fd, 'description'), sort_order: Number(fd.get('sort_order') || 0),
  }).eq('id', String(fd.get('id')));
  done(error ? 'Could not save. Please try again.' : null);
}
async function deleteTrophy(fd) {
  'use server';
  const sb = await guard();
  const id = String(fd.get('id'));
  const { data: row } = await sb.from('trophies').select('image_url').eq('id', id).maybeSingle();
  await sb.from('trophies').delete().eq('id', id);
  const stored = row?.image_url?.split('/media/')[1];
  if (stored) await sb.storage.from('media').remove([stored]);
  done(null);
}

export default async function AdminTrophies({ searchParams }) {
  const sb = await guard();
  const { data: list, error } = await sb.from('trophies').select('*').order('sort_order').order('id', { ascending: false });
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Trophy Room</h1>
      <p className="muted">KPL champions appear automatically from the KPL data. Add any other trophy here. To change a trophy photo, delete it and add it again.</p>
      {searchParams?.saved && <div className="warn">Saved.</div>}
      {searchParams?.error && <div className="err">{searchParams.error}</div>}
      {error && <div className="err">Run the trophies.sql file in Supabase first.</div>}
      <TrophyForm action={addTrophy} />
      <h3>Added trophies</h3>
      {(list || []).length === 0 && <p className="muted">None yet.</p>}
      {(list || []).map((t) => (
        <div className="panel" key={t.id}>
          {t.image_url && <img src={t.image_url} alt={t.title} style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 10 }} />}
          <form action={saveTrophy}>
            <input type="hidden" name="id" value={t.id} />
            <label>Name</label><input name="title" defaultValue={t.title} required />
            <label>Winner</label><input name="winner" defaultValue={t.winner || ''} />
            <label>Runner-up</label><input name="runner_up" defaultValue={t.runner_up || ''} />
            <label>Year</label><input name="year" defaultValue={t.year || ''} />
            <label>Description</label>
            <textarea name="description" rows={3} defaultValue={t.description || ''} style={{ width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' }} />
            <label>Order</label><input name="sort_order" type="number" defaultValue={t.sort_order} />
            <p><button type="submit">Save</button></p>
          </form>
          <form action={deleteTrophy}><input type="hidden" name="id" value={t.id} /><button className="btn-line">Delete</button></form>
        </div>
      ))}
    </main>
  );
}
