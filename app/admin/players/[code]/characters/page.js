import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { CHARS, UNIVERSES, charById, resolveChars } from '@/lib/characters';

export const dynamic = 'force-dynamic';

async function saveChars(formData) {
  'use server';
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const code = String(formData.get('code'));
  const back = `/admin/players/${code}/characters`;
  const reset = formData.get('reset') === '1';
  const chars = [0, 1, 2].map((i) => { const v = String(formData.get(`c${i}`) || ''); return charById(v) ? v : ''; });
  const { data: old } = await sb.from('player_career').select('stats,card,is_estimate').eq('player_code', code).maybeSingle();
  const card = { ...(old?.card || {}) };
  if (reset || chars.every((c) => !c)) delete card.chars; else card.chars = chars;
  const bonus = Math.max(0, Math.min(1000000, Math.round(Number(formData.get('xp_bonus')) || 0)));
  if (bonus > 0) card.xp_bonus = bonus; else delete card.xp_bonus;
  const { error } = await sb.from('player_career').upsert(
    { player_code: code, stats: old?.stats || {}, is_estimate: old?.is_estimate ?? true, card },
    { onConflict: 'player_code' },
  );
  revalidatePath(`/players/${code}`);
  revalidatePath(`/players/${code}/character`);
  redirect(`${back}?${error ? 'error=1' : 'saved=1'}`);
}

export default async function EditChars({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('stats,other,archive,card').eq('player_code', code).maybeSingle();
  const cur = Array.isArray(c?.card?.chars) ? c.card.chars : [];
  const { data: as } = await sb.from('gz_player_chars').select('chars').eq('player_code', code).maybeSingle();
  const r = resolveChars(code, c, as?.chars);
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href={`/players/${code}`}>← Back to profile</Link> · <Link href="/admin/characters">Sab players</Link></p>
      <h1>🎭 Characters</h1>
      <p className="muted">{p.full_name} · {code}</p>
      {searchParams?.saved && <p className="panel">✅ Saved</p>}
      {searchParams?.error && <p className="err">Could not save. Please try again.</p>}
      <p className="panel">Abhi dikh raha: {r.chars.map((x) => `${x.e} ${x.name}${x.manual ? ' ★' : ' (auto)'}`).join(' · ')}</p>
      <form action={saveChars} className="panel">
        <input type="hidden" name="code" value={code} />
        {[0, 1, 2].map((i) => (
          <label key={i} style={{ display: 'block', marginBottom: '.7rem' }}>Character {i + 1}{i === 0 ? ' (main)' : ''}
            <select name={`c${i}`} defaultValue={cur[i] || ''}>
              <option value="">🤖 Auto (stats se)</option>
              {UNIVERSES.map((u) => (
                <optgroup key={u} label={u}>
                  {CHARS.filter((x) => x.uni === u).map((x) => <option key={x.id} value={x.id}>{x.e} {x.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        ))}
        <label style={{ display: 'block', marginBottom: '.7rem' }}>Bonus XP (khali = 0)
          <input type="number" name="xp_bonus" min="0" step="10" defaultValue={c?.card?.xp_bonus || ''} placeholder="jaise 500" />
        </label>
        <p style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}>
          <button type="submit">Save</button>
          <button type="submit" name="reset" value="1" className="ghost">Sab Auto karo</button>
        </p>
      </form>
    </main>
  );
}
