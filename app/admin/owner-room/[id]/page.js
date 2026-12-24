import Link from 'next/link';
import { randomInt } from 'crypto';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function ctx(cid) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin');
  const { data: a } = await sb.from('gz_auctions').select('id,current_lot_id').eq('competition_id', cid).maybeSingle();
  if (!a) notFound();
  return { sb, a, aid: String(a.id) };
}

async function saveRoom(fd) {
  'use server';
  const cid = String(fd.get('cid'));
  const { sb, aid } = await ctx(cid);
  await sb.from('gz_owner_room').upsert({ auction_id: aid, is_on: fd.get('on') === '1', step: Math.max(1, Math.round(Number(fd.get('step')) || 100)) });
  revalidatePath(`/admin/owner-room/${cid}`);
}

async function newPins(fd) {
  'use server';
  const cid = String(fd.get('cid'));
  const only = String(fd.get('team') || '');
  const { sb, aid } = await ctx(cid);
  const [{ data: teams }, { data: regs }, { data: have }] = await Promise.all([
    sb.from('gz_auction_teams').select('team_id,owners,turn_pos').eq('auction_id', aid).order('turn_pos'),
    sb.from('gz_kpl_owners').select('owner_code,name,code').eq('competition_id', cid).eq('status', 'approved'),
    sb.from('gz_owner_access').select('team_id').eq('auction_id', aid),
  ]);
  const used = new Set((have || []).map((h) => h.team_id));
  for (const [i, t] of (teams || []).entries()) {
    const id = String(t.team_id);
    if (only ? id !== only : used.has(id)) continue;
    const o = t.owners?.[0];
    const r = (regs || []).find((x) => (o?.code && x.code === o.code) || (o && x.name === o.name));
    await sb.from('gz_owner_access').delete().eq('auction_id', aid).eq('team_id', id);
    await sb.from('gz_owner_access').insert({ auction_id: aid, team_id: id, uid: r?.owner_code || `TEAM-${i + 1}-${randomInt(10, 100)}`, pin: String(randomInt(100000, 1000000)) });
  }
  revalidatePath(`/admin/owner-room/${cid}`);
}

async function setBase(fd) {
  'use server';
  const cid = String(fd.get('cid'));
  const { sb, aid } = await ctx(cid);
  const base = Math.round(Number(fd.get('base')));
  if (base >= 0) await sb.from('gz_auction_lots').update({ base_price: base }).eq('id', String(fd.get('lot'))).eq('auction_id', aid).in('status', ['pending', 'live']).is('current_bid', null);
  revalidatePath(`/admin/owner-room/${cid}`);
  revalidatePath(`/auction/${cid}`);
}

export default async function OwnerRoomAdmin({ params }) {
  const { sb, a, aid } = await ctx(params.id);
  const [{ data: room }, { data: access }, { data: teams }, { data: lots }] = await Promise.all([
    sb.from('gz_owner_room').select('*').eq('auction_id', aid).maybeSingle(),
    sb.from('gz_owner_access').select('*').eq('auction_id', aid),
    sb.from('gz_auction_teams').select('team_id,owner_name,turn_pos,teams(name)').eq('auction_id', aid).order('turn_pos'),
    sb.from('gz_auction_lots').select('id,base_price,status,current_bid,foreign_name,players(full_name)').eq('auction_id', aid).in('status', ['pending', 'live']).order('created_at'),
  ]);
  const by = Object.fromEntries((access || []).map((x) => [x.team_id, x]));
  const card = { border: '1px solid #444', borderRadius: 12, padding: '.8rem', marginBottom: '1rem' };
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href={`/admin/auctions/${params.id}`}>← Control panel</Link></p>
      <h1>Owner room settings</h1>
      <form action={saveRoom} style={card}>
        <input type="hidden" name="cid" value={params.id} />
        <p><b>Owner boli abhi: {room?.is_on ? '🟢 ON' : '🔴 OFF'}</b></p>
        <label>Boli kitne se badhe (₹)</label>
        <input name="step" type="number" min="1" defaultValue={room?.step || 100} />
        <button name="on" value="1">ON + Save</button> <button name="on" value="0">OFF + Save</button>
      </form>
      <div style={card}>
        <form action={newPins}><input type="hidden" name="cid" value={params.id} /><button>Jinka PIN nahi, unka banao</button></form>
        <p><small>Login: /auction/{params.id}/owner</small></p>
        {(teams || []).map((t) => {
          const x = by[String(t.team_id)];
          return (
            <form key={String(t.team_id)} action={newPins} style={{ marginBottom: '.6rem' }}>
              <input type="hidden" name="cid" value={params.id} /><input type="hidden" name="team" value={String(t.team_id)} />
              <b>{t.teams?.name}</b> · {t.owner_name}<br />
              {x ? <span>UID: <b>{x.uid}</b> · PIN: <b>{x.pin}</b></span> : <span>PIN nahi bana</span>} <button>Naya PIN</button>
            </form>
          );
        })}
      </div>
      <h2>Base price badlo</h2>
      {(lots || []).filter((l) => l.current_bid == null).sort((x) => (x.id === a.current_lot_id ? -1 : 0)).map((l) => (
        <form key={l.id} action={setBase} style={{ display: 'flex', gap: '.4rem', alignItems: 'center', marginBottom: '.4rem' }}>
          <input type="hidden" name="cid" value={params.id} /><input type="hidden" name="lot" value={l.id} />
          <span style={{ flex: 1 }}>{l.status === 'live' ? '🔨 ' : ''}{l.players?.full_name || l.foreign_name}</span>
          <input name="base" type="number" min="0" defaultValue={l.base_price} style={{ width: '6rem' }} />
          <button>Save</button>
        </form>
      ))}
    </main>
  );
}
