'use server';
import { randomInt, randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { CHARS, RARITIES, tierOf } from '@/lib/characters';

// Same visitor cookie the Card Packs already use; created here only if missing.
function voter() {
  const jar = cookies();
  let id = jar.get('gz_arena')?.value || '';
  if (id.length < 8 || id.length > 80) {
    id = randomUUID();
    jar.set('gz_arena', id, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', secure: true });
  }
  return id;
}

function roll() {
  const by = {};
  CHARS.forEach((c) => (by[tierOf(c)] ||= []).push(c));
  const keys = RARITIES.filter((r) => by[r.k]?.length);
  const total = keys.reduce((t, r) => t + r.w, 0);
  const picks = [];
  while (picks.length < 3) {
    let x = randomInt(total); let k = keys[0].k;
    for (const r of keys) { if (x < r.w) { k = r.k; break; } x -= r.w; }
    const c = by[k][randomInt(by[k].length)];
    if (!picks.some((p) => p.id === c.id)) picks.push(c);
  }
  return picks;
}

export async function openCharPack() {
  const secret = process.env.CRON_SECRET;
  if (!secret) return { ok: false, e: 'config' };
  const sb = supabaseServer();
  const id = voter();
  const picks = roll();
  const { data: before } = await sb.rpc('char_album_get', { p_voter: id });
  const { data, error } = await sb.rpc('char_album_open', { p_voter: id, p_ids: picks.map((c) => c.id), p_secret: secret });
  if (error || !data) return { ok: false, e: 'db' };
  if (!data.ok) return { ok: false, e: data.e };
  const had = before?.owned || {};
  return { ok: true, drop: picks.map((c) => ({ id: c.id, isNew: !had[c.id] })), owned: data.owned };
}

export async function claimMilestone(milestone, name, phone) {
  const sb = supabaseServer();
  const id = voter();
  const { data, error } = await sb.rpc('char_claim', { p_voter: id, p_milestone: Number(milestone), p_name: String(name || ''), p_phone: String(phone || '') });
  if (error || !data) return { ok: false, e: 'db' };
  return data;
}
