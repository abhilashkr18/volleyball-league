import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function saveCard(formData) {
  'use server';
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const code = String(formData.get('code'));
  const back = `/admin/players/${code}/card`;
  const { data: old } = await sb.from('player_career').select('stats,card,is_estimate').eq('player_code', code).maybeSingle();
  const card = {
    ...(old?.card || {}),
    title: String(formData.get('title') || '').trim().slice(0, 30),
    tagline: String(formData.get('tagline') || '').trim().slice(0, 60),
  };
  if (formData.get('remove') === 'on') delete card.photo;
  const photo = formData.get('photo');
  if (photo && photo.size > 0) {
    if (photo.size > 3 * 1024 * 1024) redirect(`${back}?error=size`);
    const ext = (photo.name.split('.').pop() || 'jpg').toLowerCase();
    const path = `cards/${code}-${Date.now()}.${ext}`;
    const up = await sb.storage.from('player-photos').upload(path, photo, { contentType: photo.type });
    if (up.error) redirect(`${back}?error=upload`);
    card.photo = sb.storage.from('player-photos').getPublicUrl(path).data.publicUrl;
  }
  const { error } = await sb.from('player_career').upsert(
    { player_code: code, stats: old?.stats || {}, is_estimate: old?.is_estimate ?? true, card },
    { onConflict: 'player_code' },
  );
  revalidatePath(`/players/${code}/card`);
  redirect(`${back}?${error ? 'error=save' : 'saved=1'}`);
}

const ERRORS = { size: 'Photo must be 3 MB or smaller.', upload: 'Photo upload failed.', save: 'Could not save.' };

export default async function EditCard({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('full_name').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('card').eq('player_code', code).maybeSingle();
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <p><Link href={`/players/${code}/card`}>← View card</Link></p>
      <h1>Edit player card</h1>
      <p className="muted">{p.full_name} · {code}</p>
      {searchParams?.saved && <p className="panel">✅ Saved</p>}
      {searchParams?.error && <p className="err">{ERRORS[searchParams.error] || ERRORS.save}</p>}
      <form action={saveCard} className="panel">
        <input type="hidden" name="code" value={code} />
        <label>Card photo (leave empty to keep current)<input type="file" name="photo" accept="image/*" /></label>
        <label style={{ display: 'block', margin: '.6rem 0' }}><input type="checkbox" name="remove" style={{ width: 'auto', marginRight: '.5rem' }} />Use profile photo instead</label>
        <label>Card title<input name="title" maxLength={30} defaultValue={c?.card?.title || ''} placeholder="Sixer King" /></label>
        <label>Tagline<input name="tagline" maxLength={60} defaultValue={c?.card?.tagline || ''} placeholder="Play hard. Keep going." /></label>
        <p><button type="submit">Save card</button></p>
      </form>
      <p><Link className="btn" href={`/admin/players/${code}/stats`}>Edit stats</Link></p>
    </main>
  );
}
