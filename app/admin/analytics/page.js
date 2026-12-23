import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import AnalyticsTools from '@/components/AnalyticsTools';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Analytics | Ground Zero Muri' };

const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const num = (v) => n(v).toLocaleString('en-IN');
const vw = (v) => `${num(v)} view${n(v) === 1 ? '' : 's'}`;
const hr = (h) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;
const day = (d) => { try { return new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch { return String(d); } };
const css = `
.an-bars{display:flex;align-items:flex-end;gap:2px;height:110px;margin:.4rem 0}
.an-bars i{flex:1;min-width:2px;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#38BDF8,#818CF8)}
.an-bars.h i{background:linear-gradient(180deg,#F472B6,#FB923C)}
.an-bars i.top{background:linear-gradient(180deg,#FDE047,#F59E0B)}
.an-axis{display:flex;justify-content:space-between;font-size:.72rem;color:#9DB2CF}
.an-kpis{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin-bottom:1rem}
.an-kpi{border-radius:18px;padding:.8rem;text-align:center;background:rgba(8,14,26,.74);border:2px solid rgba(255,255,255,.14);border-bottom-width:5px}
.an-kpi b{display:block;font-size:1.9rem;line-height:1.1;color:#7DD3FC}.an-kpi small{color:#9DB2CF;text-transform:uppercase;letter-spacing:.05em;font-size:.7rem}
.an-row{position:relative;display:flex;justify-content:space-between;gap:.6rem;padding:.45rem .5rem;margin-bottom:.3rem;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.05);font-size:.92rem}
.an-row>i{position:absolute;inset:0 auto 0 0;background:rgba(56,189,248,.22)}
.an-row>span{position:relative;word-break:break-all}
.an-row>b{position:relative;white-space:nowrap}
.an-chip{display:inline-block;padding:.2rem .6rem;border-radius:999px;margin:0 .3rem .3rem 0;font-weight:800;text-decoration:none;border:2px solid rgba(255,255,255,.3);color:#EAF2FF}
.an-chip.on{border-color:#38bdf8;background:rgba(56,189,248,.2)}
.an-stack{display:flex;height:22px;border-radius:11px;overflow:hidden;margin:.4rem 0}
@media print{
  body{background:#fff!important;color:#000!important}
  header,footer,nav,.an-noprint{display:none!important}
  .vl,.vl *{color:#000!important;text-shadow:none!important}
  .vl-hero,.vl-box,.an-kpi{background:#fff!important;border-color:#999!important;box-shadow:none!important}
  .vl-hero:before{display:none}
  .an-row{background:#f1f5f9!important}
}
`;

function Bars({ list, valueKey, labelOf, cls }) {
  const max = Math.max(1, ...list.map((x) => n(x[valueKey])));
  const peak = list.reduce((m, x, i) => (n(x[valueKey]) > n(list[m]?.[valueKey]) ? i : m), 0);
  return (
    <div className={`an-bars ${cls || ''}`} role="img" aria-label="bar chart">
      {list.map((x, i) => <i key={i} title={`${labelOf(x)}: ${num(x[valueKey])}`} className={n(x[valueKey]) > 0 && i === peak ? 'top' : ''} style={{ height: `${Math.max(2, Math.round((n(x[valueKey]) / max) * 100))}%` }} />)}
    </div>
  );
}

function Rows({ list, label, value, valueText, empty }) {
  if (!list.length) return <p className="muted" style={{ margin: 0 }}>{empty || 'No data yet.'}</p>;
  const max = Math.max(1, ...list.map((x) => n(value(x))));
  return list.map((x, i) => (
    <div key={i} className="an-row"><i style={{ width: `${Math.round((n(value(x)) / max) * 100)}%` }} /><span>{label(x)}</span><b>{valueText ? valueText(x) : num(value(x))}</b></div>
  ));
}

export default async function Analytics({ searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const days = [7, 30, 90].includes(Number(searchParams?.d)) ? Number(searchParams.d) : 30;
  const { data, error } = await sb.rpc('gz_stats', { p_days: days });
  const s = data && typeof data === 'object' ? data : null;
  const series = Array.isArray(s?.series) ? s.series : [];
  const hours = Array.isArray(s?.hours) ? s.hours : [];
  const pages = Array.isArray(s?.pages) ? s.pages : [];
  const khabar = Array.isArray(s?.khabar) ? s.khabar : [];
  const cities = Array.isArray(s?.cities) ? s.cities : [];
  const devices = Array.isArray(s?.devices) ? s.devices : [];
  const refs = Array.isArray(s?.refs) ? s.refs : [];
  const views = n(s?.views), visitors = n(s?.visitors);
  const devTotal = devices.reduce((t, x) => t + n(x.u), 0);
  const pct = (k) => (devTotal ? Math.round((n(devices.find((x) => x.k === k)?.u) / devTotal) * 100) : 0);
  const peak = hours.reduce((m, x) => (n(x.v) > n(m?.v) ? x : m), null);
  const topCity = cities.find((c) => c.city !== 'Unknown');
  const cityCount = new Set(cities.filter((c) => c.city !== 'Unknown').map((c) => c.city)).size;
  const retPct = visitors ? Math.round((n(s?.returning) / visitors) * 100) : 0;
  const colors = { mobile: '#38BDF8', desktop: '#F472B6', tablet: '#FDE047' };

  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <style>{css}</style>
      <section className="vl-hero">
        <h1>Analytics</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Who visits Ground Zero Muri, from where and when. Last {days} days.</p>
      </section>
      <p className="an-noprint" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <Link href="/admin" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' }}>← Admin</Link>
        {[7, 30, 90].map((d) => <Link key={d} href={`/admin/analytics?d=${d}`} className={`an-chip${d === days ? ' on' : ''}`}>{d} days</Link>)}
      </p>
      <AnalyticsTools />

      {error || !s ? (
        <div className="vl-msg bad">Could not load the numbers. Run the Analytics SQL in Supabase first, and make sure you are signed in as admin.</div>
      ) : (
        <>
          <section className="vl-box b">
            <h3>📄 Summary for sponsors</h3>
            {views === 0 ? <p style={{ margin: 0 }}>No visits counted yet. Counting starts when the site is updated; numbers fill in day by day.</p> : (
              <p style={{ margin: 0, lineHeight: 1.6 }}>
                In the last <b>{days} days</b>, Ground Zero Muri had <b>{num(views)} page views</b> from <b>{num(visitors)} visitors</b>
                {cityCount ? <> in <b>{cityCount} {cityCount === 1 ? 'city' : 'cities'}</b>{topCity ? <>, mostly from <b>{topCity.city}</b></> : null}</> : null}.
                {' '}<b>{pct('mobile')}%</b> of visitors use a phone.{retPct ? <> <b>{retPct}%</b> came back on more than one day.</> : null}
                {peak && n(peak.v) > 0 ? <> The busiest time is <b>{hr(peak.h)} to {hr((peak.h + 1) % 24)}</b>.</> : null}
              </p>
            )}
          </section>

          <div className="an-kpis">
            <div className="an-kpi"><b>{num(views)}</b><small>Page views</small></div>
            <div className="an-kpi"><b>{num(visitors)}</b><small>Visitors</small></div>
            <div className="an-kpi"><b>{num(s.today_visitors)}</b><small>Visitors today</small></div>
            <div className="an-kpi"><b>{retPct}%</b><small>Came back</small></div>
          </div>

          <section className="vl-box g">
            <h3>📈 Visitors per day</h3>
            <Bars list={series} valueKey="u" labelOf={(x) => day(x.d)} />
            <div className="an-axis"><span>{series[0] ? day(series[0].d) : ''}</span><span>{series.length ? day(series[series.length - 1].d) : ''}</span></div>
          </section>

          <section className="vl-box y">
            <h3>🕗 Busy hours (India time)</h3>
            <Bars list={hours} valueKey="v" labelOf={(x) => hr(x.h)} cls="h" />
            <div className="an-axis"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div>
          </section>

          <section className="vl-box p">
            <h3>🔥 Top pages</h3>
            <Rows list={pages} label={(x) => x.path} value={(x) => x.v} valueText={(x) => vw(x.v)} />
          </section>

          <section className="vl-box b">
            <h3>📰 Khabar stories that worked</h3>
            <Rows list={khabar} label={(x) => x.path} value={(x) => x.v} valueText={(x) => `${vw(x.v)} · ${num(x.u)} ${n(x.u) === 1 ? 'person' : 'people'}`} empty="No Khabar story page was opened yet." />
          </section>

          <section className="vl-box g">
            <h3>📍 Cities</h3>
            <Rows list={cities} label={(x) => `${x.city}${x.region ? ', ' + x.region : ''}`} value={(x) => x.u} valueText={(x) => `${num(x.u)} ${n(x.u) === 1 ? 'person' : 'people'}`} />
            <p className="muted" style={{ margin: '.5rem 0 0', fontSize: '.8rem' }}>City comes from the visitor's network, so it can be a nearby town.</p>
          </section>

          <section className="vl-box y">
            <h3>📱 Devices</h3>
            {devTotal === 0 ? <p className="muted" style={{ margin: 0 }}>No data yet.</p> : (
              <>
                <div className="an-stack">{devices.map((x) => <i key={x.k} style={{ width: `${(n(x.u) / devTotal) * 100}%`, background: colors[x.k] || '#888' }} />)}</div>
                {devices.map((x) => <span key={x.k} style={{ marginRight: '1rem', fontWeight: 800 }}><span style={{ color: colors[x.k] }}>●</span> {x.k} {pct(x.k)}%</span>)}
              </>
            )}
          </section>

          <section className="vl-box p">
            <h3>🔗 Where visitors came from</h3>
            <Rows list={refs} label={(x) => x.ref} value={(x) => x.u} valueText={(x) => `${num(x.u)} ${n(x.u) === 1 ? 'person' : 'people'}`} empty="Most visitors typed the address or opened a saved link. Links from Instagram, YouTube or Google will show here." />
          </section>
        </>
      )}
      <p className="muted an-noprint" style={{ fontSize: '.8rem' }}>Privacy: no IP address, name or phone number is saved. A visitor is a random code kept on their phone, so someone using two phones counts as two.</p>
    </main>
  );
}
