import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Club Fund | Ground Zero Muri' };

const inr = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
const dshort = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const CSS = `
.fd{--g:#22E58B;--r:#FF4D6D;--b:#38BDF8;--y:#F5B820}
.fd-hero{position:relative;overflow:hidden;text-align:center;padding:2.6rem 1rem 2.2rem;border-radius:28px;margin-bottom:1.3rem;border:2px solid rgba(34,229,139,.55);border-bottom:6px solid #0f7a4a;background:radial-gradient(circle at 10% 0,rgba(34,229,139,.38),transparent 52%),radial-gradient(circle at 95% 100%,rgba(56,189,248,.3),transparent 50%),linear-gradient(115deg,transparent 62%,rgba(245,184,32,.18) 62% 65%,transparent 65%),#04100c;box-shadow:0 24px 50px -16px rgba(0,0,0,.85),0 0 40px rgba(34,229,139,.2)}
.fd-hero:after{content:"₹";position:absolute;right:4%;top:-4%;font-size:11rem;font-family:var(--font-head),Impact,sans-serif;color:#fff;opacity:.06;transform:rotate(12deg)}
.fd-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.5rem;transform:rotate(-3deg);display:inline-block}
.fd-hero h1{font-size:clamp(2.4rem,10vw,4.4rem);line-height:.95;margin:.2rem 0 .4rem;font-style:italic;color:#fff;background:none;-webkit-text-fill-color:#fff;text-shadow:1px 1px 0 #d1fae5,2px 2px 0 #6ee7b7,3px 3px 0 #059669,4px 4px 0 #065f46,5px 5px 0 #022c22,6px 12px 18px rgba(0,0,0,.7)}
.fd-bal small{display:block;letter-spacing:.35em;font-weight:800;font-size:.72rem;color:#9fe9c6;margin-top:.8rem}
.fd-bal b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(3.4rem,17vw,6.4rem);line-height:1;color:#fff;text-shadow:0 1px 0 #d1fae5,0 2px 0 #86efac,0 3px 0 #22c55e,0 4px 0 #15803d,0 5px 0 #14532d,0 6px 0 #052e16,0 18px 30px rgba(0,0,0,.65),0 0 40px rgba(34,229,139,.5)}
.fd-chips{display:flex;justify-content:center;gap:.5rem;margin-top:1.2rem}
.fd-chips>div{flex:1;min-width:0;max-width:170px;padding:.6rem .35rem;border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1.5px solid rgba(255,255,255,.25);border-bottom:4px solid rgba(0,0,0,.45);backdrop-filter:blur(8px)}
.fd-chips b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:clamp(1.1rem,5.2vw,1.9rem);font-weight:400;line-height:1.05}
.fd-chips small{color:#cfd8d3;text-transform:uppercase;letter-spacing:.12em;font-size:.68rem;font-weight:700}
.fd-box{margin:1.1rem 0;padding:1.1rem 1.1rem 1.2rem;border-radius:22px;border:1.5px solid rgba(255,255,255,.14);border-bottom:5px solid rgba(0,0,0,.5);background:linear-gradient(160deg,#10171a,#08090b);box-shadow:0 18px 30px -14px rgba(0,0,0,.85)}
.fd-box h2{font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.06em;text-transform:uppercase;font-size:1.5rem;margin:0 0 .7rem;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.6)}
.fd-goal h2 span{color:var(--y)}
.fd-bar{position:relative;height:30px;border-radius:999px;background:#000;border:2px solid #1f2a26;overflow:hidden;box-shadow:inset 0 4px 10px rgba(0,0,0,.8)}
.fd-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(180deg,#7CFFC0,#22E58B 45%,#0f9a5c);box-shadow:0 0 22px rgba(34,229,139,.7),inset 0 3px 0 rgba(255,255,255,.4);animation:fdg 1.6s cubic-bezier(.2,1,.3,1)}
@keyframes fdg{from{width:0!important}}
.fd-bar em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-weight:900;color:#fff;text-shadow:0 1px 3px #000,0 0 6px #000;font-size:.95rem}
.fd-gl{display:flex;justify-content:space-between;margin-top:.5rem;color:#b9c4bf;font-size:.9rem;flex-wrap:wrap;gap:.3rem}
.fd-chart{display:flex;align-items:flex-end;gap:.5rem;height:170px;padding-top:.5rem}
.fd-m{flex:1;display:flex;flex-direction:column;align-items:center;gap:.35rem;min-width:0}
.fd-pair{height:140px;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:4px}
.fd-pair i{display:block;width:42%;max-width:26px;border-radius:7px 7px 2px 2px;min-height:3px}
.fd-pair i.in{background:linear-gradient(180deg,#7CFFC0,#16a362);box-shadow:0 0 14px rgba(34,229,139,.4)}
.fd-pair i.out{background:linear-gradient(180deg,#FF8FA3,#c8274a);box-shadow:0 0 14px rgba(255,77,109,.35)}
.fd-m small{font-size:.68rem;color:#aab5b0;font-weight:700;letter-spacing:.05em}
.fd-leg{display:flex;gap:1rem;font-size:.78rem;color:#b9c4bf;margin-top:.4rem}
.fd-leg b{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
.fd-two{display:grid;gap:1rem;grid-template-columns:1fr}
@media(min-width:760px){.fd-two{grid-template-columns:1fr 1fr}}
.fd-top{display:flex;align-items:center;gap:.7rem;padding:.55rem .2rem;border-bottom:1px dashed rgba(255,255,255,.1)}
.fd-top:last-child{border:0}
.fd-rk{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-family:var(--font-head),Impact,sans-serif;font-size:1.05rem;background:#1b1b1f;border:2px solid #3a3a42;color:#ddd}
.fd-top:nth-of-type(1) .fd-rk{background:linear-gradient(180deg,#FFE27A,#F5B820);color:#1a1200;border-color:#fff3b0;box-shadow:0 0 14px rgba(245,184,32,.6)}
.fd-top:nth-of-type(2) .fd-rk{background:linear-gradient(180deg,#f2f2f5,#a9a9b4);color:#111;border-color:#fff}
.fd-top:nth-of-type(3) .fd-rk{background:linear-gradient(180deg,#f0b27a,#b8692a);color:#111;border-color:#ffd9b3}
.fd-top span{flex:1;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fd-top b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.03em;font-size:1.15rem;color:var(--g)}
.fd-cat{margin:.55rem 0}
.fd-cat div{display:flex;justify-content:space-between;font-weight:700;font-size:.92rem;margin-bottom:3px}
.fd-cat i{display:block;height:9px;border-radius:99px;background:linear-gradient(90deg,#FF8FA3,#c8274a)}
.fd-tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin:.2rem 0 .8rem}
.fd-tabs a{padding:.45rem 1.1rem;border-radius:12px;font-family:var(--font-head),Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;color:var(--c);border:2px solid var(--c);border-bottom-width:4px;background:#0c0d0f}
.fd-tabs a.on{background:var(--c);color:#06110c;box-shadow:0 0 18px var(--c)}
.fd-row{display:flex;gap:.8rem;align-items:center;padding:.7rem .2rem;border-bottom:1px solid rgba(255,255,255,.08)}
.fd-row:last-child{border:0}
.fd-ic{width:42px;height:42px;border-radius:14px;flex:none;display:grid;place-items:center;font-size:1.3rem;font-weight:900}
.fd-ic.in{background:rgba(34,229,139,.16);color:var(--g);border:1.5px solid rgba(34,229,139,.5)}
.fd-ic.out{background:rgba(255,77,109,.16);color:var(--r);border:1.5px solid rgba(255,77,109,.5)}
.fd-w{flex:1;min-width:0}
.fd-w b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fd-w small{color:#9aa5a0}
.fd-amt{font-family:var(--font-head),Impact,sans-serif;font-size:1.25rem;letter-spacing:.03em;white-space:nowrap}
.fd-amt.in{color:var(--g)}.fd-amt.out{color:var(--r)}
.fd-more{display:block;text-align:center;margin-top:.8rem;padding:.6rem;border-radius:12px;border:2px solid var(--b);color:var(--b);text-decoration:none;font-weight:800;letter-spacing:.06em}
.fd-adm{display:inline-block;margin-top:1rem;padding:.5rem 1.1rem;border-radius:999px;background:linear-gradient(180deg,#7CFFC0,#22E58B);color:#05150d;font-weight:800;text-decoration:none;box-shadow:0 4px 0 #0f7a4a}
`;

