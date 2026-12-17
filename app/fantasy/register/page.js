import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getMe, safeNext } from '@/lib/fantasyData';
import FantasyStyles from '@/components/FantasyStyles';
import FantasyBar from '@/components/FantasyBar';
import { RegisterForm } from '@/components/FantasyAuth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Register | Fantasy League' };

export default async function FantasyRegister({ searchParams }) {
  const me = await getMe(supabaseServer());
  if (me) redirect('/fantasy');
  return (
    <main className="wrap fx">
      <FantasyStyles />
      <FantasyBar me={null} />
      <section className="fx-hero fx-neon">
        <h1>Register</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>One account per person. Get 500 free coins when you join.</p>
      </section>
      <RegisterForm next={safeNext(searchParams && searchParams.next)} />
    </main>
  );
}
