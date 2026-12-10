import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getArenaPlayers } from '@/lib/arena';
import { Roast, Guess, TimeMachine } from '@/components/ArenaGames';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'GZ Arena | Ground Zero Muri' };

export default async function ArenaGame({ params }) {
  const g = params.game;
  if (!['roast', 'guess', 'time-machine'].includes(g)) notFound();
  const sb = supabaseServer();
  let body;
  if (g === 'time-machine') {
    const [{ data: ks }, { data: tr }, { data: ms }, { count }] = await Promise.all([
      sb.from('kpl_seasons').select('season,champion,runner_up,start_date').order('season'),
      sb.from('trophies').select('title,winner,year').order('id'),
      sb.from('club_milestones').select('year,title,body,sort_order').order('year').order('sort_order'),
      sb.from('players').select('player_code', { count: 'exact', head: true }),
    ]);
    const items = [];
    (ms || []).forEach((m) => items.push({ y: m.year, t: m.title, b: m.body || '', k: 'MILESTONE' }));
    (ks || []).forEach((s) => {
      const y = s.start_date ? new Date(s.start_date).getFullYear() : null;
      if (y) items.push({ y, t: `KPL Season ${s.season}`, b: s.champion ? `Champions: ${s.champion}${s.runner_up ? ` · Runner-up: ${s.runner_up}` : ''}` : 'Season khela gaya', k: 'KPL' });
    });
    (tr || []).forEach((t) => {
      const y = parseInt(t.year, 10);
      if (y) items.push({ y, t: t.title, b: t.winner ? `Winner: ${t.winner}` : '', k: 'TROPHY' });
    });
    items.sort((a, b) => a.y - b.y);
    body = <TimeMachine items={items} players={count || 0} />;
  } else {
    const players = await getArenaPlayers(sb);
    body = g === 'roast' ? <Roast players={players} /> : <Guess players={players} />;
  }
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/arena">← GZ Arena</Link></p>
      {body}
    </main>
  );
}
