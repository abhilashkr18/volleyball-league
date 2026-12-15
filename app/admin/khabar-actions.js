'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { textToFacts } from '@/lib/events';
import { notifyFast } from '@/lib/push';

// Errors: 1 headline missing, 2 image too big, 3 upload failed, 4 save failed, 5 not an admin
const MAX = 3 * 1024 * 1024;
const s = (fd, k) => String(fd.get(k) ?? '').trim();

async function guard(back) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect(`${back}?error=5`);
  return sb;
}
async function upload(sb, file, back) {
  if (!file || !file.size) return null;
  if (file.size > MAX) redirect(`${back}?error=2`);
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `khabar/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const up = await sb.storage.from('media').upload(path, file, { contentType: file.type });
  if (up.error) redirect(`${back}?error=3`);
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}
const refresh = (key) => { revalidatePath('/khabar'); revalidatePath(`/khabar/${key}`); revalidatePath('/admin/khabar'); };

export async function saveStory(fd) {
  const key = s(fd, 'key');
  const isNew = key === 'new';
  const back = `/admin/khabar/${key}`;
  const sb = await guard(back);
  if (!s(fd, 'headline_en') && !s(fd, 'headline_hi')) redirect(`${back}?error=1`);
  const manual = isNew || fd.get('manual') === '1';
  const sourceKey = isNew ? `x-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}` : key;
  // For automatic stories only keep what the admin really changed, so the rest keeps updating by itself.
  const keep = (name) => {
    const v = s(fd, name);
    if (manual) return v || null;
    return v && v !== s(fd, `a_${name}`) ? v : null;
  };
  const row = {
    source_key: sourceKey, manual,
    kind: keep('kind'), sport: keep('sport'), date_label: keep('date_label'),
    headline_en: keep('headline_en'), headline_hi: keep('headline_hi'), summary_en: keep('summary_en'), summary_hi: keep('summary_hi'),
    body_en: keep('body_en'), body_hi: keep('body_hi'),
    hero_name: keep('hero_name'), hero_code: keep('hero_code') ? keep('hero_code').toUpperCase() : null, hero_line_en: keep('hero_line_en'), hero_line_hi: keep('hero_line_hi'),
    link_href: keep('link_href'),
    happened_on: keep('happened_on'),
    pinned: fd.get('pinned') === 'on', hidden: fd.get('hidden') === 'on',
    updated_at: new Date().toISOString(),
  };
  const facts = s(fd, 'facts');
  row.facts = manual || facts !== s(fd, 'a_facts') ? textToFacts(facts) : [];
  const img = await upload(sb, fd.get('image'), back);
  if (img) row.image_url = img;
  else if (manual && fd.get('remove_image') === 'on') row.image_url = null;
  // gallery: keep the old ones (minus ticked), add the new uploads
  let old = [];
  try { old = JSON.parse(s(fd, 'gallery_old') || '[]'); } catch {}
  const drop = new Set(fd.getAll('rm_g').map(String));
  const kept = old.filter((u) => !drop.has(u));
  const added = [];
  for (const f of fd.getAll('gallery')) { if (f && f.size) { const u = await upload(sb, f, back); if (u) added.push(u); } }
  if (added.length || kept.length !== old.length || manual) row.gallery = [...kept, ...added];
  const { error } = await sb.from('gz_times_posts').upsert(row, { onConflict: 'source_key' });
  if (error) redirect(`${back}?error=4`);
  if (isNew && fd.get('hidden') !== 'on') await notifyFast(sb, { title: '📰 Kasigoda Khabar', body: s(fd, 'headline_hi') || s(fd, 'headline_en'), url: `/khabar/${sourceKey}`, tag: `khabar-${sourceKey}`, renotify: true, ttl: 86400 });
  refresh(sourceKey);
  redirect(`/admin/khabar/${sourceKey}?saved=1`);
}

export async function toggleFlag(fd) {
  const key = s(fd, 'key');
  const flag = s(fd, 'flag') === 'pinned' ? 'pinned' : 'hidden';
  const sb = await guard('/admin/khabar');
  const next = s(fd, 'value') !== '1';
  const { error } = await sb.from('gz_times_posts').upsert({ source_key: key, [flag]: next, updated_at: new Date().toISOString() }, { onConflict: 'source_key' });
  if (error) redirect('/admin/khabar?error=4');
  refresh(key);
  redirect('/admin/khabar');
}

// Automatic story: drop the edits and go back to the automatic version. Manual story: delete it.
export async function resetStory(fd) {
  const key = s(fd, 'key');
  const sb = await guard(`/admin/khabar/${key}`);
  const { error } = await sb.from('gz_times_posts').delete().eq('source_key', key);
  if (error) redirect(`/admin/khabar/${key}?error=4`);
  refresh(key);
  redirect('/admin/khabar');
}
