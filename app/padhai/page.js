import Link from 'next/link';
import { TABS, Style, loadItems } from '@/lib/padhaiView';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Padhai Corner | Ground Zero Muri' };

export default async function Padhai() {
  const all = await loadItems();
  return (
    <main className="wrap pd">
      <Style />
      <h1>📚 Padhai Corner</h1>
      <p className="lead">Jobs, exams, papers and guidance for our village.</p>
      <Link className="row" style={{ '--c': '#06b6d4' }} href="/padhai/fields">
        <span className="ic">🎯</span><span className="nm"><b>Choose Your Field</b><small>UPSC, Railway, Police, Army and more</small></span><span className="num">›</span>
      </Link>
      {TABS.map((t) => {
        const n = all.filter((x) => x.kind === t.kind).length;
        return (
          <Link key={t.k} className={`row${t.k === 'jobs' && n ? ' blink' : ''}`} style={{ '--c': t.c }} href={`/padhai/list/${t.k}`}>
            <span className="ic">{t.icon}</span><span className="nm"><b>{t.name}</b><small>{t.sub}</small></span><span className="num">{n}</span>
          </Link>
        );
      })}
    </main>
  );
}
