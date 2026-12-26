import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const istDay = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const okCode = (c) => /^[A-Za-z0-9-]{3,24}$/.test(String(c || ''));

async function stateOf(sb, code) {
  const [{ data: row }, { data: log }] = await Promise.all([
    sb.from('gz_spin').select('streak,best,last_day,spins,prize_id').eq('code', code).maybeSingle(),
    sb.from('gz_spin_log').select('prize_id,day').eq('code', code).order('id', { ascending: false }).limit(400),
  ]);
  const today = istDay();
  const yest = new Date(new Date(today + 'T00:00:00Z').getTime() - 864e5).toISOString().slice(0, 10);
  const last = row?.last_day || null;
  const live = last && last >= yest ? row.streak : 0;
  const got = [...new Set((log || []).map((l) => l.prize_id).filter(Boolean))];
  const days = (log || []).slice(0, 14).map((l) => l.day);
  return { streak: live, best: row?.best || 0, spins: row?.spins || 0, spunToday: last === today, lastPrize: row?.prize_id || null, got, days };
}

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'bad' }, { status: 400 }); }
  const sb = supabaseServer();
  const a = String(b.a || '');

  if (a === 'find') {
    const two = String(b.two || '');
    if (!/^\d{2}$/.test(two)) return NextResponse.json({ error: 'Last 2 digit daalo' }, { status: 400 });
    const { data } = await sb.from('players').select('player_code,full_name,photo_url').like('player_code', '%' + two).order('player_code').limit(60);
    const list = (data || []).filter((p) => String(p.player_code).slice(-2) === two).map((p) => ({ code: p.player_code, name: p.full_name, photo: p.photo_url || null }));
    return NextResponse.json({ list });
  }

  if (!okCode(b.code)) return NextResponse.json({ error: 'bad code' }, { status: 400 });

  if (a === 'state') return NextResponse.json(await stateOf(sb, b.code));

  if (a === 'spin') {
    const { data, error } = await sb.rpc('gz_spin_now', { p_code: b.code });
    if (error || !data || !data.length) return NextResponse.json({ error: 'Spin nahi ho paya, thodi der baad try karo' }, { status: 400 });
    const r = data[0];
    const st = await stateOf(sb, b.code);
    return NextResponse.json({ didSpin: !!r.did_spin, prizeId: r.prize_id, ...st });
  }
  return NextResponse.json({ error: 'bad' }, { status: 400 });
}
