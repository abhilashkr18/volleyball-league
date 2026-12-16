import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { kindOf, pick } from '@/lib/khabar';
import { FACT_HI } from '@/lib/khabarHindi';
import { POSTER } from '@/components/KhabarStyles';
import { ShareBtn } from '@/components/KhabarClient';
import { T } from '@/lib/khabarUi';

export const factLabel = (l, lang) => (lang === 'hi' ? FACT_HI[l] || l : l);

export function Poster({ p, lang }) {
  const [c1, c2, em] = POSTER[p.sport] || POSTER[''];
  return (
    <Link href={`/khabar/${p.key}`} className="kh-poster" style={{ '--c1': c1, '--c2': c2 }} aria-label={pick(p.headline, lang)}>
      <small>{kindOf(p.kind).icon} {pick(kindOf(p.kind), lang)}</small>
      <em aria-hidden="true">{em}</em>
      <span>{pick(p.headline, lang)}</span>
    </Link>
  );
}

export default function Card({ p, lang }) {
  const t = T[lang];
  const k = kindOf(p.kind);
  const label = pick(p.dateLabel, lang);
  return (
    <article className={'kh-card' + (p.pinned ? ' pin' : '')}>
      <div className="kh-hd">
        <span className="kh-av" aria-hidden="true">{k.icon}</span>
        <span><b>{t.title}</b><small>{label}</small></span>
        <span className="kh-kind">{pick(k, lang)}</span>
      </div>
      {p.image ? <Link href={`/khabar/${p.key}`}><Avatar thumb="md" className="kh-img" src={p.image} alt="" /></Link> : <Poster p={p} lang={lang} />}
      <div className="kh-bd">
        {p.image && <h2 className="kh-h"><Link href={`/khabar/${p.key}`}>{pick(p.headline, lang)}</Link></h2>}
        {p.hero.name && (
          <Link className="kh-hero" href={p.hero.code ? `/players/${p.hero.code}` : `/khabar/${p.key}`}>
            <i>★ {t.hero}</i> {p.hero.name} <span>{pick(p.hero.line, lang)}</span>
          </Link>
        )}
        {pick(p.summary, lang) && <p className="kh-sum">{pick(p.summary, lang)}</p>}
        {p.facts.length > 0 && <div className="kh-chipsf">{p.facts.slice(0, 3).map((f, i) => <span key={i}>{factLabel(f.label, lang)}: {f.value}</span>)}</div>}
      </div>
      {pick(p.note, lang) && <p className="kh-note">{pick(p.note, lang)}</p>}
      <div className="kh-act">
        <Link className="go" href={`/khabar/${p.key}`}>{t.read} →</Link>
        <ShareBtn title={pick(p.headline, lang)} path={`/khabar/${p.key}`} label={t.share} copied={t.copied} />
      </div>
    </article>
  );
}