export default async function FundPage({ searchParams }) {
  const sb = supabaseServer();
  const [{ data: rows, error }, { data: goals }, { data: isAdmin }] = await Promise.all([
    sb.from('fund_entries').select('*').order('entry_date', { ascending: false }).order('id', { ascending: false }),
    sb.from('fund_goals').select('*').eq('active', true).order('id', { ascending: false }).limit(1),
    sb.rpc('is_admin'),
  ]);
  const all = rows || [];
  const totIn = all.filter((r) => r.kind === 'in').reduce((a, r) => a + Number(r.amount), 0);
  const totOut = all.filter((r) => r.kind === 'out').reduce((a, r) => a + Number(r.amount), 0);
  const balance = totIn - totOut;
  const goal = (goals || [])[0];
  const pct = goal ? Math.max(0, Math.min(100, (balance / Number(goal.target)) * 100)) : 0;

  // last 6 months
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('en-IN', { month: 'short' }), in: 0, out: 0 };
  });
  all.forEach((r) => { const m = months.find((x) => x.key === String(r.entry_date).slice(0, 7)); if (m) m[r.kind] += Number(r.amount); });
  const maxM = Math.max(1, ...months.flatMap((m) => [m.in, m.out]));

  // top contributors and spending split
  const by = {};
  all.filter((r) => r.kind === 'in' && r.person && !/^anonymous$/i.test(r.person.trim())).forEach((r) => { const k = r.person.trim(); by[k] = (by[k] || 0) + Number(r.amount); });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const cats = {};
  all.filter((r) => r.kind === 'out').forEach((r) => { const k = (r.category || 'Other').trim() || 'Other'; cats[k] = (cats[k] || 0) + Number(r.amount); });
  const catList = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxC = Math.max(1, ...catList.map((c) => c[1]));

  const tab = searchParams?.t === 'in' || searchParams?.t === 'out' ? searchParams.t : 'all';
  const shown = all.filter((r) => tab === 'all' || r.kind === tab);
  const list = searchParams?.all ? shown : shown.slice(0, 20);
  const href = (t, extra = '') => `/fund${t === 'all' ? '' : `?t=${t}`}${extra ? (t === 'all' ? '?' : '&') + extra : ''}`;

  return (
    <main className="wrap fd">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="fd-hero">
        <div className="fd-script">Poora hisaab, sabke saamne</div>
        <h1>Club Fund</h1>
        <div className="fd-bal"><small>CURRENT BALANCE</small><b>{inr(balance)}</b></div>
        <div className="fd-chips">
          <div><b style={{ color: '#22E58B' }}>{inr(totIn)}</b><small>Collected</small></div>
          <div><b style={{ color: '#FF4D6D' }}>{inr(totOut)}</b><small>Spent</small></div>
          <div><b style={{ color: '#38BDF8' }}>{all.length}</b><small>Entries</small></div>
        </div>
        {isAdmin && <Link className="fd-adm" href="/admin/fund">+ Manage fund</Link>}
      </section>

      {error && <p className="muted" style={{ textAlign: 'center' }}>Fund tracker is being set up. Check back soon.</p>}

      {goal && (
        <section className="fd-box fd-goal">
          <h2>🎯 Goal: <span>{goal.title}</span></h2>
          <div className="fd-bar"><i style={{ width: `${pct}%` }} /><em>{pct.toFixed(0)}%</em></div>
          <div className="fd-gl"><span>{inr(balance)} in the fund</span><span>Target {inr(goal.target)}</span></div>
        </section>
      )}

      {all.length > 0 && (
        <section className="fd-box">
          <h2>📊 Last 6 months</h2>
          <div className="fd-chart">
            {months.map((m) => (
              <div className="fd-m" key={m.key} title={`${m.label}: in ${inr(m.in)}, out ${inr(m.out)}`}>
                <div className="fd-pair"><i className="in" style={{ height: `${(m.in / maxM) * 100}%` }} /><i className="out" style={{ height: `${(m.out / maxM) * 100}%` }} /></div>
                <small>{m.label.toUpperCase()}</small>
              </div>
            ))}
          </div>
          <div className="fd-leg"><span><b style={{ background: '#22E58B' }} />Collected</span><span><b style={{ background: '#FF4D6D' }} />Spent</span></div>
        </section>
      )}

      {(top.length > 0 || catList.length > 0) && (
        <div className="fd-two">
          {top.length > 0 && (
            <section className="fd-box" style={{ margin: 0 }}>
              <h2>🏅 Top contributors</h2>
              {top.map(([n, v], i) => <div className="fd-top" key={n}><div className="fd-rk">{i + 1}</div><span>{n}</span><b>{inr(v)}</b></div>)}
            </section>
          )}
          {catList.length > 0 && (
            <section className="fd-box" style={{ margin: 0 }}>
              <h2>🧾 Where it was spent</h2>
              {catList.map(([n, v]) => <div className="fd-cat" key={n}><div><span>{n}</span><span>{inr(v)}</span></div><i style={{ width: `${(v / maxC) * 100}%` }} /></div>)}
            </section>
          )}
        </div>
      )}

      <section className="fd-box">
        <h2>📒 Transactions</h2>
        <div className="fd-tabs">
          <Link href={href('all')} className={tab === 'all' ? 'on' : ''} style={{ '--c': '#F5B820' }}>All</Link>
          <Link href={href('in')} className={tab === 'in' ? 'on' : ''} style={{ '--c': '#22E58B' }}>Money in</Link>
          <Link href={href('out')} className={tab === 'out' ? 'on' : ''} style={{ '--c': '#FF4D6D' }}>Money out</Link>
        </div>
        {list.length === 0 && <p className="muted">No entries yet.</p>}
        {list.map((r) => (
          <div className="fd-row" key={r.id}>
            <div className={`fd-ic ${r.kind}`}>{r.kind === 'in' ? '↓' : '↑'}</div>
            <div className="fd-w">
              <b>{r.kind === 'in' ? (r.person || 'Anonymous') : (r.category || r.note || 'Expense')}</b>
              <small>{dshort(r.entry_date)}{r.kind === 'in' && r.category ? ` · ${r.category}` : ''}{r.note && r.kind === 'in' ? ` · ${r.note}` : ''}{r.kind === 'out' && r.note && r.category ? ` · ${r.note}` : ''}{r.kind === 'out' && r.person ? ` · ${r.person}` : ''}</small>
            </div>
            <div className={`fd-amt ${r.kind}`}>{r.kind === 'in' ? '+' : '-'}{inr(r.amount)}</div>
          </div>
        ))}
        {!searchParams?.all && shown.length > 20 && <Link className="fd-more" href={`${href(tab)}${tab === 'all' ? '?' : '&'}all=1`}>Show all {shown.length} entries</Link>}
      </section>
    </main>
  );
}
