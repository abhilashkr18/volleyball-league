import Link from 'next/link';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchFeed, KINDS, SPORTS, pick } from '@/lib/khabar';
import { KH_CSS } from '@/components/KhabarStyles';
import { LangToggle, LoadMore } from '@/components/KhabarClient';
import Card from '@/components/KhabarCard';
import { T } from '@/lib/khabarUi';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kasigoda Khabar | Ground Zero Muri', description: 'The ground\'s own newspaper: every match, record and moment from Ground Zero Muri.' };

const STEP = 10;

export default async function Khabar({ searchParams }) {
  const lang = cookies().get('gzlang')?.value === 'hi' ? 'hi' : 'en';
  const t = T[lang];
  const sb = supabaseServer();
  const [feed, { data: news }, { data: isAdmin }] = await Promise.all([
    fetchFeed(sb),
    sb.from('news').select('title').order('created_at', { ascending: false }).limit(6).then((r) => r, () => ({ data: [] })),
    sb.rpc('is_admin').then((r) => r, () => ({ data: false })),
  ]);
  const sport = SPORTS[searchParams?.sport] ? searchParams.sport : '';
  const kind = KINDS[searchParams?.kind] ? searchParams.kind : '';
  const list = feed.filter((p) => (!sport || p.sport === sport) && (!kind || p.kind === kind));
  const n = Math.min(Math.max(Number(searchParams?.n) || STEP, STEP), 500);
  const shown = list.slice(0, n);
  const href = (s, k) => { const q = new URLSearchParams(); if (s) q.set('sport', s); if (k) q.set('kind', k); const x = q.toString(); return `/khabar${x ? `?${x}` : ''}`; };
  const today = new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const ticker = [...(news || []).map((x) => x.title), ...feed.slice(0, 4).map((p) => pick(p.headline, lang))].filter(Boolean);
  return (
    <main className={`wrap kh ${lang}`}>
      <style dangerouslySetInnerHTML={{ __html: KH_CSS }} />
      <header className="kh-mast">
        <div className="kh-top"><span>{today}</span><span>Muri · Jharkhand</span></div>
        <h1 className="kh-title">{lang === 'hi' ? <>कासीगोड़ा <b>खबर</b></> : <>Kasigoda <b>Khabar</b></>}</h1>
        <div className="kh-tag">{t.tag}</div>
        <LangToggle lang={lang} />
      </header>
      {ticker.length > 0 && <div className="kh-tick" aria-hidden="true"><span>{ticker.map((x, i) => <span key={i} style={{ animation: 'none', padding: 0, display: 'inline' }}><i>●</i>{x}</span>)}</span></div>}
      {isAdmin && <p style={{ textAlign: 'center' }}><Link className="btn btn-line" href="/admin/khabar">✏️ Manage stories</Link></p>}
      <nav className="kh-chips" aria-label="Sport">
        <Link className={!sport ? 'on' : ''} href={href('', kind)}>{t.allSports}</Link>
        {Object.entries(SPORTS).map(([k, v]) => <Link key={k} className={sport === k ? 'on' : ''} href={href(k, kind)}>{pick(v, lang)}</Link>)}
      </nav>
      <nav className="kh-chips" aria-label="Type">
        <Link className={!kind ? 'on' : ''} href={href(sport, '')}>{t.allKinds}</Link>
        {Object.entries(KINDS).map(([k, v]) => <Link key={k} className={kind === k ? 'on' : ''} href={href(sport, k)}>{v.icon} {pick(v, lang)}</Link>)}
      </nav>
      {shown.length === 0 && <div className="kh-empty">{t.empty}</div>}
      {shown.map((p) => <Card key={p.key} p={p} lang={lang} />)}
      <LoadMore n={shown.length} step={STEP} total={list.length} label={t.more} />
    </main>
  );
}
