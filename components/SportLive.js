'use client';
import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { engineFor } from '@/lib/sportEngine';
import SportBoard from './SportBoard';

// Public live scoreboard. Re-reads the event log every few seconds while the match is on.
export default function SportLive({ sport, matchId, status, initialEvents, teamA, teamB, names, children }) {
  const [sb] = useState(() => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
  const [events, setEvents] = useState(initialEvents);
  const [st, setSt] = useState(status);
  useEffect(() => { setEvents(initialEvents); }, [initialEvents]);
  useEffect(() => {
    if (st === 'completed') return undefined;
    let stop = false;
    const tick = async () => {
      const { data } = await sb.from('sport_events').select('*').eq('match_id', matchId).order('seq');
      if (stop || !data) return;
      setEvents(data);
      const eng = engineFor(sport);
      const decided = eng && eng(data).done;
      const hasPoints = data.some((e) => e.kind !== 'cfg');
      setSt(decided ? 'completed' : hasPoints ? 'live' : 'scheduled');
    };
    const id = setInterval(tick, 4000);
    return () => { stop = true; clearInterval(id); };
  }, [sb, matchId, sport, st]);
  return (
    <>
      <SportBoard sport={sport} events={events} teamA={teamA} teamB={teamB} status={st} names={names} />
      {children}
    </>
  );
}
