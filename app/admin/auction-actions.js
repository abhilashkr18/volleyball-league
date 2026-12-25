'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { teamStats, minBidFor, maxAllowedBid, pickNextTurn, orderOf, rupee } from '@/lib/auction';
import { notifyFast } from '@/lib/push';

// ---------- helpers ----------
async function adminClient() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  return ok ? sb : null;
}
const num = (v) => {
  const n = Math.floor(Number(String(v ?? '').replace(/[,\s₹]/g, '')));
  return Number.isFinite(n) ? n : NaN;
};
const optNum = (v) => (String(v ?? '').trim() === '' ? null : num(v));

async function load(sb, auctionId) {
  const { data: a } = await sb.from('gz_auctions').select('*').eq('id', auctionId).maybeSingle();
  if (!a) return null;
  const { data: teams } = await sb.from('gz_auction_teams').select('id,team_id,purse,turn_pos').eq('auction_id', auctionId).order('turn_pos');
  const { data: lots } = await sb.from('gz_auction_lots').select('*').eq('auction_id', auctionId);
  return { a, teams: teams || [], lots: lots || [] };
}
function bump(a) {
  revalidatePath('/auction');
  revalidatePath(`/auction/${a.competition_id}`);
  revalidatePath(`/competitions/${a.competition_id}`);
  revalidatePath(`/admin/auctions/${a.competition_id}`);
}
// Who is on the block / who bought: names for the phone notifications.
async function pushNames(sb, lot, teamId) {
  let who = lot.foreign_name || 'Player';
  if (lot.player_id) { const { data } = await sb.from('players').select('full_name').eq('id', lot.player_id).maybeSingle(); if (data) who = data.full_name; }
  let team = '';
  if (teamId) { const { data } = await sb.from('teams').select('name').eq('id', teamId).maybeSingle(); team = data?.name || ''; }
  return { who, team };
}
const aucPush = (sb, a, title, body) => notifyFast(sb, { title, body, url: `/auction/${a.competition_id}`, tag: 'auction-live', renotify: true, ttl: 600 });
const currentLot = (s) => s.lots.find((l) => l.id === s.a.current_lot_id && l.status === 'live') || null;

// ---------- SETUP (forms, redirect back with ?error=N or ?ok=1) ----------
// Jis admin step page se form bheja gaya, wahin wapas bhejo (warna hub par).
const back = (cid, q) => {
  let path = `/admin/auctions/${cid}`;
  try {
    const ref = headers().get('referer');
    if (ref) { const p = new URL(ref).pathname; if (p.startsWith(path)) path = p; }
  } catch (e) {}
  redirect(`${path}?${q}`);
};

function readSettings(formData) {
  return {
    sport_pool: num(formData.get('sport_pool')),
    max_squad: num(formData.get('max_squad')),
    default_base: num(formData.get('default_base')),
    max_bid: optNum(formData.get('max_bid')),
    reserve_per_slot: num(formData.get('reserve_per_slot') || 0),
  };
}
function settingsError(s) {
  if (!(s.sport_pool >= 0) || !(s.max_squad >= 1) || !(s.default_base >= 0)) return 1;
  if (s.max_bid !== null && !(s.max_bid >= s.default_base)) return 2;
  if (!(s.reserve_per_slot >= 0)) return 1;
  return 0;
}

export async function createAuction(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const s = readSettings(formData);
  const err = settingsError(s);
  if (err) back(cid, `error=${err}`);
  const { error } = await sb.from('gz_auctions').insert({ competition_id: cid, ...s });
  if (error) back(cid, 'error=3');
  revalidatePath('/auction');
  back(cid, 'ok=1');
}

export async function saveAuctionSettings(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: a } = await sb.from('gz_auctions').select('id,status,competition_id').eq('id', String(formData.get('auction_id'))).maybeSingle();
  if (!a || !['setup', 'paused'].includes(a.status)) back(cid, 'error=4');
  const s = readSettings(formData);
  const err = settingsError(s);
  if (err) back(cid, `error=${err}`);
  const { error } = await sb.from('gz_auctions').update(s).eq('id', a.id);
  if (error) back(cid, 'error=3');
  bump(a);
  back(cid, 'ok=1');
}

