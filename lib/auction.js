// Auction rules. Pure functions: no database access, safe to import anywhere.

export const rupee = (n) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '-' : '₹' + Number(n).toLocaleString('en-IN'));

export const SKILLS = {
  cricket: ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'],
  volleyball: ['Setter', 'Outside hitter', 'Middle blocker', 'Opposite', 'Libero', 'All-rounder'],
  football: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'],
  kabaddi: ['Raider', 'Defender', 'All-rounder'],
  badminton: ['Singles', 'Doubles'],
};
export const skillsFor = (sportName) => SKILLS[String(sportName || '').toLowerCase()] || ['Player', 'All-rounder'];

// Read everything the auction needs in 4 queries. Works with any Supabase client (server or browser).
export async function fetchAuction(sb, auctionId) {
  const [a, t, l, b] = await Promise.all([
    sb.from('gz_auctions').select('*').eq('id', auctionId).maybeSingle(),
    sb.from('gz_auction_teams').select('id,team_id,owner_name,purse,turn_pos,teams(name,team_code,logo_url)').eq('auction_id', auctionId).order('turn_pos'),
    sb.from('gz_auction_lots').select('*,players(player_code,full_name,photo_url)').eq('auction_id', auctionId).order('created_at'),
    sb.from('gz_auction_bids').select('id,lot_id,team_id,amount,created_at').eq('auction_id', auctionId).order('created_at', { ascending: false }).limit(80),
  ]);
  if (!a.data) return null;
  return { auction: a.data, teams: t.data || [], lots: l.data || [], bids: b.data || [] };
}

// Per team: how much is left, how many players bought, how much spent.
export function teamStats(teams, lots) {
  const m = {};
  for (const t of teams) m[String(t.team_id)] = { purse: Number(t.purse) || 0, spent: 0, count: 0, left: Number(t.purse) || 0 };
  for (const l of lots) {
    if (l.status !== 'sold' || l.sold_team_id == null) continue;
    const s = m[String(l.sold_team_id)];
    if (!s) continue;
    s.spent += Number(l.sold_price) || 0;
    s.count += 1;
    s.left = s.purse - s.spent;
  }
  return m;
}

// Lowest legal bid on this player right now.
export const minBidFor = (lot) => (lot.current_bid == null ? Number(lot.base_price) : Number(lot.current_bid) + 1);

// Highest a team may bid: its purse, minus the reserve it must keep for its other empty slots, capped by the max bid.
export function maxAllowedBid(auction, st) {
  if (!st) return 0;
  const slotsAfter = Math.max(0, Number(auction.max_squad) - st.count - 1);
  let m = st.left - slotsAfter * (Number(auction.reserve_per_slot) || 0);
  if (auction.max_bid != null) m = Math.min(m, Number(auction.max_bid));
  return m;
}

// Can this team still bid on this player?
export const canAct = (auction, st, lot) => !!st && st.count < Number(auction.max_squad) && maxAllowedBid(auction, st) >= minBidFor(lot);

// Circular turn order. Returns the team id that bids next, or null when nobody can (time to hammer).
// startIndex = position in the circle to begin looking from.
export function pickNextTurn({ auction, teams, lots, lot, startIndex = 0 }) {
  const order = [...teams].sort((x, y) => x.turn_pos - y.turn_pos).map((t) => String(t.team_id));
  if (!order.length) return null;
  const stats = teamStats(teams, lots);
  const passed = new Set((lot.passed || []).map(String));
  const leader = lot.leader_team_id == null ? null : String(lot.leader_team_id);
  for (let i = 0; i < order.length; i += 1) {
    const id = order[(startIndex + i) % order.length];
    if (!passed.has(id) && id !== leader && canAct(auction, stats[id], lot)) return id;
  }
  return null;
}

export const orderOf = (teams) => [...teams].sort((x, y) => x.turn_pos - y.turn_pos).map((t) => String(t.team_id));

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
