import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { T_ERR, TCSS } from '@/lib/tournament';
import { addImpactPlayer } from '../../../../tournament-actions';

export const dynamic = 'force-dynamic';
const S = (x) => (x == null ? '' : String(x));

export default async function Impact({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches')
    .select('id,status,competition_id,cr_xi_a,cr_xi_b,team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)')
    .eq('id', params.mid).maybeSingle();
  if (!m || !m.team_a || !m.team_b || S(m.competition_id) !== S(params.id)) notFound();
  const cid = m.competition_id;
  const { data: regs } = await sb.from('competition_players').select('team_id,players(id,full_name,is_guest)').eq('competition_id', cid).in('team_id', [m.team_a.id, m.team_b.id]).order('created_at');
  const box = (team, xi) => {
    const inXI = new Set((xi || []).map(String));
    const list = (regs || []).filter((r) => S(r.team_id) === S(team.id) && r.players);
    const guests = list.filter((r) => r.players.is_guest && inXI.has(S(r.players.id)) && /\(Impact\)$/i.test(r.players.full_name));
    const bench = list.filter((r) => !inXI.has(S(r.players.id)) && !r.players.is_guest);
    return (
      <form action={addImpactPlayer} className="ax-card" key={team.id}>
        <h3>{team.name}</h3>
        <input type="hidden" name="competition_id" value={cid} />
        <input type="hidden" name="match_id" value={m.id} />
        <input type="hidden" name="team_id" value={team.id} />
        {guests.length > 0 && <p className="muted">Abhi impact me: {guests.map((g) => g.players.full_name).join(', ')}</p>}
        <label htmlFor={`pick_${team.id}`}>Bench se player chuno</label>
        <select id={`pick_${team.id}`} name="pick" defaultValue=""><option value="">— chuno —</option>{bench.map((r) => <option key={r.players.id} value={r.players.id}>{r.players.full_name}</option>)}</select>
        <label htmlFor={`name_${team.id}`}>ya naam likho</label>
        <input id={`name_${team.id}`} name="name" placeholder="Player ka naam" />
        <p><button type="submit">⚡ ADD IMPACT PLAYER</button></p>
      </form>
    );
  };
  return (
    <main className="ax" style={{ '--a': '#FFD60A', '--b': '#FF2D95', '--bd': '#5a0a35' }}>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS }} /><div className="ax-bg" />
      <div className="ax-top"><Link href={`/admin/tournament/${cid}`}>← Tournament</Link><Link href={`/admin/matches/${m.id}/cricket-score`}>Scoring</Link></div>
      <p className="ax-kick">{m.team_a.name} vs {m.team_b.name}</p>
      <h1 className="ax-h1">Impact Player</h1>
      {searchParams.error && <div className="err">{T_ERR[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">Impact player add ho gaya. Ab scoring me batsman/bowler list me dikhega.</div>}
      <p className="ax-sub">Impact player “Guest” ban kar khelta hai, isliye iske runs/wickets asli player ki profile me nahi jaate. Tournament stats me “(Impact)” naam se dikhte hain.</p>
      {m.status === 'completed' ? <div className="warn">Match khatam ho chuka hai.</div> : <>{box(m.team_a, m.cr_xi_a)}{box(m.team_b, m.cr_xi_b)}</>}
    </main>
  );
}