export async function saveAuctionTeam(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const auctionId = String(formData.get('auction_id'));
  const teamId = String(formData.get('team_id'));
  const { data: a } = await sb.from('gz_auctions').select('id,status,competition_id').eq('id', auctionId).maybeSingle();
  if (!a || a.status !== 'setup') back(cid, 'error=4');
  const purse = num(formData.get('purse'));
  if (!(purse >= 0)) back(cid, 'error=5');
  const owners = [];
  // Registered owner chuna ho to usi ki details lo
  const regId = String(formData.get('reg_id') || '');
  if (regId) {
    const { data: r } = await sb.from('gz_kpl_owners').select('name,code,co_name,co_code').eq('id', regId).eq('status', 'approved').maybeSingle();
    if (r) {
      formData.set('owner1_code', r.code || ''); formData.set('owner1_name', r.name);
      formData.set('owner2_code', r.co_code || ''); formData.set('owner2_name', r.co_name || '');
    }
  }
  for (const n of [1, 2]) {
    const code = String(formData.get(`owner${n}_code`) || '').trim().toUpperCase();
    const guest = String(formData.get(`owner${n}_name`) || '').trim().slice(0, 60);
    if (code) {
      const { data: p } = await sb.from('players').select('id,full_name,status').eq('player_code', code).maybeSingle();
      if (!p || p.status !== 'active') back(cid, 'error=18');
      owners.push({ player_id: String(p.id), code, name: p.full_name });
    } else if (guest) owners.push({ player_id: null, code: null, name: guest });
  }
  if (!owners.length) back(cid, 'error=17');
  const keyOf = (o) => o.player_id || o.name.toLowerCase();
  const { data: allTeams } = await sb.from('gz_auction_teams').select('team_id,owners').eq('auction_id', auctionId);
  const taken = (allTeams || []).filter((t) => String(t.team_id) !== teamId).flatMap((t) => t.owners || []).map(keyOf);
  const keys = owners.map(keyOf);
  if (new Set(keys).size !== keys.length || keys.some((k) => taken.includes(k))) back(cid, 'error=19');
  const before = (allTeams || []).find((t) => String(t.team_id) === teamId)?.owners || [];
  const owner = owners.map((o) => o.name).join(' & ');
  const { data: ok } = await sb.from('teams').select('id').eq('id', teamId).eq('competition_id', a.competition_id).maybeSingle();
  if (!ok) back(cid, 'error=3');
  const { data: ex } = await sb.from('gz_auction_teams').select('id').eq('auction_id', auctionId).eq('team_id', teamId).maybeSingle();
  const posRaw = optNum(formData.get('turn_pos'));
  if (ex) {
    const patch = { owner_name: owner, owners, purse };
    if (posRaw !== null && posRaw >= 1) patch.turn_pos = posRaw;
    const { error } = await sb.from('gz_auction_teams').update(patch).eq('id', ex.id);
    if (error) back(cid, 'error=3');
  } else {
    const { data: all } = await sb.from('gz_auction_teams').select('turn_pos').eq('auction_id', auctionId);
    if ((all || []).length >= 5) back(cid, 'error=20');
    const next = Math.max(0, ...(all || []).map((r) => r.turn_pos)) + 1;
    const { error } = await sb.from('gz_auction_teams').insert({ auction_id: auctionId, team_id: teamId, owner_name: owner, owners, purse, turn_pos: posRaw !== null && posRaw >= 1 ? posRaw : next });
    if (error) back(cid, 'error=3');
  }
  // Purane owner ko team se hatao, naye ko team me daalo aur boli list se nikaalo.
  for (const o of before) {
    if (o.player_id && !keys.includes(o.player_id)) await sb.from('competition_players').update({ team_id: null }).eq('competition_id', a.competition_id).eq('player_id', o.player_id);
  }
  for (const o of owners) {
    if (!o.player_id) {
      await sb.from('gz_auction_lots').delete().eq('auction_id', a.id).is('player_id', null).ilike('foreign_name', o.name.replace(/[\\%_]/g, '\\$&'));
      continue;
    }
    await sb.from('gz_auction_lots').delete().eq('auction_id', a.id).eq('player_id', o.player_id);
    const { data: reg } = await sb.from('competition_players').select('id').eq('competition_id', a.competition_id).eq('player_id', o.player_id).maybeSingle();
    if (reg) await sb.from('competition_players').update({ team_id: teamId }).eq('id', reg.id);
    else await sb.from('competition_players').insert({ competition_id: a.competition_id, player_id: o.player_id, team_id: teamId });
  }
  bump(a);
  back(cid, 'ok=1');
}

