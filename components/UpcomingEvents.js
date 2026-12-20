'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { SPORTS, LEVELS, sportIcon, sportName, levelInfo, countdown, monthShort, dayOf } from '@/lib/eventsCal';

const CSS = `
.ev{margin:1.2rem 0}
.ev h2{margin:0;font-size:1.7rem;color:#37D6FF}
.ev .sub{color:var(--muted);margin:.2rem 0 .8rem}
.ev-chips{display:flex;gap:.4rem;overflow-x:auto;padding:.2rem 0 .5rem}
.ev-chip{padding:.4rem .85rem;border-radius:999px;border:2px solid #1b6b82;background:transparent;color:inherit;font-weight:700;white-space:nowrap;box-shadow:none;font-size:.86rem}
.ev-chip.on{background:#37D6FF;color:#06202c;border-color:#37D6FF}
.ev-grp{margin:1rem 0 .4rem;font-weight:800;letter-spacing:.08em;font-size:.78rem;color:#37D6FF;text-transform:uppercase}
.ev-card{display:flex;gap:.8rem;align-items:stretch;background:linear-gradient(160deg,#0d2f3e,#081f2b);border:1px solid #1b6b82;border-radius:16px;margin:.5rem 0;overflow:hidden}
.ev-date{flex:none;width:64px;display:grid;place-items:center;text-align:center;padding:.5rem 0;background:rgba(55,214,255,.1);border-right:1px solid #1b6b82}
.ev-date b{display:block;font-size:1.7rem;line-height:1}
.ev-date span{font-size:.72rem;letter-spacing:.08em;color:#86b7c7;text-transform:uppercase}
.ev-body{padding:.65rem .8rem .7rem 0;min-width:0;flex:1}
.ev-body h4{margin:0 0 .25rem;font-size:1.05rem;line-height:1.25;overflow-wrap:anywhere}
.ev-meta{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;font-size:.78rem}
.ev-tag{padding:.12rem .55rem;border-radius:999px;border:1px solid;font-weight:700}
.ev-when{margin-left:auto;font-weight:800;color:#37D6FF}
.ev-place{color:var(--muted);font-size:.85rem;margin-top:.25rem;overflow-wrap:anywhere}
.ev-empty{padding:1rem;border:1px dashed #1b6b82;border-radius:14px;color:var(--muted)}
.ev-add{display:inline-block;margin-top:.8rem;color:inherit;padding:.5rem 1rem;border-radius:999px;border:2px solid #F472B6;text-decoration:none;font-weight:800}
`;

const group = (ev) => (ev.running || ev.days === 0 ? 'Aaj / chal raha hai' : ev.days <= 7 ? 'Is hafte' : ev.days <= 31 ? 'Is mahine' : 'Aage');
const ORDER = ['Aaj / chal raha hai', 'Is hafte', 'Is mahine', 'Aage'];

export default function UpcomingEvents({ events }) {
  const [sport, setSport] = useState('all');
  const [level, setLevel] = useState('all');
  const sportsHere = SPORTS.filter((s) => events.some((e) => e.sport === s[0]));
  const levelsHere = LEVELS.filter((l) => events.some((e) => e.level === l[0]));
  const list = useMemo(() => events.filter((e) => (sport === 'all' || e.sport === sport) && (level === 'all' || e.level === level)), [events, sport, level]);
  const groups = ORDER.map((g) => [g, list.filter((e) => group(e) === g)]).filter(([, l]) => l.length);

  return (
    <section className="ev" id="coming-up">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2>🗓️ Coming up</h2>
      <p className="sub">International se panchayat tak, Jharkhand ke khel ka calendar.</p>

      {events.length > 0 && (
        <>
          <div className="ev-chips" aria-label="Sport filter">
            <button type="button" className={`ev-chip${sport === 'all' ? ' on' : ''}`} onClick={() => setSport('all')}>All sports</button>
            {sportsHere.map((s) => <button type="button" key={s[0]} className={`ev-chip${sport === s[0] ? ' on' : ''}`} onClick={() => setSport(s[0])}>{s[2]} {s[1]}</button>)}
          </div>
          <div className="ev-chips" aria-label="Level filter">
            <button type="button" className={`ev-chip${level === 'all' ? ' on' : ''}`} onClick={() => setLevel('all')}>All levels</button>
            {levelsHere.map((l) => <button type="button" key={l[0]} className={`ev-chip${level === l[0] ? ' on' : ''}`} onClick={() => setLevel(l[0])} style={level === l[0] ? undefined : { borderColor: l[2] }}>{l[1]}</button>)}
          </div>
        </>
      )}

      {groups.length === 0 && <div className="ev-empty">{events.length ? 'Is filter mein koi event nahi.' : 'Abhi koi aane wala event nahi joda gaya. Aapko kisi tournament ka pata hai? Neeche se bhejo.'}</div>}

      {groups.map(([g, items]) => (
        <div key={g}>
          <div className="ev-grp">{g}</div>
          {items.map((e) => {
            const [, lname, color] = levelInfo(e.level);
            const content = (
              <>
                <div className="ev-date"><div><b>{dayOf(e.running ? e.end : e.start)}</b><span>{monthShort(e.running ? e.end : e.start)}</span></div></div>
                <div className="ev-body">
                  <h4>{sportIcon(e.sport)} {e.title}</h4>
                  <div className="ev-meta">
                    <span className="ev-tag" style={{ color, borderColor: color }}>{lname}</span>
                    <span className="ev-tag" style={{ color: '#bfeeff', borderColor: '#1b6b82' }}>{sportName(e.sport)}</span>
                    <span className="ev-when">{countdown(e)}</span>
                  </div>
                  {(e.venue || e.district) && <div className="ev-place">📍 {[e.venue, e.district].filter(Boolean).join(', ')}</div>}
                  {e.end !== e.start && <div className="ev-place">{dayOf(e.start)} {monthShort(e.start)} se {dayOf(e.end)} {monthShort(e.end)} tak</div>}
                  {e.note && <div className="ev-place">{e.note}</div>}
                </div>
              </>
            );
            return e.link && /^https?:\/\//i.test(e.link)
              ? <a key={e.id} className="ev-card" href={e.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>{content}</a>
              : <div key={e.id} className="ev-card">{content}</div>;
          })}
        </div>
      ))}

      <Link className="ev-add" href="/today/suggest">➕ Koi event pata hai? Bhejo</Link>
    </section>
  );
}
