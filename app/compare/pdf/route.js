import { supabaseServer } from '@/lib/supabase/server';
import { buildComparePdf } from '@/lib/comparePdf';
import { parseJpeg } from '@/lib/pdfKit';
import { computeRatings } from '@/lib/playerRating';

export const dynamic = 'force-dynamic';

// Downloads the Player Compare report as a PDF: /compare/pdf?a=CODE&b=CODE
async function jpegOf(url) {
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    return parseJpeg(Buffer.from(await res.arrayBuffer()));
  } catch {
    return null;
  }
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const codeA = (sp.get('a') || '').toUpperCase();
  const codeB = (sp.get('b') || '').toUpperCase();
  const sb = supabaseServer();
  const { data: players } = await sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active');
  const pa = (players || []).find((p) => p.player_code === codeA);
  const pb = (players || []).find((p) => p.player_code === codeB);
  if (!pa || !pb) return new Response('Choose two players to compare.', { status: 400 });

  const { data: careers } = await sb.from('player_career').select('player_code,stats,other,archive');
  const ca = (careers || []).find((c) => c.player_code === pa.player_code) || {};
  const cb = (careers || []).find((c) => c.player_code === pb.player_code) || {};
  const ratings = computeRatings(careers);

  const [lo, hi] = pa.player_code < pb.player_code ? [pa.player_code, pb.player_code] : [pb.player_code, pa.player_code];
  const flip = pa.player_code > pb.player_code;
  const { data: h } = await sb.from('head_to_head').select('*').eq('a', lo).eq('b', hi);
  const h2h = (h || [])
    .filter((r) => r.together + r.against > 0)
    .map((r) => ({
      sport: r.sport, together: r.together, together_wins: r.together_wins, against: r.against,
      aw: flip ? r.b_wins : r.a_wins, bw: flip ? r.a_wins : r.b_wins,
    }));

  const [ja, jb] = await Promise.all([jpegOf(pa.photo_url), jpegOf(pb.photo_url)]);
  const pdf = buildComparePdf({
    a: { name: pa.full_name, jpeg: ja },
    b: { name: pb.full_name, jpeg: jb },
    ca, cb,
    ra: ratings.get(pa.player_code),
    rb: ratings.get(pb.player_code),
    h2h,
    date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  });
  const slug = (t) => t.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="GZM-compare-${slug(pa.full_name)}-vs-${slug(pb.full_name)}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
