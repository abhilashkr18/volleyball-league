'use server';
import { supabaseServer } from '@/lib/supabase/server';
import { notifyAll } from '@/lib/push';

export async function notifyPadhai(id) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) return null;
  const { data: x } = await sb.from('gz_padhai').select('id,title,last_date').eq('id', Number(id)).maybeSingle();
  if (!x) return null;
  return notifyAll(sb, {
    title: '📚 New on Padhai Corner',
    body: x.last_date ? `${x.title} · Last date: ${x.last_date.split('-').reverse().join('-')}` : x.title,
    url: '/padhai',
    tag: `padhai-${x.id}`,
  });
}
