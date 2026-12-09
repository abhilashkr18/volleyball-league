import { supabaseServer } from '@/lib/supabase/server';
import TrophyRoom from '@/components/TrophyRoom';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Trophy Room · Ground Zero Muri' };

export default async function TrophiesPage() {
  const sb = supabaseServer();
  const [{ data: kpl }, { data: man }, { data: isAdmin }] = await Promise.all([
    sb.from('kpl_seasons').select('season,champion,runner_up,start_date,end_date').order('season', { ascending: false }),
    sb.from('trophies').select('*').order('sort_order').order('id', { ascending: false }),
    sb.rpc('is_admin'),
  ]);
  const items = [
    ...(kpl || []).filter((k) => k.champion).map((k) => ({
      id: `kpl-${k.season}`, title: `KPL Season ${k.season}`, winner: k.champion, runner_up: k.runner_up,
      year: (k.end_date || k.start_date || '').slice(0, 4), desc: `Kasigoda Premier League, Season ${k.season} champions.`, img: '', href: '/kpl',
      sort: 1000 - k.season,
    })),
    ...(man || []).map((t) => ({
      id: `t-${t.id}`, title: t.title, winner: t.winner, runner_up: t.runner_up, year: t.year || '', desc: t.description, img: t.image_url || '', href: '',
      sort: -(t.sort_order || 0),
    })),
  ].sort((a, b) => (b.year || '').localeCompare(a.year || '') || b.sort - a.sort);
  return <TrophyRoom items={items} isAdmin={!!isAdmin} />;
}
