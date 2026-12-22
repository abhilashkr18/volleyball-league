import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { getMe, getToken, myTeams, wallet, coinLabel } from '@/lib/fantasyData';
import FantasyStyles from '@/components/FantasyStyles';
import FantasyBar, { Avatar } from '@/components/FantasyBar';
import { fantasyLogout, fantasyDaily } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My profile | Fantasy League' };

const day = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

async function moveSeva() {
  'use server';
  const t = getToken();
  if (!t) redirect('/fantasy/login?next=/fantasy/me');
  await supabaseServer().rpc('gz_seva_transfer', { p_token: t });
  revalidatePath('/fantasy/me');
}

export default async function FantasyMe() {
  const sb = supabaseServer();
  const me = await getMe(sb);
  if (!me) redirect('/fantasy/login?next=/fantasy');
  const [log, teams] = await Promise.all([wallet(sb), myTeams(sb)]);
  let seva = 0;
  if (me.kind === 'gzm' && me.code) {
    const { data } = await sb.from('gz_seva_log').select('coins').eq('player_code', String(me.code).toUpperCase()).is('moved_at', null);
    seva = (data || []).reduce((n, r) => n + r.coins, 0);
  }
  return (
    <main className="wrap fx">
      <FantasyStyles />
      <FantasyBar me={me} />
      <section className="fx-card fx-neon gold">
        <Avatar u={me} size={104} />
        <div>
          <h2>{me.name}</h2>
          {me.fullName && <div className="muted">{me.fullName}</div>}
          <div>
            {me.kind === 'gzm' && <span className="fx-badge ok">✔ GZM verified · {me.code}</span>}
            {me.kind === 'guest' && me.status === 'approved' && <span className="fx-badge ok">✔ Approved guest</span>}
            {me.kind === 'guest' && me.status === 'pending' && <span className="fx-badge wait">🕒 Approval pending</span>}
            {me.streak > 0 && <span className="fx-badge fire">🔥 {me.streak} day streak</span>}
          </div>
        </div>
        <div className="fx-wal">
          <div><div className="big">🪙 {me.coins}<small>COINS</small></div></div>
          {me.bonusReady
            ? <form action={fantasyDaily}><button className="fx-btn gold fx-daily">🎁 Claim daily bonus</button></form>
            : <span className="muted">🌅 Daily bonus taken. Come back tomorrow!</span>}
        </div>
      </section>
      {me.kind === 'guest' && me.status === 'pending' && (
        <div className="fx-note">🕒 <b>Approval pending.</b> You can play and collect coins now. Prizes can be claimed only after the admin approves your details.</div>
      )}
      {seva > 0 && (
        <form action={moveSeva}><button className="fx-btn gold">🪙 {seva} Seva coin fantasy me daalo</button></form>
      )}
      <section className="fx-box c">
        <h2>Coin history</h2>
        {log.length === 0 ? <p className="muted">No coins yet.</p> : log.map((l, i) => (
          <div className="fx-log" key={i}>
            <span>{coinLabel(l.reason, l.ref)}<small>{day(l.created_at)}</small></span>
            <b className={l.delta >= 0 ? 'p' : 'm'}>{l.delta >= 0 ? '+' : ''}{l.delta}</b>
          </div>
        ))}
      </section>
      <section className="fx-box g">
        <h2>My teams</h2>
        <p className="muted" style={{ margin: 0 }}>You have picked teams for {teams.length} match{teams.length === 1 ? '' : 'es'}.</p>
        <Link className="fx-btn" href="/fantasy" style={{ marginTop: '.7rem' }}>See matches</Link>
      </section>
      <form action={fantasyLogout}><button className="fx-btn line">Log out</button></form>
    </main>
  );
}
