'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { textToFacts } from '@/lib/events';

// Edit any event (title, date, text, key facts, image). Errors: 1 missing fields, 2 big image, 3 upload failed, 4 save failed, 5 not admin.
export async function updateEvent(formData) {
  const sb = supabaseServer();
  const id = String(formData.get('id') || '');
  const back = `/admin/events/${id}`;
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect(`${back}?error=5`);
  const title = String(formData.get('title') || '').trim();
  const when = String(formData.get('starts_at') || '');
  if (!id || !title || !when) redirect(`${back}?error=1`);
  const t = (k) => String(formData.get(k) || '').trim() || null;
  const row = {
    title,
    sport_id: formData.get('sport_id') ? Number(formData.get('sport_id')) : null,
    description: t('description'),
    venue: t('venue'),
    starts_at: new Date(`${when}:00+05:30`).toISOString(),
  };
  const img = formData.get('image');
  if (img && img.size > 0) {
    if (img.size > 3 * 1024 * 1024) redirect(`${back}?error=2`);
    const ext = (img.name.split('.').pop() || 'jpg').toLowerCase();
    const path = `events/${Date.now()}.${ext}`;
    const up = await sb.storage.from('media').upload(path, img, { contentType: img.type });
    if (up.error) redirect(`${back}?error=3`);
    row.image_url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  }
  if (formData.get('remove_image') === 'on' && !(img && img.size > 0)) row.image_url = null;
  const { error } = await sb.from('events').update(row).eq('id', id);
  if (error) redirect(`${back}?error=4`);
  const an = Number(formData.get('archive_no'));
  const page = {
    event_id: id,
    kind: t('kind'),
    date_label: t('date_label'),
    body: t('body'),
    facts: textToFacts(formData.get('facts')),
    archive_no: Number.isFinite(an) && an > 0 ? an : null,
    note: t('note'),
    updated_at: new Date().toISOString(),
  };
  const r = await sb.from('gz_event_pages').upsert(page, { onConflict: 'event_id' });
  if (r.error) redirect(`${back}?error=4`);
  revalidatePath('/');
  revalidatePath('/events');
  revalidatePath(`/events/${id}`);
  revalidatePath('/admin/events');
  redirect(`${back}?saved=1`);
}
