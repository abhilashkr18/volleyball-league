import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/lib/exams';
import { TABS, Style, loadItems, nice, daysLeft } from '@/lib/padhaiView';

export const dynamic = 'force-dynamic';

export default async function List({ params, searchParams }) {
  const tab = TABS.find((t) => t.k === params.tab);
  if (!tab && params.tab !== 'all') notFound();
  const exam = searchParams.exam || '';
  const field = searchParams.field !== undefined ? CATEGORIES[Number(searchParams.field)] : null;
  const items = (await loadItems())
    .filter((x) => (tab ? x.kind === tab.kind : true))
    .filter((x) => (exam ? x.exam === exam : field ? x.category === field.name : true))
    .sort((a, b) => (tab?.k === 'jobs' ? String(a.last_date || '9999').localeCompare(String(b.last_date || '9999')) : 0));
  return (
    <main className="wrap pd">
      <Style />
      <h1>{tab ? `${tab.icon} ${tab.name}` : `📌 ${exam || field?.name || 'Everything'}`}</h1>
      <p className="lead">{tab ? tab.sub : 'All updates for your choice.'}</p>
      {items.length === 0 && <div className="empty">Nothing here yet.<br />Please check back later.</div>}
      {items.map((x) => {
        const t = TABS.find((v) => v.kind === x.kind);
        const n = x.kind === 'form' && x.last_date ? daysLeft(x.last_date) : null;
        return (
          <Link key={x.id} className="row" style={{ '--c': n !== null && n <= 3 ? '#f87171' : t.c }} href={`/padhai/view/${x.id}`}>
            <span className="ic">{t.icon}</span>
            <span className="nm"><b>{x.title}</b><small>{[x.exam || x.category, n === null ? '' : n === 0 ? '⏳ Last day today' : `⏳ ${n} day${n > 1 ? 's' : ''} left · ${nice(x.last_date)}`].filter(Boolean).join(' · ')}</small></span>
            <span className="num">›</span>
          </Link>
        );
      })}
    </main>
  );
}
