'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { notifyAll } from '@/lib/push';

export async function sendAnnouncement(formData) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin/push?error=1');
  const title = String(formData.get('title') || '').trim();
  const body = String(formData.get('body') || '').trim();
  if (!title) redirect('/admin/push?error=2');
  let url = String(formData.get('url_custom') || '').trim() || String(formData.get('url') || '/');
  if (!url.startsWith('/')) url = '/';
  const r = await notifyAll(sb, { title, body, url, tag: `ann-${Date.now()}`, renotify: true });
  revalidatePath('/admin/push');
  redirect(`/admin/push?ok=${r.sent}&of=${r.total}`);
}
