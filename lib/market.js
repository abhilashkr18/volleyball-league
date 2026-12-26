import { xpOf } from '@/lib/xp';
import { computeStats } from '@/lib/kplStats';

export async function allRows(make) {
  const out = [];
  for (let from = 0; from < 20000; from += 500) {
    const { data, error } = await make().range(from, from + 499);
    if (error) break;
    out.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return out;
}
export const IST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const addDays = (d, n) => new Date(new Date(d + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);
export const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };

export const SORTS = ['gain', 'loss', 'rating', 'pick', 'price', 'up', 'value'];

export function sortRows(rows, sort, role = '', q = '') {
  const ql = String(q || '').trim().toLowerCase();
  const cmp = {
    gain: (a, b) => b.move - a.move, loss: (a, b) => a.move - b.move, rating: (a, b) => b.rating - a.rating || b.fair - a.fair,
    pick: (a, b) => (b.rating >= 40) - (a.rating >= 40) || b.chg - a.chg,
    price: (a, b) => (b.owner ? b.fair : (b.last?.price ?? b.fair)) - (a.owner ? a.fair : (a.last?.price ?? a.fair)),
    up: (a, b) => b.rating - a.rating || b.fair - a.fair, value: (a, b) => b.fair - a.fair || b.rating - a.rating,
  }[sort] || ((a, b) => b.fair - a.fair);
  return rows
    .filter((r) => (!ql || r.p.full_name.toLowerCase().includes(ql) || r.p.player_code.toLowerCase().includes(ql)) && (!role || r.role[1] === role) && (sort !== 'up' || r.up))
    .sort(cmp);
}

export async function loadMarket(sb) {
  const [lots, careers, players, squad, ownerRows, isAdminR, oldBids, oldAwards] = await Promise.all([
    allRows(() => sb.from('gz_auction_lots')
      .select('status,sold_price,resolved_at,players(player_code,full_name,photo_url),sold_team:teams!gz_auction_lots_sold_team_fkey(name,team_code),auctions:gz_auctions(competitions(name))')
      .not('player_id', 'is', null).order('resolved_at', { ascending: true, nullsFirst: false })),
    allRows(() => sb.from('player_career').select('player_code,stats,other,archive,card').order('player_code')),
    allRows(() => sb.from('players').select('player_code,full_name,photo_url').order('player_code')),
    allRows(() => sb.from('kpl_squad').select('season,team,player_code,price_k').not('player_code', 'is', null).not('price_k', 'is', null).order('season')),
    allRows(() => sb.from('gz_market_owner').select('player_code,boost_pct,pin,is_owner,min_value,max_value').order('player_code')),
    sb.rpc('is_admin'),
    allRows(() => sb.from('gz_old_bids').select('season,team,player_code,price_k').not('player_code', 'is', null).not('price_k', 'is', null).order('season')),
    allRows(() => sb.from('gz_old_awards').select('player_code').not('player_code', 'is', null)),
  ]);
  const isAdmin = !!isAdminR?.data;
  const own = new Map(ownerRows.map((o) => [o.player_code, o]));
  const cm = Object.fromEntries(careers.map((c) => [c.player_code, c]));
  const pm = new Map(players.map((p) => [p.player_code, p]));
  const today = IST();

  // price anchors: old KPL bids first, then new auctions (oldest to newest)
  const anchors = new Map(); // code -> [{price, comp, team}]
  const addA = (code, a) => { if (!anchors.has(code)) anchors.set(code, []); anchors.get(code).push(a); };
  for (const x of [...oldBids, ...squad]) if (Number(x.price_k) > 0) addA(x.player_code, { price: Number(x.price_k) * 1000, comp: `KPL ${x.season}`, team: x.team });
  const honours = {};
  for (const a of oldAwards) honours[a.player_code] = (honours[a.player_code] || 0) + 1;
  const upcoming = new Set();
  for (const l of lots) {
    const p = l.players; if (!p) continue;
    if (!pm.has(p.player_code)) pm.set(p.player_code, p);
    if (l.status === 'sold' && Number(l.sold_price) > 0) addA(p.player_code, { price: Number(l.sold_price), comp: l.auctions?.competitions?.name || 'Auction', team: l.sold_team?.team_code || l.sold_team?.name || '' });
    else if (l.status !== 'sold') upcoming.add(p.player_code);
  }

  const base = [...pm.values()].map((p) => { const r = xpOf(cm[p.player_code]); const hn = honours[p.player_code] || 0; return { p, xp: r.xp > 0 || hn ? r.xp + hn * 200 : 0, hn, x: r.x, hist: anchors.get(p.player_code) || [] }; })
    .filter((e) => e.xp > 0 || e.hist.length || upcoming.has(e.p.player_code));
  const ratios = base.filter((e) => e.hist.length && e.xp > 0).map((e) => e.hist[e.hist.length - 1].price / e.xp);
  const k = ratios.length ? median(ratios) : 1;
  const sortedXp = base.map((e) => e.xp).sort((a, b) => a - b);

  const histRows = await allRows(() => sb.from('gz_market_hist').select('player_code,day,value').gte('day', addDays(today, -9)).order('day'));
  const H = new Map();
  for (const h of histRows) { if (!H.has(h.player_code)) H.set(h.player_code, []); H.get(h.player_code).push(h); }

  const r100 = (n) => Math.round(n / 100) * 100;
  const fairOf = (e) => {
    let f = Math.max(500, r100(e.xp * k));
    const ow = own.get(e.p.player_code);
    if (ow) {
      f *= 1 + (Number(ow.boost_pct) || 0) / 100;
      if (ow.min_value) f = Math.max(f, Number(ow.min_value));
      if (ow.max_value) f = Math.min(f, Number(ow.max_value));
    }
    return Math.max(500, r100(f));
  };
  const peak = Math.max(0, ...base.filter((e) => !own.get(e.p.player_code)?.pin).map(fairOf));
  const rows = base.map((e) => {
    const last = e.hist.length ? e.hist[e.hist.length - 1] : null;
    const ow = own.get(e.p.player_code);
    const fair = ow?.pin ? Math.max(fairOf(e), r100(peak * 1.1)) : fairOf(e);
    const chg = last ? ((fair - last.price) / last.price) * 100 : 0;
    const hs = (H.get(e.p.player_code) || []).filter((h) => h.day < today);
    const prev = hs.length ? hs[hs.length - 1] : null;
    const wk = hs.find((h) => h.day >= addDays(today, -7)) || null;
    const pc = (o) => (o && o.value > 0 ? ((fair - o.value) / o.value) * 100 : null);
    const dayChg = pc(prev), weekChg = pc(wk && wk !== prev ? wk : null);
    const move = weekChg ?? dayChg ?? chg;
    const moveLabel = weekChg != null ? '7 din' : dayChg != null ? '1 din' : last ? 'vs purana bid' : 'naya';
    const below = sortedXp.filter((v) => v < e.xp).length;
    let rating = e.xp > 0 ? Math.max(1, Math.min(99, Math.round((below / Math.max(1, sortedXp.length - 1)) * 98) + 1)) : 1;
    if (ow?.pin) rating = 99;
    const bat = e.x.runs, bowl = e.x.wk * 25, fld = e.x.catches * 8 + e.x.ro * 10;
    const role = bat + bowl + fld === 0 ? ['🙂 Player', 'any']
      : bat > 0 && bowl > 0 && bowl / bat > 0.4 && bowl / bat < 2.5 ? ['⚡ All-rounder', 'ar']
      : bat >= bowl && bat >= fld ? ['🏏 Batter', 'bat']
      : bowl >= fld ? ['🎯 Bowler', 'bowl'] : ['🧤 Fielder', 'fld'];
    const up = !ow?.is_owner && (upcoming.has(e.p.player_code) || (upcoming.size === 0 && !last));
    return { ...e, owner: !!ow?.is_owner, pinned: !!ow?.pin, last, fair, chg, move, moveLabel, rating, role, up, pts: [...hs.map((h) => h.value), ...(hs.length ? [] : e.hist.map((h) => h.price)), fair] };
  });


  // write today's snapshot once (first visit of the day)
  const secret = process.env.CRON_SECRET;
  if (secret && rows.length && !histRows.some((h) => h.day === today && !String(h.player_code).startsWith('KPL:'))) {
    await sb.rpc('market_snap', { p_secret: secret, p_day: today, p_rows: rows.slice(0, 3000).map((r) => ({ c: r.p.player_code, x: r.xp, v: r.fair })) });
  }
  return { rows, isAdmin };
}

// ---------- KPL STOCK: only players who played KPL; value from previous KPL bids; OVR from KPL stats ----------
export const KPL_SORTS = ['val', 'pick', 'over', 'ovr', 'own', 'gain'];

export function sortKpl(rows, sort, role = '', q = '') {
  const ql = String(q || '').trim().toLowerCase();
  const cmp = {
    val: (a, b) => b.fair - a.fair || b.rating - a.rating,
    pick: (a, b) => (b.last ? 1 : 0) - (a.last ? 1 : 0) || b.chg - a.chg,
    over: (a, b) => (b.last ? 1 : 0) - (a.last ? 1 : 0) || a.chg - b.chg,
    ovr: (a, b) => b.rating - a.rating || b.fair - a.fair,
    own: (a, b) => b.fair - a.fair,
    gain: (a, b) => b.move - a.move,
  }[sort] || ((a, b) => b.fair - a.fair);
  return rows
    .filter((r) => (!ql || r.p.full_name.toLowerCase().includes(ql) || r.p.player_code.toLowerCase().includes(ql)) && (!role || r.role[1] === role) && (sort !== 'own' || r.owner) && ((sort !== 'pick' && sort !== 'over') || r.last))
    .sort(cmp);
}

export async function loadKpl(sb) {
  const [matches, squad, oldBids, oldAwards, ownerRows, players, newLots] = await Promise.all([
    allRows(() => sb.from('kpl_matches').select('season,no,team_a,team_b,pom,pom_code,innings').order('season').order('no')),
    allRows(() => sb.from('kpl_squad').select('season,team,player_code,price_k,is_owner').not('player_code', 'is', null).order('season')),
    allRows(() => sb.from('gz_old_bids').select('season,team,player_code,price_k,is_owner').not('player_code', 'is', null).order('season')),
    allRows(() => sb.from('gz_old_awards').select('player_code').not('player_code', 'is', null)),
    allRows(() => sb.from('gz_market_owner').select('player_code,boost_pct,pin,is_owner,min_value,max_value').order('player_code')),
    allRows(() => sb.from('players').select('player_code,full_name,photo_url').order('player_code')),
    // new KPL auctions (KPL 6 onwards): players sold on the live auction
    allRows(() => sb.from('gz_auction_lots')
      .select('status,sold_price,players(player_code),sold_team:teams!gz_auction_lots_sold_team_fkey(name,team_code),auctions:gz_auctions(competitions(name))')
      .eq('status', 'sold').not('player_id', 'is', null).order('resolved_at', { ascending: true, nullsFirst: false })),
  ]);
  const today = IST();
  const pm = new Map(players.map((p) => [p.player_code, p]));
  const own = new Map(ownerRows.map((o) => [o.player_code, o]));

  // KPL-only stats (all seasons whose scorecards are on the site)
  const S = new Map();
  for (const sn of [...new Set(matches.map((m) => m.season))]) {
    for (const p of computeStats(matches.filter((m) => m.season === sn), {}).players) {
      if (!p.c) continue;
      const a = S.get(p.c) || { M: 0, runs: 0, wk: 0, catches: 0, ro: 0, potm: 0, sixes: 0, fours: 0 };
      a.M += p.matches; a.runs += p.runs; a.wk += p.wk; a.catches += p.ct; a.ro += p.ro + p.st; a.potm += p.motm; a.sixes += p.s; a.fours += p.f;
      S.set(p.c, a);
    }
  }
  const honours = {};
  for (const a of oldAwards) honours[a.player_code] = (honours[a.player_code] || 0) + 1;

  // bids and owner flags from every KPL season
  const bids = new Map(), ownerEver = new Set(), roster = new Set(S.keys());
  // KPL 6+ auction results count as bids too (price is in rupees already)
  for (const l of newLots) {
    const nm = (l.auctions && l.auctions.competitions && l.auctions.competitions.name) || '';
    const code = l.players && l.players.player_code;
    if (!code || !/kpl|premier league/i.test(nm) || !(Number(l.sold_price) > 0)) continue;
    const mm = nm.match(/(\d+)/);
    roster.add(code);
    if (!bids.has(code)) bids.set(code, []);
    bids.get(code).push({ season: mm ? Number(mm[1]) : 6, price: Number(l.sold_price), team: (l.sold_team && (l.sold_team.team_code || l.sold_team.name)) || '' });
  }
  for (const x of [...oldBids, ...squad]) {
    roster.add(x.player_code);
    if (x.is_owner) ownerEver.add(x.player_code);
    if (Number(x.price_k) > 0) { if (!bids.has(x.player_code)) bids.set(x.player_code, []); bids.get(x.player_code).push({ season: x.season, price: Number(x.price_k) * 1000, team: x.team }); }
  }

  const base = [...roster].filter((c) => pm.has(c)).map((c) => {
    const x0 = S.get(c) || { M: 0, runs: 0, wk: 0, catches: 0, ro: 0, potm: 0, sixes: 0, fours: 0 };
    const hn = honours[c] || 0;
    const kxp = x0.M * 10 + x0.runs + x0.wk * 25 + x0.sixes * 3 + x0.fours + x0.catches * 8 + x0.ro * 10 + x0.potm * 60 + hn * 200;
    const hist = (bids.get(c) || []).sort((a, b) => a.season - b.season);
    let w = 1, sw = 0, sp = 0;
    for (let i = hist.length - 1; i >= 0; i--) { sp += hist[i].price * w; sw += w; w *= 0.75; }
    return { p: pm.get(c), x: x0, hn, kxp, hist, bidAvg: sw ? sp / sw : 0 };
  });
  const ratios = base.filter((e) => e.bidAvg > 0 && e.kxp > 0).map((e) => e.bidAvg / e.kxp);
  const k = ratios.length ? median(ratios) : 1;
  const strength = (e) => (e.kxp > 0 && e.bidAvg > 0 ? 0.6 * e.kxp + 0.4 * (e.bidAvg / k) : e.kxp > 0 ? e.kxp : e.bidAvg > 0 ? e.bidAvg / k : 0);
  const sortedS = base.map(strength).sort((a, b) => a - b);

  const r100 = (n) => Math.round(n / 100) * 100;
  const fairOf = (e) => {
    const perf = e.kxp * k;
    let f = e.bidAvg > 0 ? (e.kxp > 0 ? 0.7 * e.bidAvg + 0.3 * perf : e.bidAvg) : perf;
    const ow = own.get(e.p.player_code);
    if (ow) {
      f *= 1 + (Number(ow.boost_pct) || 0) / 100;
      if (ow.min_value) f = Math.max(f, Number(ow.min_value));
      if (ow.max_value) f = Math.min(f, Number(ow.max_value));
    }
    return Math.max(500, r100(f));
  };
  const peak = Math.max(0, ...base.filter((e) => !own.get(e.p.player_code)?.pin).map(fairOf));

  const histRows = await allRows(() => sb.from('gz_market_hist').select('player_code,day,value').gte('day', addDays(today, -9)).like('player_code', 'KPL:%').order('day'));
  const H = new Map();
  for (const h of histRows) { if (!H.has(h.player_code)) H.set(h.player_code, []); H.get(h.player_code).push(h); }

  const rows = base.map((e) => {
    const c = e.p.player_code, ow = own.get(c);
    const last = e.hist.length ? e.hist[e.hist.length - 1] : null;
    const fair = ow?.pin ? Math.max(fairOf(e), r100(peak * 1.1)) : fairOf(e);
    const chg = last ? ((fair - last.price) / last.price) * 100 : 0;
    const hs = (H.get('KPL:' + c) || []).filter((h) => h.day < today);
    const prev = hs.length ? hs[hs.length - 1] : null;
    const wk = hs.find((h) => h.day >= addDays(today, -7)) || null;
    const pc = (o) => (o && o.value > 0 ? ((fair - o.value) / o.value) * 100 : null);
    const dayChg = pc(prev), weekChg = pc(wk && wk !== prev ? wk : null);
    const move = weekChg ?? dayChg ?? chg;
    const moveLabel = weekChg != null ? '7 din' : dayChg != null ? '1 din' : last ? 'vs pichla bid' : 'naya';
    const below = sortedS.filter((v) => v < strength(e)).length;
    let rating = strength(e) > 0 ? Math.max(1, Math.min(99, Math.round((below / Math.max(1, sortedS.length - 1)) * 98) + 1)) : 1;
    if (ow?.pin) rating = 99;
    const bat = e.x.runs, bowl = e.x.wk * 25, fld = e.x.catches * 8 + e.x.ro * 10;
    const role = bat + bowl + fld === 0 ? ['🙂 Player', 'any']
      : bat > 0 && bowl > 0 && bowl / bat > 0.4 && bowl / bat < 2.5 ? ['⚡ All-rounder', 'ar']
      : bat >= bowl && bat >= fld ? ['🏏 Batter', 'bat']
      : bowl >= fld ? ['🎯 Bowler', 'bowl'] : ['🧤 Fielder', 'fld'];
    const owner = !!(ow?.is_owner || ownerEver.has(c));
    const chips = e.hist.map((h) => `KPL ${h.season}: ₹${Math.round(h.price / 1000)}k`);
    return {
      p: e.p, x: e.x, hn: e.hn, xp: e.kxp, owner, pinned: !!ow?.pin, role, rating, fair, chg, move, moveLabel, chips,
      last: last ? { price: last.price, team: last.team, comp: `KPL ${last.season}` } : null,
      pts: [...hs.map((h) => h.value), ...(hs.length ? [] : e.hist.map((h) => h.price)), fair],
    };
  });

  const secret = process.env.CRON_SECRET;
  if (secret && rows.length && !histRows.some((h) => h.day === today)) {
    await sb.rpc('market_snap', { p_secret: secret, p_day: today, p_rows: rows.slice(0, 3000).map((r) => ({ c: 'KPL:' + r.p.player_code, x: Math.round(r.xp), v: r.fair })) });
  }
  return { rows };
}
