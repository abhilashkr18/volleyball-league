import Link from 'next/link';
import { CATEGORIES } from '@/lib/exams';
import { ICONS, Style, loadItems } from '@/lib/padhaiView';

export const dynamic = 'force-dynamic';

export default async function Fields() {
  const all = await loadItems();
  return (
    <main className="wrap pd">
      <Style />
      <h1>🎯 Choose Your Field</h1>
      <p className="lead">Tap a field to see its exams.</p>
      {CATEGORIES.map((c, i) => {
        const n = all.filter((x) => x.category === c.name).length;
        return (
          <Link key={c.name} className="row" style={{ '--c': ['#22d3ee', '#a855f7', '#f59e0b', '#22c55e', '#ec4899'][i % 5] }} href={`/padhai/field/${i}`}>
            <span className="ic">{ICONS[i]}</span><span className="nm"><b>{c.name}</b><small>{c.exams.length} exams{n ? ` · ${n} new update${n > 1 ? 's' : ''}` : ''}</small></span><span className="num">›</span>
          </Link>
        );
      })}
    </main>
  );
}
