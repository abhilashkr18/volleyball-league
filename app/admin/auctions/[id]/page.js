import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchAuction, rupee, skillsFor } from '@/lib/auction';
import {
  createAuction, saveAuctionSettings, saveAuctionTeam, removeAuctionTeam, splitPool,
  addAuctionPlayer, addForeignPlayer, updateLot, removeLot, startAuction,
} from '../../auction-actions';
import { importRegistrations, saveIntro } from '../../reg-actions';
import AuctionRoom from '@/components/AuctionRoom';
import AuctionAddPlayer from '@/components/AuctionAddPlayer';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Check the numbers: pool, squad size and base price must be valid.',
  2: 'Max bid cannot be lower than the default base price.',
  3: 'Could not save. Please try again.',
  4: 'This is locked at the current auction stage.',
  5: 'Every team needs a purse above zero.',
  6: 'Add at least one team first.',
  7: 'Search and choose a player first.',
  8: 'Base price must be a valid number and not above the max bid.',
  9: 'No active player found with that ID.',
  10: 'This player has not selected this sport in their profile.',
  11: 'This player is already in the auction.',
  12: 'Enter the player name.',
  13: 'Only players who are still waiting can be changed or removed.',
  14: 'Add at least 2 teams to the auction before starting.',
  15: 'Add at least one player before starting.',
  16: 'No approved registrations are waiting to be imported.',
  99: 'Only admins can do this.',
};

function Settings({ a, comp, locked }) {
  return (
    <form action={saveAuctionSettings} className="panel">
      <h3>Auction rules</h3>
      <input type="hidden" name="auction_id" value={a.id} />
      <input type="hidden" name="competition_id" value={comp.id} />
      <div className="row">
        <div><label htmlFor="sport_pool">Money pool (₹)</label><input id="sport_pool" name="sport_pool" type="number" min="0" defaultValue={a.sport_pool} required /></div>
        <div><label htmlFor="max_squad">Max players per team</label><input id="max_squad" name="max_squad" type="number" min="1" defaultValue={a.max_squad} required /></div>
      </div>
      <div className="row">
        <div><label htmlFor="default_base">Default base price (₹)</label><input id="default_base" name="default_base" type="number" min="0" defaultValue={a.default_base} required /></div>
        <div><label htmlFor="max_bid">Highest price allowed (₹, optional)</label><input id="max_bid" name="max_bid" type="number" min="0" defaultValue={a.max_bid ?? ''} /></div>
      </div>
      <label htmlFor="reserve_per_slot">Reserve per empty slot (₹)</label>
      <input id="reserve_per_slot" name="reserve_per_slot" type="number" min="0" defaultValue={a.reserve_per_slot} />
      <p className="muted">Reserve keeps money aside so a team can still fill its squad. Example: squad of 11, reserve ₹500, a team with 10 empty slots cannot spend its last ₹5,000 on one player. Use 0 to switch this off.</p>
      <p><button type="submit" disabled={locked}>Save rules</button>{locked && <span className="muted"> Locked while the auction is running.</span>}</p>
    </form>
  );
}

