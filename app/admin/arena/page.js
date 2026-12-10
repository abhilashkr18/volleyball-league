import Link from 'next/link';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { getArenaPlayers } from '@/lib/arena';
import PackGame from '@/components/PackGame';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'GZ Card Packs | Ground Zero Muri' };

const CSS = `
.pgx{--p:#c77dff}
.pg-hero{text-align:center;padding:1.6rem 0 .4rem}
.pg-hero small{letter-spacing:.5em;color:#c77dff;font-weight:800;font-size:.72rem}
.pg-hero h1{font-size:clamp(2.6rem,11vw,4.6rem);line-height:.95;margin:.3rem 0;font-style:italic;color:#fff;background:none;-webkit-text-fill-color:#fff;text-shadow:1px 1px 0 #f1e3ff,2px 2px 0 #d3a6ff,3px 3px 0 #a25ef0,4px 4px 0 #6b2bd9,5px 5px 0 #3a1585,6px 12px 20px rgba(0,0,0,.7)}
`;

export default async function PacksPage() {
  const sb = supabaseServer();
  const id = cookies().get('gz_arena')?.value || '';
  const [all, { data: rar }, { data: isAdmin }, st, gi, mc] = await Promise.all([
    getArenaPlayers(sb),
    sb.from('arena_rarity').select('player_code,rar'),
    sb.rpc('is_admin'),
    id ? sb.rpc('arena_state', { p_voter: id }) : Promise.resolve({ data: null }),
    sb.rpc('arena_gift_info'),
    id ? sb.rpc('arena_my_claims', { p_voter: id }) : Promise.resolve({ data: [] }),
  ]);
  const rm = {}; (rar || []).forEach((r) => { rm[r.player_code] = r.rar; });
  const players = all.filter((p) => rm[p.code]).map((p) => ({ ...p, rar: rm[p.code] }));
  const init = { canOpen: st.data ? !!st.data.can_open : true, bonus: st.data?.bonus || 0, cards: st.data?.cards || {} };
  return (
    <main className="wrap pgx">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p><Link href="/arena">← GZ Arena</Link></p>
      <header className="pg-hero"><small>GROUND ZERO MURI</small><h1>Card Packs</h1></header>
      {players.length < 3
        ? <p className="muted" style={{ textAlign: 'center' }}>Cards abhi ready nahi hain. {isAdmin ? <Link href="/admin/arena">Admin: cards refresh karo →</Link> : 'Thodi der baad aao.'}</p>
        : <PackGame players={players} init={init} gifts={gi.data || []} claims={mc.data || []} />}
    </main>
  );
}
