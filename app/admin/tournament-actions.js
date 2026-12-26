'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

async function adminClient() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  return ok ? sb : null;
}
const S = (x) => (x == null ? '' : String(x));

const go = (cid, q) => redirect(`/admin/tournament/${cid}?${q}`);
function bump(cid) {
  revalidatePath(`/tournament/${cid}`);
  revalidatePath(`/admin/tournament/${cid}`);
  revalidatePath(`/competitions/${cid}`);
}

// Foreign / guest players bought in the auction have no profile, so make them guests in the squad.
async function syncGuests(sb, cid) {
  const { data: au } = await sb.from('gz_auctions').select('id').eq('competition_id', cid).maybeSingle();
  if (!au) return 0;
  const { data: lots } = await sb.from('gz_auction_lots').select('foreign_name,sold_team_id').eq('auction_id', au.id).eq('is_foreign', true).eq('status', 'sold');
  const { data: have } = await sb.from('competition_players').select('team_id,players(full_name,is_guest)').eq('competition_id', cid);
  const key = (t, n) => `${S(t)}|${String(n || '').trim().toLowerCase()}`;
  const seen = new Set((have || []).filter((r) => r.players?.is_guest).map((r) => key(r.team_id, r.players.full_name)));
  let n = 0;
  for (const l of lots || []) {
    if (!l.foreign_name || !l.sold_team_id || seen.has(key(l.sold_team_id, l.foreign_name))) continue;
    const code = `GUEST-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
    const { data: p, error } = await sb.from('players').insert({ full_name: l.foreign_name, player_code: code, status: 'archived', is_guest: true }).select('id').single();
    if (error || !p) continue;
    const { error: e2 } = await sb.from('competition_players').insert({ competition_id: cid, player_id: p.id, team_id: l.sold_team_id, jersey_number: null });
    if (e2) await sb.from('players').delete().eq('id', p.id); else n += 1;
  }
  return n;
}

export async function startTournament(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) go(cid, 'error=1');
  const { data: ex } = await sb.from('gz_tournaments').select('competition_id').eq('competition_id', cid).maybeSingle();
  if (!ex) {
    const { data: teams } = await sb.from('teams').select('id').eq('competition_id', cid);
    const tg = Object.fromEntries((teams || []).map((t) => [S(t.id), 'GROUP A']));
    const { error } = await sb.from('gz_tournaments').insert({ competition_id: cid, groups: ['GROUP A'], team_groups: tg });
    if (error) go(cid, 'error=13');
  }
  const n = await syncGuests(sb, cid);
  bump(cid);
  go(cid, `ok=started&guests=${n}`);
}

export async function syncTournamentGuests(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) go(cid, 'error=1');
  const n = await syncGuests(sb, cid);
  bump(cid);
  go(cid, `ok=sync&guests=${n}`);
}

export async function saveTournament(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) go(cid, 'error=1');
  const { data: t } = await sb.from('gz_tournaments').select('*').eq('competition_id', cid).maybeSingle();
  if (!t) go(cid, 'error=2');
  const groups = [...new Set(String(formData.get('groups') || '').split(',').map((x) => x.trim().toUpperCase()).filter(Boolean))].slice(0, 8);
  const patch = {
    season: String(formData.get('season') || '').trim() || null,
    groups: groups.length ? groups : ['GROUP A'],
    winner_team_id: String(formData.get('winner') || '') || null,
    runner_team_id: String(formData.get('runner') || '') || null,
    pot_name: String(formData.get('pot_name') || '').trim() || null,
  };
  const tg = {};
  for (const [k, v] of Object.entries(t.team_groups || {})) tg[k] = patch.groups.includes(v) ? v : patch.groups[0];
  patch.team_groups = tg;
  const img = formData.get('banner');
  if (img && typeof img !== 'string' && img.size > 0) {
    if (img.size > 3.5 * 1024 * 1024) go(cid, 'error=11');
    const ext = (img.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `tournaments/${cid}-${Date.now()}.${ext}`;
    const up = await sb.storage.from('media').upload(path, img, { contentType: img.type });
    if (up.error) go(cid, 'error=12');
    patch.banner_url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  }
  const { error } = await sb.from('gz_tournaments').update(patch).eq('competition_id', cid);
  if (error) go(cid, 'error=13');
  bump(cid);
  go(cid, 'ok=saved');
}

export async function saveTournamentTeams(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) go(cid, 'error=1');
  const { data: t } = await sb.from('gz_tournaments').select('groups').eq('competition_id', cid).maybeSingle();
  if (!t) go(cid, 'error=2');
  const ids = formData.getAll('team_ids').map(String);
  const tg = {}, adjust = {}, qualified = {};
  const n = (v) => { const x = Math.trunc(Number(v)); return Number.isFinite(x) ? x : 0; };
  for (const id of ids) {
    const g = String(formData.get(`grp_${id}`) || '');
    tg[id] = t.groups.includes(g) ? g : t.groups[0];
    if (formData.get(`q_${id}`) === 'on') qualified[id] = true;
    const a = { pts: n(formData.get(`ap_${id}`)), rf: n(formData.get(`arf_${id}`)), bf: n(formData.get(`abf_${id}`)), ra: n(formData.get(`ara_${id}`)), bb: n(formData.get(`abb_${id}`)) };
    if (Object.values(a).some((x) => x !== 0)) adjust[id] = a;
  }
  const { error } = await sb.from('gz_tournaments').update({ team_groups: tg, adjust, qualified }).eq('competition_id', cid);
  if (error) go(cid, 'error=13');
  bump(cid);
  go(cid, 'ok=saved');
}

// Save a fixture, or save it and go straight to the toss.
export async function createTournamentMatch(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  const kind = String(formData.get('kind') || '');
  const back = (q) => redirect(`/admin/tournament/${cid}/new?kind=${encodeURIComponent(kind)}&${q}`);
  if (!sb) back('error=1');
  const a = String(formData.get('team_a') || ''), b = String(formData.get('team_b') || '');
  if (!a || !b || a === b) back('error=3');
  const { data: ok } = await sb.from('teams').select('id').eq('competition_id', cid).in('id', [a, b]);
  if ((ok || []).length !== 2) back('error=14');
  const overs = Number(formData.get('cr_overs')), players = Number(formData.get('cr_players'));
  if (!Number.isInteger(overs) || overs < 1 || overs > 50) back('error=5');
  if (!Number.isInteger(players) || players < 2 || players > 15) back('error=6');
  const date = String(formData.get('date') || ''), time = String(formData.get('time') || '');
  const when = date ? new Date(`${date}T${time || '00:00'}:00+05:30`).toISOString() : null;
  const isGroup = kind.startsWith('g:');
  const label = kind.slice(2).trim();
  const { data: m, error } = await sb.from('matches').insert({
    competition_id: cid, team_a_id: a, team_b_id: b,
    group_name: isGroup ? label : null,
    round_label: isGroup ? 'Match' : label || 'Match',
    season: String(formData.get('season') || '').trim() || null,
    venue: String(formData.get('venue') || '').trim() || null,
    scorer_name: String(formData.get('scorer') || '').trim() || null,
    scheduled_at: when, best_of: 1, cr_overs: overs, cr_players: players,
    cr_wide_run: formData.get('cr_wide_run') === 'on', cr_noball_run: formData.get('cr_noball_run') === 'on',
  }).select('id').single();
  if (error || !m) back('error=4');
  bump(cid);
  revalidatePath(`/admin/competitions/${cid}/matches`);
  if (String(formData.get('go')) === 'start') redirect(`/admin/tournament/${cid}/toss/${m.id}`);
  go(cid, 'ok=fixture');
}

// Toss + playing XI, then straight to the existing scoring console.
export async function startScoring(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  const mid = String(formData.get('match_id'));
  const back = (q) => redirect(`/admin/tournament/${cid}/toss/${mid}?${q}`);
  if (!sb) back('error=1');
  const { data: m } = await sb.from('matches').select('id,status,team_a_id,team_b_id,competition_id,cr_players').eq('id', mid).maybeSingle();
  if (!m || S(m.competition_id) !== cid) back('error=2');
  const toss = String(formData.get('toss_winner') || '');
  const choice = String(formData.get('toss_choice') || '');
  if (m.status === 'scheduled') {
    if (![S(m.team_a_id), S(m.team_b_id)].includes(toss) || !['bat', 'bowl'].includes(choice)) back('error=7');
    const { data: regs } = await sb.from('competition_players').select('player_id,team_id').eq('competition_id', cid).in('team_id', [m.team_a_id, m.team_b_id]);
    const pick = (key, tid) => {
      const okSet = new Set((regs || []).filter((r) => S(r.team_id) === S(tid)).map((r) => S(r.player_id)));
      return [...new Set(formData.getAll(key).map(String))].filter((id) => okSet.has(id));
    };
    const xiA = pick('xi_a', m.team_a_id), xiB = pick('xi_b', m.team_b_id);
    const max = m.cr_players || 11;
    if (xiA.length > max || xiB.length > max) back('error=8');
    if (xiA.some((id) => xiB.includes(id))) back('error=9');
    const { error } = await sb.from('matches').update({ cr_xi_a: xiA, cr_xi_b: xiB, toss_winner_team_id: toss, cr_toss_choice: choice }).eq('id', mid);
    if (error) back('error=4');
  }
  bump(cid);
  redirect(`/admin/matches/${mid}/cricket-score`);
}

// Put an older match (made before the tournament) into a group / title.
export async function setMatchKind(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) go(cid, 'error=1');
  const kind = String(formData.get('kind') || '');
  const isGroup = kind.startsWith('g:');
  const label = kind.slice(2).trim();
  if (!label) go(cid, 'error=13');
  const { error } = await sb.from('matches').update({ group_name: isGroup ? label : null, round_label: isGroup ? 'Match' : label }).eq('id', String(formData.get('match_id'))).eq('competition_id', cid);
  if (error) go(cid, 'error=13');
  bump(cid);
  go(cid, 'ok=saved');
}

export async function deleteTournamentMatch(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  if (!sb) go(cid, 'error=1');
  const { data: m } = await sb.from('matches').select('id,status').eq('id', String(formData.get('match_id'))).eq('competition_id', cid).maybeSingle();
  if (!m) go(cid, 'error=2');
  if (m.status !== 'scheduled') go(cid, 'error=15');
  const { error } = await sb.from('matches').delete().eq('id', m.id);
  if (error) go(cid, 'error=13');
  bump(cid);
  go(cid, 'ok=saved');
}

// Impact player: plays as a Guest, so nothing reaches the real player's profile.
export async function addImpactPlayer(formData) {
  const sb = await adminClient();
  const cid = String(formData.get('competition_id'));
  const mid = String(formData.get('match_id'));
  const back = (q) => redirect(`/admin/tournament/${cid}/impact/${mid}?${q}`);
  if (!sb) back('error=1');
  const { data: m } = await sb.from('matches').select('id,status,team_a_id,team_b_id,competition_id,cr_xi_a,cr_xi_b').eq('id', mid).maybeSingle();
  if (!m || S(m.competition_id) !== cid) back('error=2');
  if (m.status === 'completed') back('error=10');
  const team = String(formData.get('team_id') || '');
  const isA = S(m.team_a_id) === team;
  if (!isA && S(m.team_b_id) !== team) back('error=14');
  let name = String(formData.get('name') || '').trim().replace(/\s+/g, ' ').slice(0, 50);
  const pick = String(formData.get('pick') || '');
  if (!name && pick) {
    const { data: p } = await sb.from('players').select('full_name').eq('id', pick).maybeSingle();
    name = p?.full_name || '';
  }
  if (!name) back('error=16');
  const gname = `${name.replace(/\s*\(Impact\)$/i, '')} (Impact)`;
  const { data: have } = await sb.from('competition_players').select('player_id,players(full_name,is_guest)').eq('competition_id', cid).eq('team_id', team);
  let gid = (have || []).find((r) => r.players?.is_guest && String(r.players.full_name).toLowerCase() === gname.toLowerCase())?.player_id;
  if (!gid) {
    const code = `GUEST-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
    const { data: p, error } = await sb.from('players').insert({ full_name: gname, player_code: code, status: 'archived', is_guest: true }).select('id').single();
    if (error || !p) back('error=4');
    const { error: e2 } = await sb.from('competition_players').insert({ competition_id: cid, player_id: p.id, team_id: team, jersey_number: null });
    if (e2) { await sb.from('players').delete().eq('id', p.id); back('error=4'); }
    gid = p.id;
  }
  const key = isA ? 'cr_xi_a' : 'cr_xi_b';
  const xi = ((isA ? m.cr_xi_a : m.cr_xi_b) || []).map(String);
  if (!xi.includes(S(gid))) {
    const { error } = await sb.from('matches').update({ [key]: [...xi, S(gid)] }).eq('id', mid);
    if (error) back('error=4');
  }
  bump(cid);
  revalidatePath(`/admin/matches/${mid}/cricket-score`);
  back('ok=1');
}

