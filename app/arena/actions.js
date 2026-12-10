'use server';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';

function voter(create) {
  const jar = cookies();
  let id = jar.get('gz_arena')?.value;
  if (!id && create) {
    id = crypto.randomUUID();
    jar.set('gz_arena', id, { httpOnly: true, sameSite: 'lax', secure: true, maxAge: 60 * 60 * 24 * 365 * 2, path: '/' });
  }
  return id || null;
}
const fail = (error) => ({ error: error?.message ? 'Kuch gadbad hui. Thodi der baad try karo.' : String(error || 'Kuch gadbad hui.') });

export async function openPack(bonus = false) {
  const sb = supabaseServer();
  const id = voter(true);
  const { data, error } = await sb.rpc('arena_open', { p_voter: id, p_bonus: !!bonus });
  if (error) return fail(error);
  return data;
}

export async function exchangeDupes() {
  const sb = supabaseServer();
  const id = voter(false);
  if (!id) return { error: 'Pehle ek pack kholo.' };
  const { data, error } = await sb.rpc('arena_exchange', { p_voter: id });
  if (error) return fail(error);
  return data;
}

export async function claimGift(giftId, name, code, phone) {
  const sb = supabaseServer();
  const id = voter(false);
  if (!id) return { error: 'Pehle ek pack kholo.' };
  const { data, error } = await sb.rpc('arena_claim', {
    p_voter: id, p_gift: Number(giftId), p_name: String(name || ''), p_code: String(code || ''), p_phone: String(phone || ''),
  });
  if (error) return fail(error);
  return data;
}
