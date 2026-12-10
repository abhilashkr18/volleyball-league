import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { getArenaPlayers } from '@/lib/arena';
import GiftForm from '@/components/GiftForm';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const done = (err, msg) => {
  revalidatePath('/arena/packs');
  redirect('/admin/arena' + (err ? `?error=${encodeURIComponent(err)}` : `?saved=${encodeURIComponent(msg || '1')}`));
};

async function refreshCards() {
  'use server';
  const sb = await guard();
  const players = await getArenaPlayers(sb);
  const rows = players.map((p) => ({ player_code: p.code, rar: p.rar }));
  if (rows.length < 3) done('Kam se kam 3 players chahiye.');
  const { error } = await sb.from('arena_rarity').upsert(rows, { onConflict: 'player_code' });
  if (error) done('Cards save nahi hue. Pehle arena.sql Supabase mein run karo.');
  const { data: have } = await sb.from('arena_rarity').select('player_code');
  const keep = new Set(rows.map((r) => r.player_code));
  const gone = (have || []).map((r) => r.player_code).filter((c) => !keep.has(c));
  if (gone.length) await sb.from('arena_rarity').delete().in('player_code', gone);
  done(null, `${rows.length} cards ready`);
}

async function addGift(fd) {
  'use server';
  const sb = await guard();
  let image_url = null;
  const img = fd.get('image');
  if (img && img.size > 0) {
    if (img.size > 3.5 * 1024 * 1024) done('Photo 3.5 MB se chhoti honi chahiye.');
    const ext = (img.name.split('.').pop() || 'jpg').toLowerCase();
    const path = `arena/${Date.now()}.${ext}`;
    const up = await sb.storage.from('media').upload(path, img, { contentType: img.type });
    if (up.error) done('Photo upload nahi hui. Chhoti photo try karo.');
    image_url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  }
  const mw = Number(fd.get('max_winners'));
  const { error } = await sb.from('arena_gifts').insert({
    title: String(fd.get('title') || '').trim(), description: String(fd.get('description') || '').trim() || null,
    max_winners: mw > 0 ? Math.floor(mw) : null, image_url, active: true,
  });
  done(error ? 'Gift save nahi hua. Pehle arena.sql run karo.' : null, 'Gift added');
}
async function saveGift(fd) {
  'use server';
  const sb = await guard();
  const mw = Number(fd.get('max_winners'));
  const { error } = await sb.from('arena_gifts').update({
    title: String(fd.get('title') || '').trim(), description: String(fd.get('description') || '').trim() || null,
    max_winners: mw > 0 ? Math.floor(mw) : null, active: fd.get('active') === 'on',
  }).eq('id', String(fd.get('id')));
  done(error ? 'Save nahi hua.' : null, 'Saved');
}
async function deleteGift(fd) {
  'use server';
  const sb = await guard();
  await sb.from('arena_gifts').delete().eq('id', String(fd.get('id')));
  done(null, 'Gift deleted');
}
async function setClaim(fd) {
  'use server';
  const sb = await guard();
  const id = String(fd.get('id'));
  if (fd.get('do') === 'delete') await sb.from('arena_claims').delete().eq('id', id);
  else await sb.from('arena_claims').update({ status: fd.get('do') === 'pending' ? 'pending' : 'delivered' }).eq('id', id);
  done(null, 'Updated');
}

const box = { width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' };
const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default async function AdminArena({ searchParams }) {
  const sb = await guard();
  const [{ data: rar, error: e1 }, { data: gifts }, { data: claims }, { count: voters }] = await Promise.all([
    sb.from('arena_rarity').select('rar'),
    sb.from('arena_gifts').select('*').order('id', { ascending: false }),
    sb.from('arena_claims').select('*').order('id', { ascending: false }),
    sb.from('players').select('player_code', { count: 'exact', head: true }),
  ]);
  const mix = { icon: 0, gold: 0, silver: 0, bronze: 0 };
  (rar || []).forEach((r) => { mix[r.rar]++; });
  const giftName = Object.fromEntries((gifts || []).map((g) => [g.id, g.title]));
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/arena/packs">Card Packs page</Link></p>
      <h1>GZ Arena</h1>
      {searchParams?.saved && <div className="warn">Done: {searchParams.saved}</div>}
      {searchParams?.error && <div className="err">{searchParams.error}</div>}
      {e1 && <div className="err">Pehle arena.sql file Supabase SQL Editor mein run karo.</div>}

      <div className="panel">
        <h3>Cards</h3>
        <p>Abhi album mein <b>{(rar || []).length}</b> cards hain (Icon {mix.icon}, Gold {mix.gold}, Silver {mix.silver}, Bronze {mix.bronze}). Registered players: {voters ?? '-'}.</p>
        <p className="muted">Pehli baar aur jab bhi naye players judein ya stats badlein, "Refresh cards" dabao. Naye player judne par purane collectors ko wo naya card bhi chahiye hoga.</p>
        <form action={refreshCards}><button type="submit">Refresh cards</button></form>
      </div>

      <GiftForm action={addGift} />

      <h3>Gifts</h3>
      {(gifts || []).length === 0 && <p className="muted">Abhi koi gift nahi hai.</p>}
      {(gifts || []).map((g) => (
        <div className="panel" key={g.id}>
          {g.image_url && <img src={g.image_url} alt="" style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 10 }} />}
          <form action={saveGift}>
            <input type="hidden" name="id" value={g.id} />
            <label>Gift ka naam</label><input name="title" defaultValue={g.title} required />
            <label>Description</label><textarea name="description" rows={2} defaultValue={g.description || ''} style={box} />
            <label>Max winners (khali = no limit)</label><input name="max_winners" type="number" min="1" defaultValue={g.max_winners || ''} />
            <label><input type="checkbox" name="active" defaultChecked={g.active} style={{ width: 'auto' }} /> Active (site par dikhe)</label>
            <p className="muted">{(claims || []).filter((c) => c.gift_id === g.id).length} claims</p>
            <p><button type="submit">Save</button></p>
          </form>
          <form action={deleteGift}><input type="hidden" name="id" value={g.id} /><button className="btn-line">Delete gift (claims bhi hat jayenge)</button></form>
        </div>
      ))}

      <h3>Claims ({(claims || []).length})</h3>
      {(claims || []).length === 0 && <p className="muted">Abhi kisi ne claim nahi kiya.</p>}
      {(claims || []).map((c) => (
        <div className="panel" key={c.id}>
          <b>#{c.id} · {c.name}</b> {c.status === 'delivered' ? '✅ Delivered' : '⏳ Pending'}
          <p style={{ margin: '.3rem 0' }}>🎁 {giftName[c.gift_id] || 'Gift'} · 📞 <a href={`tel:${c.phone}`}>{c.phone}</a>{c.player_code ? ` · ${c.player_code}` : ''}</p>
          <p className="muted" style={{ margin: '0 0 .5rem' }}>{when(c.created_at)}</p>
          <form action={setClaim} style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            <input type="hidden" name="id" value={c.id} />
            {c.status === 'delivered'
              ? <button name="do" value="pending" type="submit">Mark pending</button>
              : <button name="do" value="delivered" type="submit">Mark delivered</button>}
            <button name="do" value="delete" type="submit" className="btn-line">Delete</button>
          </form>
        </div>
      ))}
    </main>
  );
}
