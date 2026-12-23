import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { loadWeather, wx } from '@/lib/weather';
import MatchPosterCards from '@/components/MatchPosterCards';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Match Day posters | Admin' };

const SEL = 'id,status,round_label,scheduled_at,cr_overs,competitions(name,sports(name)),team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)';
const ICON = (s) => ({ cricket: '🏏', volleyball: '🏐', football: '⚽', badminton: '🏸', kabaddi: '🤼' }[String(s || '').toLowerCase()] || '🏆');
const IST_H = 5.5 * 3600e3;

// weather around the match time from the 3-day hourly forecast
function wxAt(raw, atMs) {
  try {
    const h = raw && raw.hourly;
    if (!h || !Array.isArray(h.time)) return null;
    const want = Math.floor((atMs + IST_H) / 3600e3) * 3600e3 - IST_H;
    const i = h.time.findIndex((t) => Date.parse(`${t}:00+05:30`) === want);
    if (i < 0) return null;
    const hr = Number(new Date(want).toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })) % 24;
    return { icon: wx(h.weather_code[i], hr).icon, temp: Math.round(Number(h.temperature_2m[i])), rain: Math.round(Number(h.precipitation_probability ? h.precipitation_probability[i] : 0) || 0) };
  } catch {
    return null;
  }
}

export default async function MatchPosters() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const now = Date.now();
  const [upR, doneR, raw] = await Promise.all([
    sb.from('matches').select(SEL).in('status', ['scheduled', 'live']).gte('scheduled_at', new Date(now - 6 * 3600e3).toISOString()).order('scheduled_at', { ascending: true }).limit(30),
    sb.from('matches').select(SEL).eq('status', 'completed').order('scheduled_at', { ascending: false }).limit(6),
    loadWeather(),
  ]);
  const shape = (m, upcoming) => {
    const at = m.scheduled_at ? Date.parse(m.scheduled_at) : null;
    if (!at) return null;
    return {
      id: m.id, a: (m.team_a && m.team_a.name) || 'Team A', b: (m.team_b && m.team_b.name) || 'Team B',
      comp: (m.competitions && m.competitions.name) || '', round: m.round_label || '',
      icon: m.cr_overs ? '🏏' : ICON(m.competitions && m.competitions.sports && m.competitions.sports.name),
      at: m.scheduled_at, venue: 'Ground Zero Muri', wx: upcoming ? wxAt(raw, at) : null, upcoming,
      when: new Date(at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }),
    };
  };
  const up = (upR.data || []).map((m) => shape(m, true)).filter(Boolean);
  const past = (doneR.data || []).map((m) => shape(m, false)).filter(Boolean);
  return (
    <main className="wrap">
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Match Day posters</h1>
      <p className="muted">Har match ka tagda poster, QR code ke saath (scan karte hi match page khulta hai). "Instagram par share" dabao (phone me share menu khulega) ya PNG download karo. Rang aur Story/Post size badal sakte ho.</p>
      {up.length === 0 && past.length === 0 && <p className="muted">Abhi koi match scheduled nahi hai. Pehle match schedule karo, phir poster yahan aa jayega.</p>}
      {up.length > 0 && <><h2>Aane wale matches ({up.length})</h2><MatchPosterCards events={up} /></>}
      {past.length > 0 && <><h2 style={{ marginTop: '2rem' }}>Haal ke results ({past.length})</h2><MatchPosterCards events={past} /></>}
    </main>
  );
}
