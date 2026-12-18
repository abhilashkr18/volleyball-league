import Link from 'next/link';
import CharPacks from '@/components/CharPacks';
import { CHARS, tierOf } from '@/lib/characters';

export const metadata = { title: 'Character Packs | GZ Arena' };

export default function CharacterPacksPage() {
  const chars = CHARS.map((c) => ({ id: c.id, name: c.name, uni: c.uni, e: c.e, c1: c.c1, tier: tierOf(c) }));
  return (
    <main className="wrap" style={{ maxWidth: 1000 }}>
      <p><Link href="/arena">← GZ Arena</Link> · <Link href="/characters">🧬 Character Wall</Link></p>
      <CharPacks chars={chars} />
    </main>
  );
}
