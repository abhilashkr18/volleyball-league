import Link from 'next/link';
import ThumbMaker from '@/components/ThumbMaker';

export const dynamic = 'force-dynamic';

export default function AdminPhotos() {
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Photo thumbnails</h1>
      <p className="muted">Site pe chhote gol photos ke liye poori badi photo download hoti hai, isse Supabase ka data zyada kharch hota hai. Ye button har photo ki chhoti copy (<b>thumbs/</b> folder mein) bana deta hai. Asli photos ko chhuta nahi. Naye players ya photos jodne ke baad ise ek baar dobara chala do.</p>
      <ThumbMaker base={process.env.NEXT_PUBLIC_SUPABASE_URL} />
    </main>
  );
}