export async function removeAuctionTeam(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: a } = await sb.from('gz_auctions').select('id,status,competition_id').eq('id', String(formData.get('auction_id'))).maybeSingle();
  if (!a || a.status !== 'setup') back(cid, 'error=4');
  const { data: gone } = await sb.from('gz_auction_teams').select('owners').eq('auction_id', a.id).eq('team_id', String(formData.get('team_id'))).maybeSingle();
  for (const o of gone?.owners || []) {
    if (o.player_id) await sb.from('competition_players').update({ team_id: null }).eq('competition_id', a.competition_id).eq('player_id', o.player_id);
  }
  await sb.from('gz_auction_teams').delete().eq('auction_id', a.id).eq('team_id', String(formData.get('team_id')));
  bump(a);
  back(cid, 'ok=1');
}

export async function splitPool(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: a } = await sb.from('gz_auctions').select('id,status,sport_pool,competition_id').eq('id', String(formData.get('auction_id'))).maybeSingle();
  if (!a || a.status !== 'setup') back(cid, 'error=4');
  const { data: ts } = await sb.from('gz_auction_teams').select('id').eq('auction_id', a.id);
  if (!ts || ts.length === 0) back(cid, 'error=6');
  const each = Math.floor(Number(a.sport_pool) / ts.length);
  await sb.from('gz_auction_teams').update({ purse: each }).eq('auction_id', a.id);
  bump(a);
  back(cid, 'ok=1');
}

// Register a site player on the auction block.
export async function addAuctionPlayer(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: a } = await sb.from('gz_auctions').select('id,status,max_bid,competition_id,competitions(sport_id)').eq('id', String(formData.get('auction_id'))).maybeSingle();
  if (!a || a.status === 'completed') back(cid, 'error=4');
  const code = String(formData.get('code') || '').trim().toUpperCase();
  if (!code) back(cid, 'error=7');
  const base = num(formData.get('base_price'));
  if (!(base >= 0) || (a.max_bid !== null && base > Number(a.max_bid))) back(cid, 'error=8');
  const { data: p } = await sb.from('players').select('id,status').eq('player_code', code).maybeSingle();
  if (!p || p.status !== 'active') back(cid, 'error=9');
  const sportId = a.competitions?.sport_id;
  const { data: ps } = await sb.from('player_sports').select('player_id').eq('player_id', p.id).eq('sport_id', sportId).maybeSingle();
  if (!ps) back(cid, 'error=10');
  const skill = String(formData.get('skill') || '').trim() || null;
  const { error } = await sb.from('gz_auction_lots').insert({ auction_id: a.id, player_id: p.id, skill, base_price: base, is_foreign: false });
  if (error) back(cid, error.code === '23505' ? 'error=11' : 'error=3');
  // Also register the player in the competition (no team yet) so they show up as registered.
  const { data: reg } = await sb.from('competition_players').select('id').eq('competition_id', a.competition_id).eq('player_id', p.id).maybeSingle();
  if (!reg) await sb.from('competition_players').insert({ competition_id: a.competition_id, player_id: p.id, team_id: null });
  bump(a);
  back(cid, 'ok=1');
}

