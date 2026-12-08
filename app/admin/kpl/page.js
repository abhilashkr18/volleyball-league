import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const s = (fd, k) => String(fd.get(k) ?? '').trim();
const n = (fd, k) => { const v = s(fd, k); return v === '' ? null : Number(v); };
const done = (season, err) => {
  revalidatePath('/kpl'); revalidatePath('/competitions');
  redirect(`/admin/kpl?s=${season}&${err ? 'error=' + encodeURIComponent(err.message || 'failed') : 'saved=1'}`);
};

async function saveSeason(fd) {
  'use server';
  const sb = await guard();
  const season = Number(s(fd, 'season'));
  const { error } = await sb.from('kpl_seasons').upsert({
    season, title: s(fd, 'title') || `KPL ${season}`, start_date: s(fd, 'start_date') || null, end_date: s(fd, 'end_date') || null,
    format: s(fd, 'format') || null, overs: n(fd, 'overs'), players_per_side: n(fd, 'players_per_side'),
    champion: s(fd, 'champion') || null, runner_up: s(fd, 'runner_up') || null, notes: s(fd, 'notes') || null,
  }, { onConflict: 'season' });
  done(season, error);
}
async function saveTeam(fd) {
  'use server';
  const sb = await guard();
  const season = Number(s(fd, 'season'));
  const row = {
    season, name: s(fd, 'name'), short: s(fd, 'short') || null, color: s(fd, 'color') || null,
    owner_name: s(fd, 'owner_name') || null, owner_code: s(fd, 'owner_code') || null,
    pos: n(fd, 'pos'), played: n(fd, 'played'), won: n(fd, 'won'), lost: n(fd, 'lost'), points: n(fd, 'points'), nrr: n(fd, 'nrr'), result: s(fd, 'result') || null,
  };
  const id = s(fd, 'id');
  const { error } = id ? await sb.from('kpl_teams').update(row).eq('id', id) : await sb.from('kpl_teams').insert(row);
  done(season, error);
}
async function saveSquad(fd) {
  'use server';
  const sb = await guard();
  const season = Number(s(fd, 'season'));
  const row = {
    season, team: s(fd, 'team'), player_name: s(fd, 'player_name'), player_code: s(fd, 'player_code') || null,
    price_k: n(fd, 'price_k'), role: s(fd, 'role') || null, is_owner: fd.get('is_owner') === 'on', sort_order: n(fd, 'sort_order') ?? 0,
  };
  if (!row.player_name || !row.team) done(season, { message: 'Player name and team are required' });
  const id = s(fd, 'id');
  const { error } = id ? await sb.from('kpl_squad').update(row).eq('id', id) : await sb.from('kpl_squad').insert(row);
  done(season, error);
}
async function deleteSquad(fd) {
  'use server';
  const sb = await guard();
  const { error } = await sb.from('kpl_squad').delete().eq('id', s(fd, 'id'));
  done(Number(s(fd, 'season')), error);
}
async function saveMatch(fd) {
  'use server';
  const sb = await guard();
  const season = Number(s(fd, 'season'));
  const { error } = await sb.from('kpl_matches').update({
    stage: s(fd, 'stage') || null, match_date: s(fd, 'match_date') || null, match_time: s(fd, 'match_time') || null,
    toss: s(fd, 'toss') || null, result: s(fd, 'result') || null, winner: s(fd, 'winner') || null,
    pom: s(fd, 'pom') || null, pom_code: s(fd, 'pom_code') || null, scorer: s(fd, 'scorer') || null,
  }).eq('id', s(fd, 'id'));
  done(season, error);
}

const L = ({ t, children }) => <label>{t}{children}</label>;

