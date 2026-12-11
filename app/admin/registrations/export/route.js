import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const esc = (v) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };

export async function GET(req) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) return new Response('Not allowed', { status: 403 });
  const comp = new URL(req.url).searchParams.get('comp') || '';
  const { data } = await sb.from('registrations').select('*').eq('competition_id', comp).order('id');
  const head = ['No', 'Name', 'Nickname', 'DOB', 'Age', 'Phone', 'Emergency', 'Place', 'Role', 'Batting', 'Bowling', 'Keeper', 'Experience', 'KPL played', 'Available', 'GZM ID', 'Type', 'Status', 'Category', 'Base price', 'About', 'Extra', 'Time'];
  const rows = (data || []).map((r) => [r.id, r.name, r.nickname, r.dob, r.age, r.phone, r.emergency, r.place, r.skill, r.bat_style, r.bowl_style, r.keeper, r.experience, r.kpl_played, r.availability, r.player_code, r.is_outside ? 'OUTSIDE' : 'GZM', r.status, r.category, r.base_price, r.about, r.extra, new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })]);
  const csv = '﻿' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="registrations.csv"' } });
}
