import Link from 'next/link';
import GzWinMeter from '@/components/GzWinMeter';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Win Probability | Ground Zero Muri' };

export default function GzWinPage({ params }) {
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href={`/matches/${params.id}`}>← Match page</Link></p>
      <h1 style={{ marginBottom: '.8rem' }}>Live Win Probability</h1>
      <GzWinMeter id={params.id} />
      <p className="muted" style={{ marginTop: '.9rem', fontSize: '.85rem' }}>Ye anuman ball-by-ball score se nikalta hai (run rate, bache wickets aur bachi gendon se). Har gend ke saath badalta rehta hai. Ye sirf maze ke liye hai, pakka nateeja nahi.</p>
    </main>
  );
}
