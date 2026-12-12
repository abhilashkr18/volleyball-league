'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Admin actions for the About > People directory (people cards and their own photos).
const MAX = 3.5 * 1024 * 1024;
const text = (v) => String(v || '').trim();
// back(id, 'saved=details') or back(id, 'err=Some message#photos'). Messages are encoded here.
const back = (id, q) => {
  const [pre, hash] = q.split('#');
  const [k, ...rest] = pre.split('=');
  const val = k === 'err' ? encodeURIComponent(rest.join('=')) : rest.join('=');
  redirect(`${id ? `/admin/about-people/${id}` : '/admin/about-people'}?${k}=${val}${hash ? `#${hash}` : ''}`);
};

function refresh(id) {
  revalidatePath('/about');
  revalidatePath('/admin/about-people');
  if (id) {
    revalidatePath(`/admin/about-people/${id}`);
    revalidatePath(`/about/people/${id}`);
  }
}

// Uploads a photo to the media bucket. Returns { src } or { error }.
async function upload(sb, file, folder) {
  if (!file || !file.size) return { error: 'Choose a photo first.' };
  if (file.size > MAX) return { error: 'Photo must be 3.5 MB or smaller.' };
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const key = `about/people/${folder}-${Date.now()}.${ext}`;
  const up = await sb.storage.from('media').upload(key, file, { contentType: file.type });
  if (up.error) return { error: 'Photo upload failed. Try a smaller photo.' };
  return { src: sb.storage.from('media').getPublicUrl(key).data.publicUrl };
}

const year = (v) => {
  const s = text(v);
  if (!s) return null;
  const n = Number(s);
  return Number.isInteger(n) && n >= 1990 && n <= 2100 ? n : NaN;
};

export async function createPerson(formData) {
  const sb = supabaseServer();
  const name = text(formData.get('name'));
  if (!name) back(null, 'err=Type the name first.');
  const { data: last } = await sb.from('about_people').select('sort_order').order('sort_order', { ascending: false }).limit(1);
  const order = ((last || [])[0]?.sort_order ?? 0) + 1;
  const file = formData.get('photo');
  let photo_url = null;
  if (file && file.size > 0) {
    const r = await upload(sb, file, 'main');
    if (r.error) back(null, `err=${r.error}`);
    photo_url = r.src;
  }
  const { data, error } = await sb.from('about_people').insert({ name, role: text(formData.get('role')) || null, photo_url, sort_order: order }).select('id').single();
  if (error || !data) back(null, 'err=Could not add the person. Please try again.');
  refresh(data.id);
  back(data.id, 'saved=created');
}

export async function savePerson(formData) {
  const sb = supabaseServer();
  const id = text(formData.get('id'));
  const name = text(formData.get('name'));
  if (!name) back(id, 'err=The name cannot be empty.');
  const since = year(formData.get('since_year'));
  if (Number.isNaN(since)) back(id, 'err=Year must be between 1990 and 2100.');
  const patch = {
    name,
    role: text(formData.get('role')) || null,
    since_year: since,
    play_style: text(formData.get('play_style')) || null,
    bio_en: text(formData.get('bio_en')) || null,
    bio_hi: text(formData.get('bio_hi')) || null,
    sort_order: Number(formData.get('sort_order')) || 0,
    published: formData.get('published') === 'on',
  };
  const file = formData.get('photo');
  if (file && file.size > 0) {
    const r = await upload(sb, file, id);
    if (r.error) back(id, `err=${r.error}`);
    patch.photo_url = r.src;
  }
  const { error } = await sb.from('about_people').update(patch).eq('id', id);
  if (error) back(id, 'err=Could not save. Please try again.');
  refresh(id);
  back(id, 'saved=details');
}

export async function deletePerson(formData) {
  const sb = supabaseServer();
  const id = text(formData.get('id'));
  if (formData.get('sure') !== 'on') back(id, 'err=Tick the box to confirm the delete.');
  const { error } = await sb.from('about_people').delete().eq('id', id);
  if (error) back(id, 'err=Could not delete. Please try again.');
  refresh(id);
  back(null, 'saved=deleted');
}

export async function addPersonPhoto(formData) {
  const sb = supabaseServer();
  const id = text(formData.get('person_id'));
  const r = await upload(sb, formData.get('photo'), id);
  if (r.error) back(id, `err=${r.error}#photos`);
  const { data: last } = await sb.from('about_people_photos').select('sort_order').eq('person_id', id).order('sort_order', { ascending: false }).limit(1);
  const order = ((last || [])[0]?.sort_order ?? 0) + 1;
  const { error } = await sb.from('about_people_photos').insert({ person_id: id, src: r.src, cap_en: text(formData.get('cap_en')) || null, cap_hi: text(formData.get('cap_hi')) || null, sort_order: order });
  if (error) back(id, 'err=Could not save the photo. Please try again.#photos');
  refresh(id);
  back(id, 'saved=photo#photos');
}

export async function savePersonPhoto(formData) {
  const sb = supabaseServer();
  const id = text(formData.get('person_id'));
  const { error } = await sb.from('about_people_photos').update({ cap_en: text(formData.get('cap_en')) || null, cap_hi: text(formData.get('cap_hi')) || null }).eq('id', text(formData.get('id')));
  if (error) back(id, 'err=Could not save the caption.#photos');
  refresh(id);
  back(id, 'saved=caption#photos');
}

export async function deletePersonPhoto(formData) {
  const sb = supabaseServer();
  const id = text(formData.get('person_id'));
  const { error } = await sb.from('about_people_photos').delete().eq('id', text(formData.get('id')));
  if (error) back(id, 'err=Could not delete the photo.#photos');
  refresh(id);
  back(id, 'saved=removed#photos');
}

export async function movePersonPhoto(formData) {
  const sb = supabaseServer();
  const id = text(formData.get('person_id'));
  const pid = text(formData.get('id'));
  const dir = formData.get('dir') === 'up' ? -1 : 1;
  const { data } = await sb.from('about_people_photos').select('id,sort_order').eq('person_id', id).order('sort_order');
  const list = data || [];
  const i = list.findIndex((p) => String(p.id) === pid);
  const j = i + dir;
  if (i >= 0 && j >= 0 && j < list.length) {
    // Renumber the whole list so the swap always works, even when two photos share a number.
    const next = list.map((p) => p.id);
    [next[i], next[j]] = [next[j], next[i]];
    for (let k = 0; k < next.length; k += 1) await sb.from('about_people_photos').update({ sort_order: k + 1 }).eq('id', next[k]);
  }
  refresh(id);
  back(id, 'saved=moved#photos');
}
