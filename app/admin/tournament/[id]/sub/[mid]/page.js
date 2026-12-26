import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import MatchAddPlayers from '@/components/MatchAddPlayers';

export const dynamic = 'force-dynamic';

const MAX_SUB = 3; // ek team me, ek match me
const isSub = (n) => / \(Sub\)$/.test(String(n || ''));

async function addSub(fd) {
  'use server';
  const sb = supabaseServer();
  const cid = String(fd.get('cid')), mid = String(fd.get('mid')), team = String(fd.get('team'));
  const back = (msg) => redirect(`/admin/tournament/${cid}/sub/${mid}?msg=${encodeURIComponent(msg)}`);
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin');
  const { data: m } = await sb.from('matches').select('status,competition_id,team_a_id,team_b_id,cr_xi_a,cr_xi_b').eq('id', mid).maybeSingle();
  if (!m || String(m.competition_id) !== cid || m.status === 'completed') back('Is match me ab sub nahi ho sakta');
  const isA = String(m.team_a_id) === team;
  if (!isA && String(m.team_b_id) !== team) back('Team sahi chuno');
  const key = isA ? 'cr_xi_a' : 'cr_xi_b';
  const xi = ((isA ? m.cr_xi_a : m.cr_xi_b) || []).map(String);
  if (!xi.length) back('Pehle toss karke Start Scoring dabao');

  const { data: p } = await sb.from('players').select('full_name').eq('id', String(fd.get('pick') || '')).maybeSingle();
  const name = p?.full_name || String(fd.get('name') || '').trim().slice(0, 50);
  if (!name) back('Player chuno ya naam likho');
  const sname = `${name} (Sub)`;

  const { data: squad } = await sb.from('competition_players').select('player_id,players(full_name,is_guest)').eq('competition_id', cid).eq('team_id', team);
  if ((squad || []).filter((r) => xi.includes(String(r.player_id)) && isSub(r.players?.full_name)).length >= MAX_SUB) back(`Is team ke ${MAX_SUB} replacement ho chuke hain`);
  let gid = (squad || []).find((r) => r.players?.is_guest && r.players.full_name === sname)?.player_id;
  if (!gid) {
    // Alag guest entry: iske score kisi ki asli profile me nahi jurte
    const code = `GUEST-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
    const { data: g, error } = await sb.from('players').insert({ full_name: sname, player_code: code, status: 'archived', is_guest: true }).select('id').single();
    if (error || !g) back('Add nahi hua, dobara try karo');
    const { error: e2 } = await sb.from('competition_players').insert({ competition_id: cid, player_id: g.id, team_id: team, jersey_number: null });
    if (e2) { await sb.from('players').delete().eq('id', g.id); back('Add nahi hua, dobara try karo'); }
    gid = g.id;
  }
  if (xi.includes(String(gid))) back(`${name} pehle se playing team me hai`);
  const { error } = await sb.from('matches').update({ [key]: [...xi, String(gid)] }).eq('id', mid);
  revalidatePath(`/admin/matches/${mid}/cricket-score`);
  revalidatePath(`/matches/${mid}`);
  back(error ? 'Add nahi hua, dobara try karo' : `✅ ${sname} playing team me aa gaya`);
}

export default async function SubPage({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin');
  const { data: m } = await sb.from('matches')
    .select('id,competition_id,team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)')
    .eq('id', params.mid).maybeSingle();
  if (!m || !m.team_a || !m.team_b || String(m.competition_id) !== params.id) notFound();
  const playing = [String(m.team_a.id), String(m.team_b.id)];
  const { data: regs } = await sb.from('competition_players').select('team_id,players(id,full_name,is_guest),teams(name)').eq('competition_id', params.id).not('team_id', 'is', null);
  const others = (regs || []).filter((r) => r.players && !playing.includes(String(r.team_id)) && !isSub(r.players.full_name))
    .sort((a, b) => a.players.full_name.localeCompare(b.players.full_name));
  const taken = new Set((regs || []).filter((r) => r.team_id).map((r) => String(r.players ? r.players.id : '')));
  const { data: gz } = await sb.from('players').select('id,full_name,player_code').eq('is_guest', false).eq('status', 'active').order('full_name');
  const pool = (gz || []).filter((p) => !taken.has(String(p.id)));
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <p><Link href={`/admin/matches/${m.id}/cricket-score`}>Scoring →</Link> · <Link href={`/admin/tournament/${params.id}`}>Tournament</Link></p>
      <h1>🔁 Replacement</h1>
      <p className="muted">Max {MAX_SUB} per team. Sub ka score team me judega, kisi ki profile ya leaderboard me nahi.</p>
      {searchParams.msg && <p><b>{searchParams.msg}</b></p>}
      <MatchAddPlayers cid={params.id} mid={String(m.id)} teams={[m.team_a, m.team_b]} players={pool} from="sub" cardClass="panel" />
      <h3 style={{ marginTop: '1.2rem' }}>Replacement (Sub)</h3>
      <form action={addSub}>
        <input type="hidden" name="cid" value={params.id} /><input type="hidden" name="mid" value={String(m.id)} />
        <label>Kis team me</label>
        <select name="team" required defaultValue="">
          <option value="" disabled>Team chuno</option>
          {[m.team_a, m.team_b].map((t) => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
        </select>
        <label>Dusri team ka player</label>
        <select name="pick" defaultValue="">
          <option value="">Player chuno</option>
          {others.map((r) => <option key={r.players.id} value={String(r.players.id)}>{r.players.full_name} · {r.teams?.name}</option>)}
        </select>
        <label>Ya bahar wale ka naam</label>
        <input name="name" maxLength={50} />
        <button type="submit" style={{ marginTop: '.8rem' }}>Add karo</button>
      </form>
    </main>
  );
}