// Last-moment player for a match: a GZM member (pick from the list or type the GZM ID) or a foreign guest (name only, no GZM ID).
// from = 'toss' (before the match) or 'sub' (during the match: also goes straight into the playing XI).
export async function addMatchPlayer(formData) {
  const sb = await adminClient();
  const cid = S(formData.get('competition_id'));
  const mid = S(formData.get('match_id'));
  const team = S(formData.get('team_id'));
  const from = S(formData.get('from')) === 'sub' ? 'sub' : 'toss';
  const base = `/admin/tournament/${cid}/${from}/${mid}`;
  const back = (msg, extra = '') => redirect(`${base}?msg=${encodeURIComponent(msg)}${extra}`);
  if (!sb) redirect('/admin');
  const { data: m } = await sb.from('matches').select('id,status,competition_id,team_a_id,team_b_id,cr_xi_a,cr_xi_b').eq('id', mid).maybeSingle();
  if (!m || S(m.competition_id) !== cid) back('Match nahi mila');
  if (m.status === 'completed') back('Match khatam ho chuka hai');
  const isA = S(m.team_a_id) === team;
  if (!isA && S(m.team_b_id) !== team) back('Team sahi chuno');

  const pick = S(formData.get('pick'));
  const code = S(formData.get('code')).toUpperCase().replace(/\s+/g, '');
  const name = S(formData.get('name')).trim().replace(/\s+/g, ' ').slice(0, 50);
  let pid = null, label = '', madeGuest = false;
  if (pick || code) {
    const q = sb.from('players').select('id,full_name,is_guest').eq(pick ? 'id' : 'player_code', pick || code);
    const { data: p } = await q.maybeSingle();
    if (!p || p.is_guest) back(pick ? 'Player nahi mila' : `GZM ID ${code} nahi mila`);
    pid = p.id; label = p.full_name;
  } else if (name.length >= 2) {
    const gcode = `GUEST-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
    const { data: g, error } = await sb.from('players').insert({ full_name: name, player_code: gcode, status: 'archived', is_guest: true }).select('id').single();
    if (error || !g) back('Add nahi hua, dobara try karo');
    pid = g.id; label = name; madeGuest = true;
  } else {
    back('Player chuno, GZM ID likho ya guest ka naam likho');
  }

  const { data: reg } = await sb.from('competition_players').select('id,team_id').eq('competition_id', cid).eq('player_id', pid).maybeSingle();
  if (reg) {
    if (reg.team_id && S(reg.team_id) !== team) back(`${label} pehle se is competition ki dusri team me hai`);
    if (!reg.team_id) await sb.from('competition_players').update({ team_id: team }).eq('id', reg.id);
  } else {
    const { error } = await sb.from('competition_players').insert({ competition_id: cid, player_id: pid, team_id: team, jersey_number: null });
    if (error) {
      if (madeGuest) await sb.from('players').delete().eq('id', pid);
      back('Add nahi hua, dobara try karo');
    }
  }

  if (from === 'sub') {
    const key = isA ? 'cr_xi_a' : 'cr_xi_b';
    const xi = ((isA ? m.cr_xi_a : m.cr_xi_b) || []).map(String);
    if (!xi.length) back('Pehle toss karke Start Scoring dabao, phir playing team me jodo');
    if (!xi.includes(S(pid))) {
      const { error } = await sb.from('matches').update({ [key]: [...xi, S(pid)] }).eq('id', mid);
      if (error) back('Add nahi hua, dobara try karo');
    }
    revalidatePath(`/admin/matches/${mid}/cricket-score`);
    revalidatePath(`/matches/${mid}`);
  }
  bump(cid);
  back(`✅ ${label}${madeGuest ? ' (Guest)' : ''} add ho gaya${from === 'sub' ? ' aur playing team me aa gaya' : '. Neeche list me tick karke Start Scoring dabao'}`, `&added=${encodeURIComponent(S(pid))}`);
}