// Guest / foreign player: plays the competition, no profile on the site.
export async function addForeignPlayer(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: a } = await sb.from('gz_auctions').select('id,status,max_bid,competition_id').eq('id', String(formData.get('auction_id'))).maybeSingle();
  if (!a || a.status === 'completed') back(cid, 'error=4');
  const name = String(formData.get('name') || '').trim().slice(0, 60);
  if (!name) back(cid, 'error=12');
  const base = num(formData.get('base_price'));
  if (!(base >= 0) || (a.max_bid !== null && base > Number(a.max_bid))) back(cid, 'error=8');
  const skill = String(formData.get('skill') || '').trim() || null;
  const { error } = await sb.from('gz_auction_lots').insert({ auction_id: a.id, foreign_name: name, is_foreign: true, skill, base_price: base });
  if (error) back(cid, 'error=3');
  bump(a);
  back(cid, 'ok=1');
}

export async function updateLot(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: lot } = await sb.from('gz_auction_lots').select('id,status,auction_id,auctions:gz_auctions(max_bid,competition_id)').eq('id', String(formData.get('id'))).maybeSingle();
  if (!lot || lot.status !== 'pending') back(cid, 'error=13');
  const base = num(formData.get('base_price'));
  const mb = lot.auctions?.max_bid;
  if (!(base >= 0) || (mb !== null && mb !== undefined && base > Number(mb))) back(cid, 'error=8');
  const skill = String(formData.get('skill') || '').trim() || null;
  await sb.from('gz_auction_lots').update({ base_price: base, skill }).eq('id', lot.id);
  bump(lot.auctions);
  back(cid, 'ok=1');
}

export async function removeLot(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const { data: lot } = await sb.from('gz_auction_lots').select('id,status,auctions:gz_auctions(competition_id)').eq('id', String(formData.get('id'))).maybeSingle();
  if (!lot || lot.status !== 'pending') back(cid, 'error=13');
  await sb.from('gz_auction_lots').delete().eq('id', lot.id);
  bump(lot.auctions);
  back(cid, 'ok=1');
}

export async function startAuction(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) back(cid, 'error=99');
  const s = await load(sb, String(formData.get('auction_id')));
  if (!s || s.a.status !== 'setup') back(cid, 'error=4');
  if (s.teams.length < 2) back(cid, 'error=14');
  if (s.teams.some((t) => !(Number(t.purse) > 0))) back(cid, 'error=5');
  if (s.lots.length === 0) back(cid, 'error=15');
  await sb.from('gz_auctions').update({ status: 'live', round: 1, current_lot_id: null }).eq('id', s.a.id);
  await aucPush(sb, s.a, '🔨 AUCTION SHURU!', 'Live bidding chalu ho gayi. Abhi dekho!');
  bump(s.a);
  back(cid, 'ok=1');
}

// ---------- LIVE CONSOLE (called from the browser, return { error } or { ok }) ----------
const fail = (error) => ({ error });

