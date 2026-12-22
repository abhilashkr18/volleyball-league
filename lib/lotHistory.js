import { loadMarket } from '@/lib/market';
import { getPlayerKpl } from '@/lib/kplPlayer';

let cache = { at: 0, rows: [] };
async function marketRows(sb) {
  if (Date.now() - cache.at > 5 * 60e3) {
    const { rows } = await loadMarket(sb);
    cache = { at: Date.now(), rows: [...rows].sort((a, b) => b.rating - a.rating || b.fair - a.fair) };
  }
  return cache.rows;
}

// Purani boli, KPL record, rank aur market bhav. Guest player ke liye null.
export async function lotHistory(sb, lotId) {
  const { data: lot } = await sb.from('gz_auction_lots').select('auction_id,player_id,players(player_code)').eq('id', lotId).maybeSingle();
  const code = lot?.players?.player_code;
  if (!code) return null;
  const [old, squad, sold, kpl, rows] = await Promise.all([
    sb.from('gz_old_bids').select('season,team,price_k').eq('player_code', code),
    sb.from('kpl_squad').select('season,team,price_k').eq('player_code', code),
    sb.from('gz_auction_lots').select('sold_price,resolved_at,auctions:gz_auctions(competitions(name))').eq('player_id', lot.player_id).eq('status', 'sold').neq('auction_id', lot.auction_id).order('resolved_at'),
    getPlayerKpl(sb, code).catch(() => null),
    marketRows(sb).catch(() => []),
  ]);
  const seasons = new Map();
  for (const x of [...(old.data || []), ...(squad.data || [])]) {
    if (Number(x.price_k) > 0) seasons.set(Number(x.season), { comp: `KPL ${x.season}`, team: x.team, price: Number(x.price_k) * 1000 });
  }
  const prices = [...seasons.keys()].sort((a, b) => a - b).map((k) => seasons.get(k));
  for (const l of sold.data || []) prices.push({ comp: l.auctions?.competitions?.name || 'Auction', price: Number(l.sold_price) });
  const total = (f) => (kpl || []).reduce((n, k) => n + (Number(f(k.me)) || 0), 0);
  const i = rows.findIndex((r) => r.p.player_code === code);
  return {
    prices: prices.slice(-3),
    stats: kpl ? { matches: total((m) => m.matches), runs: total((m) => m.runs), wickets: total((m) => m.wk), motm: total((m) => m.motm) } : null,
    rank: i >= 0 ? i + 1 : null,
    rating: i >= 0 ? rows[i].rating : null,
    value: i >= 0 ? rows[i].fair : null,
  };
}
