'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { buildBoard } from '@/lib/fantasyData';
import { teamCoins } from '@/lib/fantasyCoins';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) throw new Error('Not an admin');
  return sb;
}
const S = (fd, k) => String(fd.get(k) || '');

export async function fantasySetStatus(fd) {
  const sb = await guard();
  await sb.rpc('gz_fantasy_admin_set', { p_id: S(fd, 'id'), p_status: S(fd, 'status') });
  revalidatePath('/admin/fantasy');
}

// Removes a fantasy account for good (frees its GZM ID, mobile and email).
export async function fantasyRemove(fd) {
  const sb = await guard();
  await sb.rpc('gz_fantasy_admin_remove', { p_id: S(fd, 'id') });
  revalidatePath('/admin/fantasy');
}

export async function fantasyGrantCoins(fd) {
  const sb = await guard();
  const n = parseInt(S(fd, 'amount'), 10);
  if (!Number.isFinite(n) || n === 0) return;
  await sb.rpc('gz_fantasy_admin_grant', { p_id: S(fd, 'id'), p_delta: n, p_reason: S(fd, 'reason') || 'bonus' });
  revalidatePath('/admin/fantasy');
}

// Pays the top 10 of a finished match. Works only once per match.
export async function fantasySettle(fd) {
  const sb = await guard();
  const id = S(fd, 'match');
  const board = await buildBoard(sb, id);
  const ranked = board.entries.filter((e) => String(e.match_id) === id).sort((a, b) => b.score.total - a.score.total).map((e) => e.name);
  // Coins for what each team's players really did, plus the Captain masterstroke.
  const info = board.perMatch[id];
  const extra = board.entries.filter((e) => String(e.match_id) === id).map((e) => ({ name: e.name, ...teamCoins(e, info ? info.pts : {}) })).filter((x) => x.perf > 0 || x.cm > 0);
  await sb.rpc('gz_fantasy_settle', { p_match: id, p_names: ranked, p_extra: extra });
  revalidatePath('/admin/fantasy');
}
