'use server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { SPORTS, LEVELS, parseDate } from '@/lib/eventsCal';

// A visitor sends an event. It is saved as "pending" and only shows after the admin approves it.
export async function suggestEvent(formData) {
  const back = (q) => redirect(`/today/suggest?${q}`);
  const err = (m) => back(`err=${encodeURIComponent(m)}`);
  if (String(formData.get('website') || '')) back('sent=1'); // hidden field: only bots fill it
  const jar = cookies();
  const last = Number(jar.get('ev_sent')?.value || 0);
  if (Date.now() - last < 60000) err('Thodi der ruko, abhi ek event bheja hai. Ek minute baad dobara bhejo.');
  const title = String(formData.get('title') || '').trim().replace(/\s+/g, ' ');
  const start = parseDate(formData.get('start_date'));
  const endRaw = String(formData.get('end_date') || '').trim();
  const end = endRaw ? parseDate(endRaw) : null;
  const sport = String(formData.get('sport') || '');
  const level = String(formData.get('level') || '');
  if (title.length < 3 || title.length > 140) err('Event ka naam 3 se 140 akshar ka likho.');
  if (!start) err('Tareekh sahi se chuno.');
  if (endRaw && (!end || end < start)) err('Aakhri tareekh shuru ki tareekh se pehle nahi ho sakti.');
  if (!SPORTS.some((s) => s[0] === sport)) err('Khel chuno.');
  if (!LEVELS.some((l) => l[0] === level)) err('Level chuno (International se Panchayat tak).');
  const cut = (k, n) => { const v = String(formData.get(k) || '').trim(); return v ? v.slice(0, n) : null; };
  const link = cut('link', 300);
  if (link && !/^https?:\/\//i.test(link)) err('Link http:// ya https:// se shuru hona chahiye.');
  const { error } = await supabaseServer().from('events_calendar').insert({
    title, sport, level, start_date: start, end_date: end, venue: cut('venue', 120), district: cut('district', 60), link, note: cut('note', 400), contact: cut('contact', 80),
    status: 'pending', source: 'public',
  });
  if (error) err('Abhi bhej nahi paaye. Thodi der baad dobara koshish karo.');
  jar.set('ev_sent', String(Date.now()), { maxAge: 3600, path: '/' });
  back('sent=1');
}
