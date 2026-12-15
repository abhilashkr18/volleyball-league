'use server';
import { supabaseServer } from '@/lib/supabase/server';
import { SIZES, SOURCES, isThumbKey } from '@/lib/thumb';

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

// All photo files in the bucket: the originals, and which small / medium copies already exist.
export async function listMedia() {
  const sb = supabaseServer();
  if (!(await allowed(sb))) return { error: 'Admin login needed.' };
  try {
    const all = [];
    await walk(sb, '', all, 0);
    const imgs = all.filter((f) => IMG.test(f.key));
    const have = {};
    for (const [name, s] of Object.entries(SIZES)) have[name] = imgs.filter((f) => f.key.startsWith(s.prefix)).map((f) => f.key.slice(s.prefix.length));
    const originals = imgs.filter((f) => !isThumbKey(f.key)).map((f) => ({ bucket: 'media', path: f.key, key: f.key, size: f.size }));
    // Player photos live in the "player-photos" bucket. They are found from the players table, so no bucket listing rights are needed.
    const marker = '/storage/v1/object/public/player-photos/';
    const { data: people } = await sb.from('players').select('photo_url');
    const seen = new Set();
    for (const p of people || []) {
      const u = p.photo_url;
      const at = typeof u === 'string' ? u.indexOf(marker) : -1;
      if (at < 0) continue;
      let path = u.slice(at + marker.length).split('?')[0];
      try { path = decodeURIComponent(path); } catch { continue; }
      if (!IMG.test(path) || seen.has(path)) continue;
      seen.add(path);
      originals.push({ bucket: 'player-photos', path, key: `${SOURCES['player-photos']}${path}`, size: 0 });
    }
    return { originals, have };
  } catch (e) {
    return { error: `Could not list the photos: ${e.message}` };
  }
}

export async function saveThumb(formData) {
  const sb = supabaseServer();
  if (!(await allowed(sb))) return { error: 'Admin login needed.' };
  const key = String(formData.get('key') || '');
  const size = String(formData.get('size') || 'sm');
  const file = formData.get('file');
  if (!SIZES[size]) return { error: 'Bad size.' };
  if (!key || isThumbKey(key) || !IMG.test(key) || key.includes('..')) return { error: 'Bad file name.' };
  if (!file || !file.size || file.size > 400 * 1024) return { error: 'Thumbnail is empty or too big.' };
  const { error } = await sb.storage.from('media').upload(`${SIZES[size].prefix}${key}`, file, { contentType: file.type || 'image/jpeg', upsert: true, cacheControl: '31536000' });
  return error ? { error: error.message } : { ok: true };
}
