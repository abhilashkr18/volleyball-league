import Link from 'next/link';

const STEPS = [
  ['details', 'Details'],
  ['teams', 'Teams'],
  ['players', 'Players'],
  ['matches', 'Matches'],
];

// Step bar for the competition setup pages: 1 Details → 2 Teams → 3 Players → 4 Matches.
export default function CompSteps({ cid, step }) {
  return (
    <nav aria-label="Setup steps" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '.4rem', margin: '0 0 1.2rem' }}>
      {STEPS.map(([slug, label], i) => {
        const n = i + 1;
        const here = n === step;
        const done = n < step;
        return (
          <Link key={slug} href={`/admin/competitions/${cid}/${slug}`} style={{
            textDecoration: 'none', textAlign: 'center', padding: '.55rem .2rem', borderRadius: 12,
            border: `2px solid ${here || done ? 'var(--or)' : 'var(--line)'}`,
            background: here ? 'var(--or)' : 'var(--panel)', color: here ? '#000' : 'var(--text)',
          }}>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{done ? '✓' : n}</div>
            <div style={{ fontSize: '.8rem', fontWeight: 600 }}>{label}</div>
          </Link>
        );
      })}
    </nav>
  );
}

export function NextStep({ href, label, note }) {
  return (
    <div className="panel" style={{ textAlign: 'center', marginTop: '1.5rem' }}>
      {note && <p className="muted" style={{ marginTop: 0 }}>{note}</p>}
      <Link className="btn" href={href} style={{ display: 'inline-block', fontSize: '1.1rem', padding: '.8rem 2rem' }}>{label}</Link>
    </div>
  );
}
