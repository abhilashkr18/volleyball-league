import { supabaseServer } from '@/lib/supabase/server';
import { loadMarket, loadKpl, sortRows, sortKpl, IST } from '@/lib/market';
import { buildMarketPdf } from '@/lib/marketPdf';

export const dynamic = 'force-dynamic';

const SUB = { bat: 'Batters', bowl: 'Bowlers', ar: 'All-rounders', fld: 'Fielders' };
const SORT_NAME = { value: 'sorted by value', gain: 'top gainers first', loss: 'top losers first', rating: 'sorted by rating', price: 'sorted by price' };

export async function GET(req) {
  const u = new URL(req.url);
  const role = ['bat', 'bowl', 'ar', 'fld'].includes(u.searchParams.get('r')) ? u.searchParams.get('r') : '';
  const sort = ['value', 'gain', 'loss', 'rating', 'price'].includes(u.searchParams.get('s')) ? u.searchParams.get('s') : 'value';
  const sb = supabaseServer();
  const kpl = u.searchParams.get('m') === 'kpl';
  const { rows } = kpl ? await loadKpl(sb) : await loadMarket(sb);
  const list = (kpl ? sortKpl(rows, 'val', role) : sortRows(rows, sort, role)).slice(0, 800);
  const buf = buildMarketPdf({
    rows: list,
    title: kpl ? 'KPL STOCK EXCHANGE' : 'PLAYER STOCK MARKET',
    subtitle: kpl ? `KPL players only, ${role ? SUB[role] + ', ' : ''}sorted by value  |  ${list.length} players` : `${role ? SUB[role] : 'All players'}, ${SORT_NAME[sort]}  |  ${list.length} players`,
    date: IST(),
  });
  return new Response(buf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="GZ-${kpl ? 'KPL-Stock' : 'Player-Market'}${role ? '-' + role : ''}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
