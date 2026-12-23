import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import AcademyManage from '@/components/AcademyManage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Academy admin' };

export default async function AcademyAdmin({ searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <section className="vl-hero">
        <h1>Academy</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Batches, kids, attendance and skills</p>
      </section>
      <p style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        <Link href="/admin" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' }}>← Admin</Link>
        <Link href="/academy" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' }}>View public page</Link>
      </p>
      <AcademyManage sb={sb} base="/admin/academy" searchParams={searchParams} />
    </main>
  );
}