export default async function AdminAuction({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sport_id,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: a } = await sb.from('gz_auctions').select('*').eq('competition_id', comp.id).maybeSingle();

  const head = (
    <>
      <p style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}><Link href="/admin/auctions">← Auctions</Link><Link href={`/admin/competitions/${comp.id}`}>Competition</Link>{a && <Link href={`/auction/${comp.id}`}>Public live page</Link>}</p>
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">{searchParams.imported ? `${searchParams.imported} registered players pool me aa gaye.` : 'Saved.'}</div>}
    </>
  );

  // ----- no auction yet -----
  if (!a) {
    return (
      <main className="wrap" style={{ maxWidth: 720 }}>
        {head}
        <h1>{comp.name}</h1>
        <p className="muted">{comp.sports?.name} · create the auction</p>
        <form action={createAuction} className="panel">
          <input type="hidden" name="competition_id" value={comp.id} />
          <div className="row">
            <div><label htmlFor="sport_pool">Money pool (₹)</label><input id="sport_pool" name="sport_pool" type="number" min="0" defaultValue="0" required /></div>
            <div><label htmlFor="max_squad">Max players per team</label><input id="max_squad" name="max_squad" type="number" min="1" defaultValue="11" required /></div>
          </div>
          <div className="row">
            <div><label htmlFor="default_base">Default base price (₹)</label><input id="default_base" name="default_base" type="number" min="0" defaultValue="500" required /></div>
            <div><label htmlFor="max_bid">Highest price allowed (₹, optional)</label><input id="max_bid" name="max_bid" type="number" min="0" /></div>
          </div>
          <label htmlFor="reserve_per_slot">Reserve per empty slot (₹)</label>
          <input id="reserve_per_slot" name="reserve_per_slot" type="number" min="0" defaultValue="0" />
          <p><button type="submit">Create auction</button></p>
        </form>
      </main>
    );
  }

  const [{ data: ctTeams }, { data: aTeams }, { data: lots }] = await Promise.all([
    sb.from('teams').select('id,name').eq('competition_id', comp.id).order('created_at'),
    sb.from('gz_auction_teams').select('id,team_id,owner_name,purse,turn_pos').eq('auction_id', a.id),
    sb.from('gz_auction_lots').select('id,status,skill,base_price,is_foreign,foreign_name,sold_price,players(player_code,full_name)').eq('auction_id', a.id).order('created_at'),
  ]);
  const { count: regReady } = await sb.from('registrations').select('id', { count: 'exact', head: true }).eq('competition_id', String(comp.id)).eq('status', 'approved').is('lot_id', null);
  const inAuction = Object.fromEntries((aTeams || []).map((t) => [String(t.team_id), t]));
  const allocated = (aTeams || []).reduce((n, t) => n + Number(t.purse || 0), 0);
  const takenCodes = (lots || []).map((l) => l.players?.player_code).filter(Boolean);
  const nm = (l) => l.players?.full_name || l.foreign_name;
  const skills = skillsFor(comp.sports?.name);

  const addPanel = a.status !== 'completed' && (
    <section className="panel">
      <h3>Add players ({(lots || []).length} in the pool)</h3>
      <AuctionAddPlayer sportId={comp.sport_id} auctionId={a.id} competitionId={comp.id} defaultBase={Number(a.default_base)} skills={skills} taken={takenCodes} addRegistered={addAuctionPlayer} addForeign={addForeignPlayer} />
    </section>
  );

  const importPanel = a.status !== 'completed' && (
    <section className="panel">
      <h3>Registered players</h3>
      <p className="muted">{regReady || 0} approved registrations pool me aane baaki hain. <Link href="/admin/registrations">Registrations manage karo</Link></p>
      <form action={importRegistrations}>
        <input type="hidden" name="auction_id" value={a.id} />
        <input type="hidden" name="competition_id" value={comp.id} />
        <button type="submit" disabled={!regReady}>⬇ Approved registrations pool me daalo</button>
      </form>
    </section>
  );

  const introPanel = (
    <section className="panel">
      <h3>Commentary intro</h3>
      <p className="muted">Auction shuru hone par aawaz competition ka naam, teams, owners aur "trophy" ki line bolegi. Yahan extra line likh sakte ho (Hindi me), jaise inaam ya trophy ki baat.</p>
      <form action={saveIntro}>
        <input type="hidden" name="auction_id" value={a.id} />
        <input type="hidden" name="competition_id" value={comp.id} />
        <textarea name="intro" rows={3} maxLength={300} defaultValue={a.intro || ''} placeholder="जैसे: विजेता टीम को ग्यारह हज़ार रुपये का इनाम और शानदार ट्रॉफी मिलेगी" style={{ width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' }} />
        <p style={{ marginBottom: 0 }}><button type="submit">Save intro</button></p>
      </form>
    </section>
  );

  const poolPanel = (
    <section className="panel">
      <h3>Player pool ({(lots || []).length})</h3>
      {(lots || []).length === 0 && <p className="muted">No players yet.</p>}
      {(lots || []).map((l) => (
        <div key={l.id} style={{ borderTop: '1px solid var(--line)', paddingTop: '.6rem', marginTop: '.6rem' }}>
          <p style={{ margin: '0 0 .4rem' }}><b>{nm(l)}</b> {l.players?.player_code && <span className="code">{l.players.player_code}</span>} {l.is_foreign && <span className="muted">· Outside</span>} <span className="muted">· {l.status}{l.status === 'sold' ? ` for ${rupee(l.sold_price)}` : ''}</span></p>
          {l.status === 'pending' ? (
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <form action={updateLot} style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="competition_id" value={comp.id} />
                <input name="skill" list="au-skills-admin" defaultValue={l.skill ?? ''} placeholder="Skill" aria-label="Skill" style={{ flex: 1, minWidth: 120 }} />
                <input name="base_price" type="number" min="0" defaultValue={l.base_price} aria-label="Base price" style={{ width: 120 }} />
                <button type="submit">Save</button>
              </form>
              <form action={removeLot}>
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="competition_id" value={comp.id} />
                <button className="btn-line">Remove</button>
              </form>
            </div>
          ) : <p className="muted" style={{ margin: 0 }}>{l.skill || ''} · base {rupee(l.base_price)}</p>}
        </div>
      ))}
      <datalist id="au-skills-admin">{skills.map((s) => <option key={s} value={s} />)}</datalist>
    </section>
  );

  // ----- running / finished: live console -----
  if (a.status !== 'setup') {
    const initial = await fetchAuction(sb, a.id);
    return (
      <main className="wrap">
        {head}
        <AuctionRoom auctionId={a.id} initial={initial} compName={comp.name} sportName={comp.sports?.name} isAdmin />
        <div style={{ maxWidth: 720, marginTop: '1.5rem' }}>
          {introPanel}
          {importPanel}
          {addPanel}
          {poolPanel}
          {a.status === 'paused' && <Settings a={a} comp={comp} locked={false} />}
        </div>
      </main>
    );
  }

  // ----- setup -----
  const ready = (aTeams || []).length >= 2 && (aTeams || []).every((t) => Number(t.purse) > 0) && (lots || []).length > 0;
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      {head}
      <h1>{comp.name}</h1>
      <p className="muted">{comp.sports?.name} · Auction setup</p>

      <Settings a={a} comp={comp} locked={false} />

      <section className="panel">
        <h3>Teams, owners and purse</h3>
        {(ctTeams || []).length === 0 && <p className="muted">This competition has no teams yet. <Link href={`/admin/competitions/${comp.id}`}>Add teams</Link> first.</p>}
        <p className="muted">Allocated {rupee(allocated)} of the {rupee(a.sport_pool)} pool{allocated > Number(a.sport_pool) ? ' (over the pool)' : ''}. Turn number sets the circular bidding order.</p>
        {(ctTeams || []).length > 0 && (
          <form action={splitPool} style={{ marginBottom: '.7rem' }}>
            <input type="hidden" name="auction_id" value={a.id} />
            <input type="hidden" name="competition_id" value={comp.id} />
            <button className="btn-line" disabled={(aTeams || []).length === 0}>Split the pool equally between added teams</button>
          </form>
        )}
        {(ctTeams || []).map((t) => {
          const x = inAuction[String(t.id)];
          return (
            <div key={t.id} style={{ borderTop: '1px solid var(--line)', paddingTop: '.7rem', marginTop: '.7rem' }}>
              <form action={saveAuctionTeam}>
                <input type="hidden" name="auction_id" value={a.id} />
                <input type="hidden" name="competition_id" value={comp.id} />
                <input type="hidden" name="team_id" value={t.id} />
                <p style={{ margin: '0 0 .4rem' }}><b>{t.name}</b> {x ? <span className="muted">· in auction</span> : <span className="muted">· not added</span>}</p>
                <div className="row">
                  <div><label>Owner</label><input name="owner_name" defaultValue={x?.owner_name ?? ''} placeholder="Owner name" /></div>
                  <div><label>Purse (₹)</label><input name="purse" type="number" min="0" defaultValue={x?.purse ?? ''} required /></div>
                  <div><label>Turn no.</label><input name="turn_pos" type="number" min="1" defaultValue={x?.turn_pos ?? ''} placeholder="auto" /></div>
                </div>
                <p style={{ marginBottom: 0 }}><button type="submit">{x ? 'Save team' : 'Add team to auction'}</button></p>
              </form>
              {x && (
                <form action={removeAuctionTeam} style={{ marginTop: '.4rem' }}>
                  <input type="hidden" name="auction_id" value={a.id} />
                  <input type="hidden" name="competition_id" value={comp.id} />
                  <input type="hidden" name="team_id" value={t.id} />
                  <button className="btn-line">Remove from auction</button>
                </form>
              )}
            </div>
          );
        })}
      </section>

      {introPanel}
      {importPanel}
      {addPanel}
      {poolPanel}

      <form action={startAuction} className="panel">
        <input type="hidden" name="auction_id" value={a.id} />
        <input type="hidden" name="competition_id" value={comp.id} />
        <h3>Start</h3>
        <p className="muted">{(aTeams || []).length} teams · {(lots || []).length} players · {ready ? 'ready to go' : 'add at least 2 teams with a purse and 1 player'}.</p>
        <p style={{ marginBottom: 0 }}><button type="submit" className="btn" disabled={!ready}>🔨 Start auction</button></p>
      </form>
    </main>
  );
}