export async function nextLot(auctionId) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (a.status !== 'live') return fail(a.status === 'paused' ? 'Auction is paused. Resume it first.' : 'Auction is not live.');
  if (currentLot(s)) return fail('A player is already on the block. Finish that one first.');

  let round = a.round;
  let pool = s.lots.filter((l) => l.status === 'pending' && l.round === round);
  let msg = '';
  if (pool.length === 0 && round === 1) {
    const unsold = s.lots.filter((l) => l.status === 'unsold');
    if (unsold.length) {
      await sb.from('gz_auction_lots').update({ status: 'pending', round: 2, current_bid: null, leader_team_id: null, turn_team_id: null, passed: [], resolved_at: null }).in('id', unsold.map((l) => l.id));
      round = 2;
      await sb.from('gz_auctions').update({ round: 2 }).eq('id', a.id);
      pool = unsold;
      msg = 'Round 1 finished. Unsold players are back for round 2.';
    }
  }
  if (pool.length === 0) {
    await sb.from('gz_auctions').update({ status: 'completed', current_lot_id: null }).eq('id', a.id);
    await aucPush(sb, a, '🏁 AUCTION COMPLETE!', 'Saari teams ban gayi. Squads dekho!');
    bump(a);
    return { ok: true, done: true, msg: 'Auction complete. All players are done.' };
  }
  // Pehle saare A, phir B, phir C...; ek category ke andar random. Bina category wale aakhir me.
  const catOf = (l) => String(l.skill || '').split(' · ').pop().trim().toUpperCase();
  const rank = (l) => (/^[A-D]$/.test(catOf(l)) ? catOf(l).charCodeAt(0) : 999);
  const best = Math.min(...pool.map(rank));
  const set = pool.filter((l) => rank(l) === best);
  const lot = set[Math.floor(Math.random() * set.length)];
  const orderNo = Math.max(0, ...s.lots.map((l) => l.order_no || 0)) + 1;
  const order = orderOf(s.teams);
  const done = s.lots.filter((l) => l.status === 'sold' || l.status === 'unsold').length;
  const fresh = { ...lot, current_bid: null, leader_team_id: null, passed: [], status: 'live' };
  const turn = pickNextTurn({ auction: a, teams: s.teams, lots: s.lots, lot: fresh, startIndex: order.length ? done % order.length : 0 });
  const { error } = await sb.from('gz_auction_lots').update({ status: 'live', order_no: orderNo, current_bid: null, leader_team_id: null, passed: [], turn_team_id: turn, sold_team_id: null, sold_price: null, resolved_at: null }).eq('id', lot.id);
  if (error) return fail('Could not start this player. Try again.');
  await sb.from('gz_auctions').update({ current_lot_id: lot.id }).eq('id', a.id);
  { const n = await pushNames(sb, lot, null); await aucPush(sb, a, `🔨 Ab boli me: ${n.who}`, `Base ${rupee(lot.base_price)}${lot.skill ? ' · ' + lot.skill : ''}`); }
  bump(a);
  return { ok: true, msg };
}

export async function placeBid(auctionId, amountRaw) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (a.status !== 'live') return fail(a.status === 'paused' ? 'Auction is paused.' : 'Auction is not live.');
  const lot = currentLot(s);
  if (!lot) return fail('No player is on the block.');
  if (lot.turn_team_id == null) return fail('No team has the turn. Mark the player SOLD or UNSOLD.');
  const amount = num(amountRaw);
  if (!Number.isFinite(amount)) return fail('Enter the bid amount.');
  const team = String(lot.turn_team_id);
  const st = teamStats(s.teams, s.lots)[team];
  const min = minBidFor(lot);
  if (amount < min) return fail(`Bid must be at least ${rupee(min)}.`);
  const max = maxAllowedBid(a, st);
  if (amount > max) return fail(`This team can bid at most ${rupee(max)} (purse, squad reserve and max bid rules).`);
  const order = orderOf(s.teams);
  const idx = order.indexOf(team);
  const after = { ...lot, current_bid: amount, leader_team_id: team };
  const turn = pickNextTurn({ auction: a, teams: s.teams, lots: s.lots, lot: after, startIndex: idx + 1 });
  const ins = await sb.from('gz_auction_bids').insert({ auction_id: a.id, lot_id: lot.id, team_id: team, amount });
  if (ins.error) return fail('Could not save the bid. Try again.');
  const { error } = await sb.from('gz_auction_lots').update({ current_bid: amount, leader_team_id: team, turn_team_id: turn }).eq('id', lot.id).eq('status', 'live');
  if (error) return fail('Could not update the bid. Try again.');
  bump(a);
  return { ok: true };
}

