import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/lib/exams';
import { ICONS, Style, loadItems } from '@/lib/padhaiView';

export const dynamic = 'force-dynamic';

export default async function Field({ params }) {
  const c = CATEGORIES[Number(params.n)];
  if (!c) notFound();
  const all = (await loadItems()).filter((x) => x.category === c.name);
  const to = (exam) => `/padhai/list/all?${new URLSearchParams(exam ? { exam } : { field: params.n })}`;
  const row = (label, href, n, icon) => (
    <Link key={label} className="row" style={{ '--c': n ? '#22c55e' : '#475569' }} href={href}>
      <span className="ic">{icon}</span><span className="nm"><b>{label}</b><small>{n ? `${n} update${n > 1 ? 's' : ''}` : 'No updates yet'}</small></span><span className="num">›</span>
    </Link>
  );
  return (
    <main className="wrap pd">
      <Style />
      <h1>{ICONS[Number(params.n)]} {c.name}</h1>
      <p className="lead">{c.exams.length} exams in this field.</p>
      {row(`Everything in ${c.name}`, to(''), all.length, '📌')}
      {c.exams.map((e) => row(e, to(e), all.filter((x) => x.exam === e).length, '📘'))}
    </main>
  );
}
