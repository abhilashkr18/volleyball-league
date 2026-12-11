'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Jis admin step page se form bheja gaya, wahin wapas bhejo (warna hub par).
const back = (cid, q) => {
  let path = `/admin/auctions/${cid}`;
  try {
    const ref = headers().get('referer');
    if (ref) { const p = new URL(ref).pathname; if (p.startsWith(path)) path = p; }
  } catch (e) {}
  redirect(`${path}?${q}`);
};

// Approved registrations ko auction ke player pool me daalta hai (ek registration sirf ek baar).
export async function importRegistrations(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) back(cid, 'error=99');
  const { data: a } = await sb.from('gz_auctions').select('id,status,max_bid,default_base,competition_id').eq('id', String(formData.get('auction_id'))).maybeSingle();
  if (!a || a.status === 'completed') back(cid, 'error=4');
  const { data: regs } = await sb.from('registrations').select('*').eq('competition_id', String(a.competition_id)).eq('status', 'approved').is('lot_id', null).order('id');
  if (!regs || regs.length === 0) back(cid, 'error=16');

  let added = 0;
  for (const r of regs) {
    let base = r.base_price ?? Number(a.default_base);
    if (a.max_bid !== null && base > Number(a.max_bid)) base = Number(a.max_bid);
    const skill = [r.skill, r.category].filter(Boolean).join(' · ') || null;
    let player = null;
    if (r.player_code) {
      const { data: p } = await sb.from('players').select('id,status').eq('player_code', r.player_code).maybeSingle();
      if (p && p.status === 'active') player = p;
    }
    const row = player
      ? { auction_id: a.id, player_id: player.id, skill, base_price: base, is_foreign: false }
      : { auction_id: a.id, foreign_name: String(r.name).slice(0, 60), is_foreign: true, skill, base_price: base };
    const { data: lot, error } = await sb.from('gz_auction_lots').insert(row).select('id').single();
    if (error) {
      if (error.code === '23505') await sb.from('registrations').update({ lot_id: 'existing' }).eq('id', r.id);
      continue;
    }
    await sb.from('registrations').update({ lot_id: String(lot.id) }).eq('id', r.id);
    if (player) {
      const { data: reg } = await sb.from('competition_players').select('id').eq('competition_id', a.competition_id).eq('player_id', player.id).maybeSingle();
      if (!reg) await sb.from('competition_players').insert({ competition_id: a.competition_id, player_id: player.id, team_id: null });
    }
    added += 1;
  }
  revalidatePath('/auction');
  revalidatePath(`/auction/${a.competition_id}`);
  revalidatePath(`/admin/auctions/${a.competition_id}`);
  back(cid, `ok=1&imported=${added}`);
}

// Commentary intro me ek extra line (jaise trophy ya inaam ki baat)
export async function saveIntro(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) back(cid, 'error=99');
  const intro = String(formData.get('intro') || '').trim().slice(0, 300) || null;
  const { error } = await sb.from('gz_auctions').update({ intro }).eq('id', String(formData.get('auction_id')));
  if (error) back(cid, 'error=3');
  revalidatePath(`/auction/${cid}`);
  back(cid, 'ok=1');
}