export async function passTurn(auctionId) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (a.status !== 'live') return fail('Auction is not live.');
  const lot = currentLot(s);
  if (!lot) return fail('No player is on the block.');
  if (lot.turn_team_id == null) return fail('No team has the turn.');
  const team = String(lot.turn_team_id);
  const passed = [...new Set([...(lot.passed || []).map(String), team])];
  const idx = orderOf(s.teams).indexOf(team);
  const turn = pickNextTurn({ auction: a, teams: s.teams, lots: s.lots, lot: { ...lot, passed }, startIndex: idx + 1 });
  const { error } = await sb.from('gz_auction_lots').update({ passed, turn_team_id: turn }).eq('id', lot.id).eq('status', 'live');
  if (error) return fail('Could not save the pass. Try again.');
  bump(a);
  return { ok: true };
}

async function syncRegistration(sb, a, lot, teamId) {
  if (!lot.player_id) return;
  const { data: reg } = await sb.from('competition_players').select('id').eq('competition_id', a.competition_id).eq('player_id', lot.player_id).maybeSingle();
  if (reg) await sb.from('competition_players').update({ team_id: teamId }).eq('id', reg.id);
  else await sb.from('competition_players').insert({ competition_id: a.competition_id, player_id: lot.player_id, team_id: teamId });
}

export async function markSold(auctionId) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (a.status !== 'live') return fail('Auction is not live.');
  const lot = currentLot(s);
  if (!lot) return fail('No player is on the block.');
  if (lot.current_bid == null || lot.leader_team_id == null) return fail('Nobody has bid yet. Use UNSOLD instead.');
  const { error } = await sb.from('gz_auction_lots').update({ status: 'sold', sold_team_id: lot.leader_team_id, sold_price: lot.current_bid, turn_team_id: null, resolved_at: new Date().toISOString() }).eq('id', lot.id).eq('status', 'live');
  if (error) return fail('Could not mark sold. Try again.');
  await sb.from('gz_auctions').update({ current_lot_id: null }).eq('id', a.id);
  await syncRegistration(sb, a, lot, lot.leader_team_id);
  { const n = await pushNames(sb, lot, lot.leader_team_id); await aucPush(sb, a, `📣 SOLD! ${n.who} → ${n.team}`, `${rupee(lot.current_bid)} me bika`); }
  bump(a);
  revalidatePath('/players');
  return { ok: true };
}

export async function markUnsold(auctionId) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (a.status !== 'live') return fail('Auction is not live.');
  const lot = currentLot(s);
  if (!lot) return fail('No player is on the block.');
  if (lot.current_bid != null) return fail('This player has a bid. Use SOLD, or undo the bid first.');
  const { error } = await sb.from('gz_auction_lots').update({ status: 'unsold', turn_team_id: null, resolved_at: new Date().toISOString() }).eq('id', lot.id).eq('status', 'live');
  if (error) return fail('Could not mark unsold. Try again.');
  await sb.from('gz_auctions').update({ current_lot_id: null }).eq('id', a.id);
  { const n = await pushNames(sb, lot, null); await aucPush(sb, a, `❌ UNSOLD: ${n.who}`, 'Kisi ne nahi liya. Dobara aayega.'); }
  bump(a);
  return { ok: true };
}

// Undo the latest bid on the player currently on the block.
export async function undoLastBid(auctionId) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (a.status !== 'live') return fail('Auction is not live.');
  const lot = currentLot(s);
  if (!lot) return fail('No player is on the block.');
  const { data: bids } = await sb.from('gz_auction_bids').select('id,team_id,amount,created_at').eq('lot_id', lot.id).order('created_at', { ascending: false });
  if (!bids || bids.length === 0) return fail('There is no bid to undo.');
  const [last, prev] = bids;
  await sb.from('gz_auction_bids').delete().eq('id', last.id);
  // The team that made the undone bid gets the turn back; earlier passes are cleared.
  const { error } = await sb.from('gz_auction_lots').update({
    current_bid: prev ? prev.amount : null,
    leader_team_id: prev ? prev.team_id : null,
    turn_team_id: last.team_id,
    passed: [],
  }).eq('id', lot.id);
  if (error) return fail('Could not undo. Try again.');
  bump(a);
  return { ok: true };
}