export default async function AdminKpl({ searchParams }) {
  const sb = await guard();
  const season = Number(searchParams?.s) || 5;
  const [{ data: info }, { data: teams }, { data: squad }, { data: matches }, { data: players }] = await Promise.all([
    sb.from('kpl_seasons').select('*').eq('season', season).maybeSingle(),
    sb.from('kpl_teams').select('*').eq('season', season).order('pos'),
    sb.from('kpl_squad').select('*').eq('season', season).order('sort_order'),
    sb.from('kpl_matches').select('id,no,stage,match_date,match_time,team_a,team_b,toss,result,winner,pom,pom_code,scorer').eq('season', season).order('no'),
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name'),
  ]);
  const tn = (teams || []).map((t) => t.name);
  const PSel = ({ name, value }) => (
    <select name={name} defaultValue={value || ''}>
      <option value="">None (outside player, name only)</option>
      {(players || []).map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name} ({p.player_code})</option>)}
    </select>
  );
  const Sq = ({ x }) => (
    <form action={saveSquad} className="panel" style={{ marginBottom: '.6rem' }}>
      <input type="hidden" name="season" value={season} />
      {x && <input type="hidden" name="id" value={x.id} />}
      <div className="grid">
        <L t="Team"><select name="team" defaultValue={x?.team || tn[0]}>{tn.map((t) => <option key={t}>{t}</option>)}</select></L>
        <L t="Name on scorecard"><input name="player_name" defaultValue={x?.player_name || ''} required /></L>
        <L t="Registered player (profile)"><PSel name="player_code" value={x?.player_code} /></L>
        <L t="Auction price (₹ thousand)"><input name="price_k" type="number" defaultValue={x?.price_k ?? ''} /></L>
        <L t="Order"><input name="sort_order" type="number" defaultValue={x?.sort_order ?? 0} /></L>
        <L t="Role label (e.g. Owner & Captain, Co-owner)"><input name="role" defaultValue={x?.role || ''} /></L>
        <L t="Owner / Captain (tick)"><input name="is_owner" type="checkbox" defaultChecked={!!x?.is_owner} /></L>
      </div>
      <button className="btn" type="submit">{x ? 'Save' : 'Add player'}</button>
    </form>
  );
  return (
    <main className="wrap" style={{ maxWidth: 820 }}>
      <Link href={`/kpl?s=${season}`} className="muted">← KPL {season}</Link>
      <h1>Manage KPL {season}</h1>
      <nav style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '.5rem 0 1rem' }}>
        {[1, 2, 3, 4, 5, 6].map((x) => <Link key={x} className={x === season ? 'btn' : 'btn btn-line'} href={`/admin/kpl?s=${x}`}>KPL {x}</Link>)}
      </nav>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#22C55E' }}>Saved.</p>}
      {searchParams?.error && <p className="err">Could not save: {searchParams.error}</p>}
      <p className="muted">Match scorecards (batting, bowling) are imported from the scorer reports. Here you can fix the season details, standings, auction and match results.</p>

      <h2>Season details</h2>
      <form action={saveSeason} className="panel">
        <input type="hidden" name="season" value={season} />
        <div className="grid">
          <L t="Title"><input name="title" defaultValue={info?.title || `KPL ${season}`} /></L>
          <L t="Format (T10 etc.)"><input name="format" defaultValue={info?.format || ''} /></L>
          <L t="Overs per innings"><input name="overs" type="number" defaultValue={info?.overs ?? ''} /></L>
          <L t="Players per side"><input name="players_per_side" type="number" defaultValue={info?.players_per_side ?? ''} /></L>
          <L t="Start date"><input name="start_date" type="date" defaultValue={info?.start_date || ''} /></L>
          <L t="End date"><input name="end_date" type="date" defaultValue={info?.end_date || ''} /></L>
          <L t="Champion (team name)"><input name="champion" defaultValue={info?.champion || ''} /></L>
          <L t="Runners-up (team name)"><input name="runner_up" defaultValue={info?.runner_up || ''} /></L>
        </div>
        <L t="Notes"><textarea name="notes" rows={2} defaultValue={info?.notes || ''} /></L>
        <button className="btn" type="submit">{info ? 'Save season' : `Create KPL ${season}`}</button>
      </form>

      {info && (
        <>
          <h2>Teams &amp; points table</h2>
          {(teams || []).map((t) => (
            <form action={saveTeam} className="panel" key={t.id} style={{ marginBottom: '.6rem' }}>
              <input type="hidden" name="season" value={season} /><input type="hidden" name="id" value={t.id} />
              <div className="grid">
                <L t="Team name (cannot change)"><input name="name" defaultValue={t.name} readOnly /></L>
                <L t="Short (3 letters)"><input name="short" defaultValue={t.short || ''} /></L>
                <L t="Colour (#hex)"><input name="color" defaultValue={t.color || ''} /></L>
                <L t="Owner & captain name"><input name="owner_name" defaultValue={t.owner_name || ''} /></L>
                <L t="Owner profile"><PSel name="owner_code" value={t.owner_code} /></L>
                <L t="Position"><input name="pos" type="number" defaultValue={t.pos ?? ''} /></L>
                <L t="Played"><input name="played" type="number" defaultValue={t.played ?? ''} /></L>
                <L t="Won"><input name="won" type="number" defaultValue={t.won ?? ''} /></L>
                <L t="Lost"><input name="lost" type="number" defaultValue={t.lost ?? ''} /></L>
                <L t="Points"><input name="points" type="number" defaultValue={t.points ?? ''} /></L>
                <L t="NRR"><input name="nrr" type="number" step="0.01" defaultValue={t.nrr ?? ''} /></L>
                <L t="Result (Champions etc.)"><input name="result" defaultValue={t.result || ''} /></L>
              </div>
              <button className="btn" type="submit">Save {t.short || t.name}</button>
            </form>
          ))}
          <details className="panel" style={{ marginBottom: '1rem' }}>
            <summary><b>+ Add a new team</b></summary>
            <form action={saveTeam}>
              <input type="hidden" name="season" value={season} />
              <div className="grid">
                <L t="Team name"><input name="name" required /></L>
                <L t="Short"><input name="short" /></L>
                <L t="Colour (#hex)"><input name="color" defaultValue="#F5B820" /></L>
                <L t="Owner & captain name"><input name="owner_name" /></L>
                <L t="Owner profile"><PSel name="owner_code" /></L>
                <L t="Position"><input name="pos" type="number" /></L>
              </div>
              <button className="btn" type="submit">Add team</button>
            </form>
          </details>

          <h2>Auction squads</h2>
          <p className="muted">Price is in ₹ thousand (22 = ₹22,000). Pick the registered player so the KPL tab shows on their profile.</p>
          {(squad || []).map((x) => (
            <div key={x.id}>
              <Sq x={x} />
              <form action={deleteSquad} style={{ marginTop: '-.4rem', marginBottom: '1rem' }}>
                <input type="hidden" name="id" value={x.id} /><input type="hidden" name="season" value={season} />
                <button className="btn btn-line" type="submit">Remove {x.player_name}</button>
              </form>
            </div>
          ))}
          <details className="panel" style={{ marginBottom: '1rem' }}><summary><b>+ Add a player</b></summary><Sq /></details>

          <h2>Match results</h2>
          {(matches || []).map((m) => (
            <form action={saveMatch} className="panel" key={m.id} style={{ marginBottom: '.6rem' }}>
              <input type="hidden" name="season" value={season} /><input type="hidden" name="id" value={m.id} />
              <b>Match {m.no} · {m.team_a} vs {m.team_b}</b>
              <div className="grid">
                <L t="Stage"><input name="stage" defaultValue={m.stage || ''} /></L>
                <L t="Date"><input name="match_date" type="date" defaultValue={m.match_date || ''} /></L>
                <L t="Time"><input name="match_time" defaultValue={m.match_time || ''} /></L>
                <L t="Winner"><select name="winner" defaultValue={m.winner || ''}><option value="">No result</option>{tn.map((t) => <option key={t}>{t}</option>)}</select></L>
                <L t="Result text"><input name="result" defaultValue={m.result || ''} /></L>
                <L t="Toss"><input name="toss" defaultValue={m.toss || ''} /></L>
                <L t="Man of the Match (name)"><input name="pom" defaultValue={m.pom || ''} /></L>
                <L t="Man of the Match profile"><PSel name="pom_code" value={m.pom_code} /></L>
                <L t="Scorer"><input name="scorer" defaultValue={m.scorer || ''} /></L>
              </div>
              <button className="btn" type="submit">Save match {m.no}</button>
            </form>
          ))}
        </>
      )}
    </main>
  );
}
