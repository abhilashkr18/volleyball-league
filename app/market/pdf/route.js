import { supabaseServer } from '@/lib/supabase/server';
import { loadMarket, sortRows, IST } from '@/lib/market';
import { buildMarketPdf } from '@/lib/marketPdf';

export const dynamic = 'force-dynamic';

const SUB = { bat: 'Batters', bowl: 'Bowlers', ar: 'All-rounders', fld: 'Fielders' };
const SORT_NAME = { value: 'sorted by value', gain: 'top gainers first', loss: 'top losers first', rating: 'sorted by rating', price: 'sorted by price' };

export async function GET(req) {
  const u = new URL(req.url);
  const role = ['bat', 'bowl', 'ar', 'fld'].includes(u.searchParams.get('r')) ? u.searchParams.get('r') : '';
  const sort = ['value', 'gain', 'loss', 'rating', 'price'].includes(u.searchParams.get('s')) ? u.searchParams.get('s') : 'value';
  const sb = supabaseServer();
  const { rows } = await loadMarket(sb);
  const list = sortRows(rows, sort, role).slice(0, 800);
  const buf = buildMarketPdf({
    rows: list,
    title: 'PLAYER STOCK MARKET',
    subtitle: `${role ? SUB[role] : 'All players'}, ${SORT_NAME[sort]}  |  ${list.length} players`,
    date: IST(),
  });
  return new Response(buf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="GZ-Player-Market${role ? '-' + role : ''}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
