import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { rupee, skillsFor } from '@/lib/auction';
import {
  saveAuctionSettings, saveAuctionTeam, removeAuctionTeam, splitPool,
  addAuctionPlayer, addForeignPlayer, updateLot, removeLot,
} from '../../../auction-actions';
import { importRegistrations, saveIntro } from '../../../reg-actions';
import AuctionAddPlayer from '@/components/AuctionAddPlayer';
import { AX_CSS, AUCTION_ERRORS } from '@/lib/gzTheme';

export const dynamic = 'force-dynamic';

const STEPS = [
  { k: 'rules', t: '01 Rules', title: 'Auction Rules', a: '#FFD60A', b: '#FF6A00', bd: '#6b4a00' },
  { k: 'teams', t: '02 Teams', title: 'Teams & Owners', a: '#22D3EE', b: '#7C3AED', bd: '#064a57' },
  { k: 'commentary', t: '03 Commentary', title: 'Commentary', a: '#FF2D95', b: '#FFD60A', bd: '#5a0a35' },
  { k: 'players', t: '04 Players', title: 'Players', a: '#22E58B', b: '#22D3EE', bd: '#0a5a37' },
];

export default async function AdminAuctionStep({ params, searchParams }) {
  const idx = STEPS.findIndex((s) => s.k === params.step);
  if (idx < 0) notFound();
  const S = STEPS[idx];
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sport_id,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: a } = await sb.from('gz_auctions').select('*').eq('competition_id', comp.id).maybeSingle();
  const base = `/admin/auctions/${comp.id}`;
  if (!a) {
    return <main className="ax"><style dangerouslySetInnerHTML={{ __html: AX_CSS }} /><div className="ax-bg" /><p>Pehle auction banao. <Link href={base}>← Wapas</Link></p></main>;
  }
  const rulesLocked = !['setup', 'paused'].includes(a.status);

  const { data: regOwners } = await sb.from('gz_kpl_owners').select('id,owner_code,name,co_name').eq('competition_id', String(params.id)).eq('status', 'approved').order('serial');
  const head = (
    <>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS }} />
      <div className="ax-bg" />
      <div className="ax-top"><Link href={base}>← Setup hub</Link><Link href={`/auction/${comp.id}`}>Public live page</Link></div>
      <div className="ax-steps">{STEPS.map((s) => <Link key={s.k} href={`${base}/${s.k}`} className={s.k === S.k ? 'on' : ''}>{s.t}</Link>)}</div>
      {searchParams.error && <div className="err">{AUCTION_ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">{searchParams.imported ? `${searchParams.imported} registered players pool me aa gaye.` : 'Saved.'}</div>}
      <p className="ax-kick">{comp.name}</p>
      <h1 className="ax-h1">{S.title}</h1>
    </>
  );
  const nav = (
    <div className="ax-nav">
      {idx > 0 ? <Link href={`${base}/${STEPS[idx - 1].k}`} className="btn ghost">← {STEPS[idx - 1].title}</Link> : <span />}
      {idx < STEPS.length - 1
        ? <Link href={`${base}/${STEPS[idx + 1].k}`} className="btn">{STEPS[idx + 1].title} →</Link>
        : <Link href={base} className="btn">🔨 Start par jao →</Link>}
    </div>
  );
  const wrapStyle = { '--a': S.a, '--b': S.b, '--bd': S.bd };

  // ===== RULES =====
  if (S.k === 'rules') {
  return (
      <main className="ax" style={wrapStyle}>
        {head}
        <form action={saveAuctionSettings} className="ax-card">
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
          <p><button type="submit" disabled={rulesLocked}>💾 Save rules</button>{rulesLocked && <span className="muted"> Auction chal raha hai, rules lock hain.</span>}</p>
        </form>
        {nav}
      </main>
    );
  }

  // ===== TEAMS =====
  if (S.k === 'teams') {
    const [{ data: ctTeams }, { data: aTeams }] = await Promise.all([
      sb.from('teams').select('id,name').eq('competition_id', comp.id).order('created_at'),
      sb.from('gz_auction_teams').select('id,team_id,owner_name,owners,purse,turn_pos').eq('auction_id', a.id),
    ]);
    const inAuction = Object.fromEntries((aTeams || []).map((t) => [String(t.team_id), t]));
    const allocated = (aTeams || []).reduce((n, t) => n + Number(t.purse || 0), 0);
    const locked = a.status !== 'setup';
    return (
      <main className="ax" style={wrapStyle}>
        {head}
        <div className="ax-card">
          {(ctTeams || []).length === 0 && <p className="muted">Is competition me abhi teams nahi hain. <Link href={`/admin/competitions/${comp.id}`}>Pehle teams add karo</Link>.</p>}
          <p className="muted">Allocated {rupee(allocated)} of the {rupee(a.sport_pool)} pool{allocated > Number(a.sport_pool) ? ' (pool se zyada!)' : ''}. Turn number bidding ka circular order set karta hai.</p>
          {(ctTeams || []).length > 0 && !locked && (
            <form action={splitPool}>
              <input type="hidden" name="auction_id" value={a.id} />
              <input type="hidden" name="competition_id" value={comp.id} />
              <button className="btn-line" disabled={(aTeams || []).length === 0}>⚖️ Pool ko added teams me barabar baanto</button>
            </form>
          )}
        </div>
        {(ctTeams || []).map((t) => {
          const x = inAuction[String(t.id)];
          return (
            <div key={t.id} className="ax-card">
              <form action={saveAuctionTeam}>
                <input type="hidden" name="auction_id" value={a.id} />
                <input type="hidden" name="competition_id" value={comp.id} />
                <input type="hidden" name="team_id" value={t.id} />
                <h3>{t.name} <span className="muted" style={{ fontSize: '.9rem', fontFamily: 'var(--font-body)' }}>· {x ? 'in auction' : 'not added'}</span></h3>
                <div className="row">
                  <div><label>Purse (₹)</label><input name="purse" type="number" min="0" defaultValue={x?.purse ?? ''} required /></div>
                </div>
                {(regOwners || []).length > 0 && (
                  <div>
                    <label>Registered owner (chunoge to neeche ke dabbe ki jagah ye lagega)</label>
                    <select name="reg_id" defaultValue="">
                      <option value="">Haath se bharo</option>
                      {regOwners.map((r) => <option key={r.id} value={r.id}>{r.owner_code} · {r.name}{r.co_name ? ` & ${r.co_name}` : ''}</option>)}
                    </select>
                  </div>
                )}
                {[0, 1].map((n) => {
                  const o = x?.owners?.[n];
                  const guest = o ? (o.code ? '' : o.name) : (n === 0 && !x?.owners?.length ? x?.owner_name ?? '' : '');
                  return (
                    <div key={n} className="row">
                      <div><label>Owner {n + 1} ID{n ? ' (optional)' : ''}</label><input name={`owner${n + 1}_code`} defaultValue={o?.code ?? ''} placeholder="GZM ID" /></div>
                      <div><label>ya guest ka naam</label><input name={`owner${n + 1}_name`} defaultValue={guest} placeholder="Bahar ke owner ka naam" /></div>
                    </div>
                  );
                })}
                <label>Turn no.</label>
                <input name="turn_pos" type="number" min="1" defaultValue={x?.turn_pos ?? ''} placeholder="auto" />
                <p style={{ marginBottom: 0 }}><button type="submit" disabled={locked}>{x ? '💾 Save team' : '➕ Add team to auction'}</button></p>
              </form>
              {x && !locked && (
                <form action={removeAuctionTeam} style={{ marginTop: '.5rem' }}>
                  <input type="hidden" name="auction_id" value={a.id} />
                  <input type="hidden" name="competition_id" value={comp.id} />
                  <input type="hidden" name="team_id" value={t.id} />
                  <button className="btn-line">Remove from auction</button>
                </form>
              )}
            </div>
          );
        })}
        {nav}
      </main>
    );
  }

  // ===== COMMENTARY =====
  if (S.k === 'commentary') {
    return (
      <main className="ax" style={wrapStyle}>
        {head}
        <form action={saveIntro} className="ax-card">
          <h3>Intro me extra line</h3>
          <p className="muted">Auction shuru hote hi aawaz competition ka naam, sport, teams, owners aur "trophy" ki line bolegi. Yahan Hindi me extra line likho (jaise inaam ya trophy ki baat).</p>
          <input type="hidden" name="auction_id" value={a.id} />
          <input type="hidden" name="competition_id" value={comp.id} />
          <textarea name="intro" rows={4} maxLength={300} defaultValue={a.intro || ''} placeholder="जैसे: विजेता टीम को ग्यारह हज़ार रुपये का इनाम और शानदार ट्रॉफी मिलेगी" style={{ width: '100%', font: 'inherit', padding: '.7rem' }} />
          <p><button type="submit">💾 Save intro</button></p>
          <p className="muted">Commentary auction ke live page par neeche right wale "Commentary OFF" button se ON hoti hai.</p>
        </form>
        {nav}
      </main>
    );
  }

  // ===== PLAYERS =====
  const [{ data: lots }, { count: regReady }] = await Promise.all([
    sb.from('gz_auction_lots').select('id,status,skill,base_price,is_foreign,foreign_name,sold_price,players(player_code,full_name)').eq('auction_id', a.id).order('created_at'),
    sb.from('registrations').select('id', { count: 'exact', head: true }).eq('competition_id', String(comp.id)).eq('status', 'approved').is('lot_id', null),
  ]);
  const takenCodes = (lots || []).map((l) => l.players?.player_code).filter(Boolean);
  const nm = (l) => l.players?.full_name || l.foreign_name;
  const skills = skillsFor(comp.sports?.name);
  return (
    <main className="ax" style={wrapStyle}>
      {head}
      {a.status !== 'completed' && (
        <>
          <div className="ax-card">
            <h3>Registered players</h3>
            <p className="muted">{regReady || 0} approved registrations pool me aane baaki hain. <Link href="/admin/registrations">Registrations manage karo</Link></p>
            <form action={importRegistrations}>
              <input type="hidden" name="auction_id" value={a.id} />
              <input type="hidden" name="competition_id" value={comp.id} />
              <button type="submit" disabled={!regReady}>⬇ Approved registrations pool me daalo</button>
            </form>
          </div>
          <div className="ax-card">
            <h3>Player manually jodo ({(lots || []).length} pool me)</h3>
            <AuctionAddPlayer sportId={comp.sport_id} auctionId={a.id} competitionId={comp.id} defaultBase={Number(a.default_base)} skills={skills} taken={takenCodes} addRegistered={addAuctionPlayer} addForeign={addForeignPlayer} />
          </div>
        </>
      )}
      <div className="ax-card">
        <h3>Player pool ({(lots || []).length})</h3>
        {(lots || []).length === 0 && <p className="muted">Abhi koi player nahi.</p>}
        {(lots || []).map((l) => (
          <div key={l.id} style={{ borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: '.6rem', marginTop: '.6rem' }}>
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
      </div>
      {nav}
    </main>
  );
}
