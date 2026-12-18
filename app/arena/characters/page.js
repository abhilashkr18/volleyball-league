import Link from 'next/link';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import CharPacks from '@/components/CharPacks';
import { CHARS, tierOf } from '@/lib/characters';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Character Packs | GZ Arena' };

export default async function CharacterPacksPage() {
  const sb = supabaseServer();
  const id = cookies().get('gz_arena')?.value || '';
  let init = { owned: {}, last: null, today: '', claimed: [], ok: true };
  if (id) {
    const { data, error } = await sb.rpc('char_album_get', { p_voter: id });
    if (error) init.ok = false; else if (data) init = { owned: data.owned || {}, last: data.last, today: data.today, claimed: data.claimed || [], ok: true };
  } else {
    const { error } = await sb.rpc('char_album_get', { p_voter: 'probe-probe-probe' });
    if (error) init.ok = false;
  }
  const chars = CHARS.map((c) => ({ id: c.id, name: c.name, uni: c.uni, e: c.e, c1: c.c1, tier: tierOf(c) }));
  return (
    <main className="wrap" style={{ maxWidth: 1000 }}>
      <p><Link href="/arena">← GZ Arena</Link> · <Link href="/characters">🧬 Character Wall</Link></p>
      {init.ok ? <CharPacks chars={chars} init={init} /> : <p className="panel">Character Packs abhi ready nahi hain. Admin: pehle 3_char_album.sql Supabase me run karo.</p>}
    </main>
  );
}
