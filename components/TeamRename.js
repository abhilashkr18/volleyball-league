import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Sirf naam badalta hai. Team ki ID wahi rehti hai, to squad, matches aur auction safe.
async function renameTeam(fd) {
  'use server';
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  const cid = String(fd.get('cid'));
  if (!ok) redirect(`/admin/tournament/${cid}?error=1`);
  const name = String(fd.get('name') || '').trim().slice(0, 40);
  if (name) await sb.from('teams').update({ name }).eq('id', String(fd.get('id'))).eq('competition_id', cid);
  revalidatePath(`/admin/tournament/${cid}`);
  revalidatePath(`/tournament/${cid}`);
  revalidatePath(`/auction/${cid}`);
}

export default function TeamRename({ cid, teams }) {
  return (
    <div className="ax-card">
      <h3>✏️ Team ka naam badlo</h3>
      {teams.map((t) => (
        <details key={t.id} style={{ borderTop: '1px solid rgba(255,255,255,.1)', padding: '.6rem 0' }}>
          <summary style={{ cursor: 'pointer' }}><b>{t.name}</b> ✏️</summary>
          <form action={renameTeam} style={{ display: 'flex', gap: '.5rem', marginTop: '.5rem' }}>
            <input type="hidden" name="cid" value={cid} /><input type="hidden" name="id" value={t.id} />
            <input name="name" defaultValue={t.name} required maxLength={40} aria-label="Naya naam" style={{ flex: 1 }} />
            <button type="submit">Save</button>
          </form>
        </details>
      ))}
    </div>
  );
}
