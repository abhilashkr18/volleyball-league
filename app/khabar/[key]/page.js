import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchFeed, kindOf, pick } from '@/lib/khabar';
import { KH_CSS } from '@/components/KhabarStyles';
import { LangToggle, ShareBtn } from '@/components/KhabarClient';
import Card, { factLabel, Poster } from '@/components/KhabarCard';
import { T } from '@/lib/khabarUi';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  try {
    const feed = await fetchFeed(supabaseServer());
    const p = feed.find((x) => x.key === decodeURIComponent(params.key));
    if (!p) return { title: 'Kasigoda Khabar' };
    return { title: `${p.headline.en} | Kasigoda Khabar`, description: p.summary.en || undefined, openGraph: p.image ? { images: [p.image] } : undefined };
  } catch { return { title: 'Kasigoda Khabar' }; }
}

function Extra({ x, lang, t }) {
  if (!x) return null;
  if (x.type === 'kpl') {
    return (
      <>
        {x.teams?.length > 0 && (
          <section className="kh-box"><h3>{t.standings}</h3>
            <table><thead><tr><th>{t.team}</th><th>{t.pld}</th><th>{t.won}</th><th>{t.lost}</th><th>{t.pts}</th></tr></thead>
              <tbody>{x.teams.map((r) => <tr key={r.name}><td>{r.name}</td><td>{r.played ?? '-'}</td><td>{r.won ?? '-'}</td><td>{r.lost ?? '-'}</td><td>{r.points ?? '-'}</td></tr>)}</tbody></table>
          </section>
        )}
        {x.bat?.length > 0 && <section className="kh-box"><h3>{t.topbat}</h3><table><tbody>{x.bat.map((r) => <tr key={r.n}><td>{r.c ? <Link href={`/players/${r.c}`}>{r.n}</Link> : r.n}</td><td>{r.v}</td></tr>)}</tbody></table></section>}
        {x.bowl?.length > 0 && <section className="kh-box"><h3>{t.topbowl}</h3><table><tbody>{x.bowl.map((r) => <tr key={r.n}><td>{r.c ? <Link href={`/players/${r.c}`}>{r.n}</Link> : r.n}</td><td>{r.v}</td></tr>)}</tbody></table></section>}
      </>
    );
  }
  if (x.type === 'archive') return <div className="kh-btns"><Link className="go" href={`/archive/${x.no}`}>📖 {t.scorecard} (#{x.no})</Link></div>;
  return null;
}

export default async function Story({ params }) {
  const lang = cookies().get('gzlang')?.value === 'hi' ? 'hi' : 'en';
  const t = T[lang];
  const sb = supabaseServer();
  const key = decodeURIComponent(params.key);
  const [feed, { data: isAdmin }] = await Promise.all([fetchFeed(sb), sb.rpc('is_admin').then((r) => r, () => ({ data: false }))]);
  const i = feed.findIndex((x) => x.key === key);
  if (i < 0) notFound();
  const p = feed[i];
  const k = kindOf(p.kind);
  const prev = feed[i + 1] || null; // older
  const next = i > 0 ? feed[i - 1] : null; // newer
  const related = feed.filter((x) => x.key !== key && (x.sport === p.sport || x.kind === p.kind)).slice(0, 3);
  const paras = pick(p.body, lang).split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const date = pick(p.dateLabel, lang);
  return (
    <main className={`wrap kh ${lang}`}>
      <style dangerouslySetInnerHTML={{ __html: KH_CSS }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
        <Link className="kh-back" href="/khabar">{t.back}</Link>
        <LangToggle lang={lang} />
      </div>
      <article className="kh-art">
        <div className="sec">{k.icon} {pick(k, lang)}{p.sport ? ` · ${p.sport.toUpperCase()}` : ''}</div>
        <h1>{pick(p.headline, lang)}</h1>
        <div className="line">{t.desk} · Muri{date ? ` · ${date}` : ''}</div>
        {p.image ? <Avatar thumb="md" className="pic" src={p.image} alt="" /> : <div style={{ margin: '.2rem 0 .8rem' }}><Poster p={p} lang={lang} /></div>}
        {pick(p.summary, lang) && <p className="lead">{pick(p.summary, lang)}</p>}
        {p.hero.name && (
          <Link className="kh-hero" href={p.hero.code ? `/players/${p.hero.code}` : '#'}>
            <i>★ {t.hero}</i> {p.hero.name} <span>{pick(p.hero.line, lang)}</span>
          </Link>
        )}
        {p.facts.length > 0 && (
          <section className="kh-box"><h3>{t.facts}</h3>
            <table><tbody>{p.facts.map((f, n) => <tr key={n}><td>{factLabel(f.label, lang)}</td><td>{f.value}</td></tr>)}</tbody></table>
          </section>
        )}
        <div className={'txt' + (paras.length > 2 ? ' cols' : '')}>{paras.map((s, n) => <p key={n}>{s}</p>)}</div>
        {p.gallery.length > 0 && <div className="kh-gal">{p.gallery.map((g, n) => <a key={n} href={g} target="_blank" rel="noopener noreferrer"><Avatar thumb="md" src={g} alt="" /></a>)}</div>}
        <Extra x={p.extra} lang={lang} t={t} />
        {pick(p.note, lang) && <p style={{ font: 'italic .8rem Georgia,serif', color: '#4a4030' }}>{pick(p.note, lang)}</p>}
        <div className="kh-btns">
          {p.href && <Link className="go" href={p.href}>{t.open} →</Link>}
          <ShareBtn title={pick(p.headline, lang)} path={`/khabar/${p.key}`} label={t.share} copied={t.copied} />
          {isAdmin && <Link href={`/admin/khabar/${p.key}`}>{t.edit}</Link>}
        </div>
      </article>
      <div className="kh-pn">
        {prev ? <Link href={`/khabar/${prev.key}`}>{t.prev}<br /><small>{pick(prev.headline, lang).slice(0, 60)}</small></Link> : <span />}
        {next ? <Link href={`/khabar/${next.key}`} style={{ textAlign: 'right' }}>{t.next}<br /><small>{pick(next.headline, lang).slice(0, 60)}</small></Link> : <span />}
      </div>
      {related.length > 0 && <h2 style={{ margin: '1.2rem 0 .6rem' }}>{t.related}</h2>}
      {related.map((r) => <Card key={r.key} p={r} lang={lang} />)}
    </main>
  );
}
