import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function setStatus(fd) {
  'use server';
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin/owners');
  const status = String(fd.get('status'));
  const id = String(fd.get('id'));
  if (status === 'approved') {
    const { data: me } = await sb.from('gz_kpl_owners').select('competition_id').eq('id', id).maybeSingle();
    const { count } = await sb.from('gz_kpl_owners').select('id', { count: 'exact', head: true }).eq('competition_id', me?.competition_id).eq('status', 'approved').neq('id', id);
    if (count >= 5) redirect('/admin/owners?full=1');
  }
  await sb.from('gz_kpl_owners').update({ status }).eq('id', id);
  revalidatePath('/admin/owners');
}

export default async function Owners({ searchParams }) {
  const sb = supabaseServer();
  const { data: rows } = await sb.from('gz_kpl_owners').select('*').order('created_at', { ascending: false });
  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>👑 Team owners</h1>
      {searchParams.full && <p style={{ color: '#f87171' }}>5 owners pehle se approved hain.</p>}
      {(rows || []).length === 0 && <p className="muted">Abhi koi registration nahi.</p>}
      {(rows || []).map((r) => (
        <div key={r.id} style={{ border: '1px solid #444', borderRadius: 12, padding: '.8rem', marginBottom: '.8rem' }}>
          <b>{r.owner_code} · {r.name}</b> <small>({r.status})</small>
          <p style={{ margin: '.3rem 0' }}>{r.age} saal · {r.category === 'gzm' ? r.code : `Foreign · ${r.whatsapp} · ${r.address}`}</p>
          {r.co_name && <p style={{ margin: '.3rem 0' }}>Co-owner: {r.co_name}, {r.co_age} saal {r.co_code || ''} {r.co_whatsapp || ''}</p>}
          <p style={{ margin: '.3rem 0' }}>
            {[['Photo', r.photo_url], ['Co-owner photo', r.co_photo_url], ['Team logo', r.data?.team_logo]].filter(([, u]) => u).map(([l, u]) => <a key={l} href={u} target="_blank" rel="noopener noreferrer" style={{ marginRight: '1rem' }}>{l}</a>)}
          </p>
          <details><summary>Poori details</summary>
            {Object.entries(r.data || {}).filter(([k, v]) => v && k !== 'team_logo').map(([k, v]) => <div key={k}><small>{k.replace(/_/g, ' ')}:</small> {String(v)}</div>)}
          </details>
          <form action={setStatus} style={{ display: 'flex', gap: '.5rem', marginTop: '.5rem' }}>
            <input type="hidden" name="id" value={r.id} />
            <button name="status" value="approved">✅ Approve</button>
            <button name="status" value="rejected">❌ Reject</button>
          </form>
        </div>
      ))}
    </main>
  );
}
