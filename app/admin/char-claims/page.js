import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function setClaim(fd) {
  'use server';
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const id = String(fd.get('id'));
  if (fd.get('do') === 'delete') await sb.from('gz_char_claims').delete().eq('id', id);
  else await sb.from('gz_char_claims').update({ status: fd.get('do') === 'pending' ? 'pending' : 'delivered' }).eq('id', id);
  revalidatePath('/admin/char-claims');
  redirect('/admin/char-claims');
}

const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default async function CharClaims() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const { data: claims, error } = await sb.from('gz_char_claims').select('*').order('id', { ascending: false }).limit(300);
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin/characters">← Characters</Link></p>
      <h1>🎁 Character Pack claims</h1>
      {error && <p className="err">Pehle 3_char_album.sql Supabase me run karo.</p>}
      {(claims || []).length === 0 && !error && <p className="muted">Abhi kisi ne claim nahi kiya.</p>}
      {(claims || []).map((c) => (
        <div className="panel" key={c.id}>
          <b>#{c.id} · {c.name}</b> {c.status === 'delivered' ? '✅ Delivered' : '⏳ Pending'}
          <p style={{ margin: '.3rem 0' }}>🏆 {c.milestone === 207 ? 'Poora album (207)' : `${c.milestone} characters`} · 📞 <a href={`tel:${c.phone}`}>{c.phone}</a></p>
          <p className="muted" style={{ margin: '0 0 .5rem' }}>{when(c.created_at)}</p>
          <form action={setClaim} style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            <input type="hidden" name="id" value={c.id} />
            {c.status === 'delivered' ? <button name="do" value="pending" type="submit">Mark pending</button> : <button name="do" value="delivered" type="submit">Mark delivered</button>}
            <button name="do" value="delete" type="submit" className="btn-line">Delete</button>
          </form>
        </div>
      ))}
    </main>
  );
}
