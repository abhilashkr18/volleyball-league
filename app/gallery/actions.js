'use server';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { getFeed } from '@/lib/galleryData';

function voterId(create) {
  const jar = cookies();
  let v = jar.get('gz_voter')?.value;
  if (!v && create) {
    v = crypto.randomUUID();
    jar.set('gz_voter', v, { maxAge: 60 * 60 * 24 * 365, path: '/', sameSite: 'lax', httpOnly: true });
  }
  return v || '';
}

export async function toggleLike(photoId) {
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gallery_toggle_like', { p_photo: String(photoId), p_voter: voterId(true) });
  if (error || !data || !data[0]) return { ok: false };
  return { ok: true, liked: data[0].liked, likes: data[0].likes };
}

export async function addComment(photoId, name, body) {
  const n = String(name || '').trim().slice(0, 40);
  const b = String(body || '').trim().slice(0, 300);
  if (!n || !b) return { ok: false, error: 'Write your name and a comment.' };
  const sb = supabaseServer();
  const { data, error } = await sb.from('photo_comments').insert({ photo_id: String(photoId), name: n, body: b }).select('id,name,body,created_at').single();
  if (error) return { ok: false, error: 'Could not post. Try again.' };
  return { ok: true, comment: data };
}

export async function deleteComment(id) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) return { ok: false };
  const { error } = await sb.from('photo_comments').delete().eq('id', id);
  return { ok: !error };
}

export async function loadMore({ sport, offset }) {
  return getFeed(supabaseServer(), { sport, offset, limit: 8, voter: voterId(false) });
}
