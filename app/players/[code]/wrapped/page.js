import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getPlayerKpl } from '@/lib/kplPlayer';
import Wrapped from '@/components/Wrapped';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'GZ Wrapped · Ground Zero Muri' };

const N = (v) => Number(v || 0);
const f = (v) => N(v).toLocaleString('en-IN');

export default async function WrappedPage({ params }) {
  const sb = supabaseServer();
  const code = params.code.toUpperCase();
  const { data: pl } = await sb.from('players').select('player_code,full_name,photo_url,player_sports(sports(name))').eq('player_code', code).maybeSingle();
  if (!pl) notFound();
  const { data: c } = await sb.from('player_career').select('stats,card,other,archive').eq('player_code', code).maybeSingle();
  const kpl = await getPlayerKpl(sb, code).catch(() => null);

  const st = c?.stats || {};
  const years = Object.entries(c?.archive?.years || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const vb = c?.other?.Volleyball;
  const hasCricket = N(st.Matches) > 0 || c?.archive;
  const sports = [...new Set([...(hasCricket ? ['Cricket'] : []), ...(pl.player_sports || []).map((s) => s.sports?.name), ...(kpl ? ['KPL'] : [])])].filter(Boolean);

  const slides = [];
  if (years.length) {
    const first = years[0][0], lastY = years[years.length - 1][0];
    slides.push({ kind: 'big', kicker: 'DAY ONE', emoji: '📅', value: first, unit: 'First year on record', line: `${first} se ${lastY} tak, ${years.length} saal Ground Zero ke naam.` });
  }
  if (N(st.Matches) > 0) slides.push({ kind: 'big', kicker: 'THE GRIND', emoji: '🔥', value: N(st.Matches), unit: 'Matches played', line: 'Itne matches. Mehnat ka koi shortcut nahi.' });
  if (N(st.Runs) > 0) slides.push({ kind: 'trio', kicker: 'WITH THE BAT', emoji: '🏏', items: [['Runs', N(st.Runs)], ['Sixes', N(st.Sixes)], ['Highest', N(st['Highest score'])]], line: 'Chhakke gine, dar nahi.' });
  if (N(st.Wickets) > 0) slides.push({ kind: 'trio', kicker: 'WITH THE BALL', emoji: '🎯', items: [['Wickets', N(st.Wickets)], ['Catches', N(st.Catches)]], line: 'Wicket bhi, catches bhi. Full package.' });
  const best = years.map(([y, v]) => [y, N(v[1]), N(v[0]), N(v[2])]).sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] > 0) slides.push({ kind: 'trio', kicker: 'BEST YEAR', emoji: '⭐', items: [['Year', best[0]], ['Runs', best[1]], ['Matches', best[2]]], line: `${best[0]} tera sabse dhamakedaar saal raha.` });
  if (kpl) {
    const titles = kpl.filter((k) => k.champion).length;
    slides.push({
      kind: 'trio', kicker: 'KASIGODA PREMIER LEAGUE', emoji: '🏆',
      items: [['Seasons', kpl.length], ['Runs', kpl.reduce((a, k) => a + N(k.me.runs), 0)], ['Wickets', kpl.reduce((a, k) => a + N(k.me.wk), 0)]],
      line: titles ? `${titles} baar KPL champion. Legend. 👑` : 'KPL ke maidan par tera naam likha hai.',
    });
  }
  if (vb && N(vb.Matches) > 0) slides.push({ kind: 'trio', kicker: 'ON THE VOLLEYBALL COURT', emoji: '🏐', items: [['Matches', N(vb.Matches)], ['Wins', N(vb.Wins)], ['Man of Match', N(vb['Player of Match'])]], line: vb['Win rate'] ? `${vb['Win rate']} win rate. Court ka raja.` : 'Net ke upar tera raaj.' });
  if (sports.length) slides.push({ kind: 'big', kicker: 'ALL ROUNDER', emoji: '💪', value: sports.length, unit: sports.length > 1 ? 'Sports' : 'Sport', line: sports.join(' • ') });

  const summary = [['Matches', f(st.Matches)], ['Runs', f(st.Runs)], ['Wickets', f(st.Wickets)]];
  const p = { code, name: pl.full_name, photo: c?.card?.photo || pl.photo_url || '', sports: sports.length ? sports : ['Ground Zero'], summary };
  return <Wrapped p={p} slides={slides} />;
}
