import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getMe, safeNext } from '@/lib/fantasyData';
import FantasyStyles from '@/components/FantasyStyles';
import FantasyBar from '@/components/FantasyBar';
import { LoginForm } from '@/components/FantasyAuth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Log in | Fantasy League' };

export default async function FantasyLogin({ searchParams }) {
  const me = await getMe(supabaseServer());
  if (me) redirect('/fantasy');
  return (
    <main className="wrap fx">
      <FantasyStyles />
      <FantasyBar me={null} />
      <section className="fx-hero fx-neon">
        <h1>Log in</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Welcome back. Your team and coins are waiting.</p>
      </section>
      <LoginForm next={safeNext(searchParams && searchParams.next)} />
    </main>
  );
}