// Take back the most recent SOLD / UNSOLD result (when no player is on the block).
export async function revertLastResult(auctionId) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (!['live', 'paused', 'completed'].includes(a.status)) return fail('Auction has not started.');
  if (currentLot(s)) return fail('Finish the current player first.');
  const done = s.lots.filter((l) => (l.status === 'sold' || l.status === 'unsold') && l.resolved_at).sort((x, y) => new Date(y.resolved_at) - new Date(x.resolved_at));
  const lot = done[0];
  if (!lot) return fail('Nothing to take back yet.');
  const wasSold = lot.status === 'sold';
  const { error } = await sb.from('gz_auction_lots').update({ status: 'live', sold_team_id: null, sold_price: null, resolved_at: null, turn_team_id: null, rtm_from: null }).eq('id', lot.id);
  if (error) return fail('Could not take it back. Try again.');
  await sb.from('gz_auctions').update({ current_lot_id: lot.id, status: 'live' }).eq('id', a.id);
  if (wasSold) await syncRegistration(sb, a, lot, null);
  bump(a);
  return { ok: true, msg: 'Back on the block. Mark it SOLD or UNSOLD again, or undo the last bid.' };
}

export async function setAuctionStatus(auctionId, status) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  if (!['live', 'paused', 'completed'].includes(status)) return fail('Bad status.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  if (s.a.status === 'setup') return fail('Start the auction first.');
  if (status === 'completed' && currentLot(s)) return fail('Finish the current player before ending.');
  await sb.from('gz_auctions').update({ status }).eq('id', s.a.id);
  bump(s.a);
  return { ok: true };
}

// RTM: aakhri bike player ko purani team usi daam pe wapas leti hai. Har team ko sirf ek.
export async function applyRtm(auctionId, teamIdRaw) {
  const sb = await adminClient();
  if (!sb) return fail('Not allowed.');
  const s = await load(sb, auctionId);
  if (!s) return fail('Auction not found.');
  const { a } = s;
  if (!['live', 'completed'].includes(a.status)) return fail('Auction is not live.');
  if (currentLot(s)) return fail('Agla player shuru ho gaya, ab RTM nahi.');
  const lot = s.lots.filter((l) => (l.status === 'sold' || l.status === 'unsold') && l.resolved_at).sort((x, y) => new Date(y.resolved_at) - new Date(x.resolved_at))[0];
  if (!lot || lot.status !== 'sold' || lot.rtm_from != null) return fail('Is player pe RTM nahi lag sakta.');
  const team = s.teams.find((t) => String(t.team_id) === String(teamIdRaw));
  if (!team || String(team.team_id) === String(lot.sold_team_id)) return fail('Doosri team chuno.');
  if (s.lots.some((l) => l.rtm_from != null && String(l.sold_team_id) === String(team.team_id))) return fail('Is team ka RTM use ho chuka hai.');
  const st = teamStats(s.teams, s.lots)[String(team.team_id)];
  if (st.count >= Number(a.max_squad) || maxAllowedBid(a, st) < Number(lot.sold_price)) return fail('Is team ke paas paisa ya jagah nahi hai.');
  const { data: done, error } = await sb.from('gz_auction_lots').update({ sold_team_id: team.team_id, rtm_from: String(lot.sold_team_id) }).eq('id', lot.id).eq('status', 'sold').is('rtm_from', null).select('id');
  if (error || !done?.length) return fail('RTM nahi laga. Dobara try karo.');
  await syncRegistration(sb, a, lot, team.team_id);
  { const n = await pushNames(sb, lot, team.team_id); await aucPush(sb, a, `🃏 RTM! ${n.who} → ${n.team}`, `${rupee(lot.sold_price)} me wapas`); }
  bump(a);
  revalidatePath('/players');
  return { ok: true, msg: 'RTM lag gaya!' };
}
