'use server';
import { supabaseServer } from '@/lib/supabase/server';
import { THUMB_PREFIX } from '@/lib/thumb';

const IMG = /\.(jpe?g|png|webp)$/i;

async function walk(sb, prefix, out, depth) {
  for (let offset = 0; offset < 20000; offset += 1000) {
    const { data, error } = await sb.storage.from('media').list(prefix, { limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw new Error(error.message);
    for (const it of data || []) {
      const path = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id === null || it.id === undefined) { if (depth < 6) await walk(sb, path, out, depth + 1); }
      else out.push({ key: path, size: Number(it.metadata?.size) || 0 });
    }
    if (!data || data.length < 1000) break;
  }
}

async function allowed(sb) {
  const { data, error } = await sb.rpc('is_admin');
  return error ? true : data !== false; // storage rules still protect the bucket
}

// All photo files in the bucket, split into originals and existing small copies.
export async function listMedia() {
  const sb = supabaseServer();
  if (!(await allowed(sb))) return { error: 'Admin login needed.' };
  try {
    const all = [];
    await walk(sb, '', all, 0);
    const imgs = all.filter((f) => IMG.test(f.key));
    const thumbs = new Set(imgs.filter((f) => f.key.startsWith(THUMB_PREFIX)).map((f) => f.key.slice(THUMB_PREFIX.length)));
    const originals = imgs.filter((f) => !f.key.startsWith(THUMB_PREFIX));
    return { originals, have: [...thumbs] };
  } catch (e) {
    return { error: `Could not list the photos: ${e.message}` };
  }
}

export async function saveThumb(formData) {
  const sb = supabaseServer();
  if (!(await allowed(sb))) return { error: 'Admin login needed.' };
  const key = String(formData.get('key') || '');
  const file = formData.get('file');
  if (!key || key.startsWith(THUMB_PREFIX) || !IMG.test(key) || key.includes('..')) return { error: 'Bad file name.' };
  if (!file || !file.size || file.size > 300 * 1024) return { error: 'Thumbnail is empty or too big.' };
  const { error } = await sb.storage.from('media').upload(`${THUMB_PREFIX}${key}`, file, { contentType: file.type || 'image/jpeg', upsert: true, cacheControl: '31536000' });
  return error ? { error: error.message } : { ok: true };
}
