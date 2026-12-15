'use server';
import { supabaseServer } from '@/lib/supabase/server';

export async function savePush(sub, ua) {
  try {
    const k = sub && sub.keys;
    if (!sub || !sub.endpoint || !k || !k.p256dh || !k.auth) return { error: 'Bad subscription.' };
    const { error } = await supabaseServer().rpc('push_save', { p_endpoint: String(sub.endpoint), p_p256dh: String(k.p256dh), p_auth: String(k.auth), p_ua: String(ua || '').slice(0, 200) });
    return error ? { error: 'Could not save.' } : { ok: true };
  } catch { return { error: 'Could not save.' }; }
}

export async function removePush(endpoint) {
  try {
    await supabaseServer().rpc('push_remove', { p_endpoint: String(endpoint || '') });
    return { ok: true };
  } catch { return { error: true }; }
}
