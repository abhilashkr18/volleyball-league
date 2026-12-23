'use client';
import { useEffect, useRef, useState } from 'react';
import { drawMatchPoster, THEMES } from '@/lib/matchPoster';

const slug = (s) => String(s || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'event';

function Card({ ev, idx }) {
  const cv = useRef(null), box = useRef(null);
  const [theme, setTheme] = useState(idx % THEMES.length);
  const [fmt, setFmt] = useState('post');
  const [vis, setVis] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVis(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVis(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vis || !cv.current) return;
    let dead = false;
    drawMatchPoster(cv.current, ev, { theme: THEMES[theme], format: fmt, host: location.host, origin: location.origin }).then((r) => {
      if (!dead && r && !r.aborted) setNote(r.qrOk === false ? 'QR nahi ban paya (link bahut lamba).' : '');
    }).catch(() => setNote('Card nahi ban paya, page refresh karke dekho.'));
    return () => { dead = true; };
  }, [vis, theme, fmt, ev]);

  const blob = () => new Promise((res) => { try { cv.current.toBlob((b) => res(b), 'image/png'); } catch (e) { res(null); } });
  const fname = `GZ-match-${slug(ev.a + '-vs-' + ev.b)}-${fmt}.png`;
  async function download() {
    const b = await blob();
    if (!b) { setNote('PNG nahi ban payi. Photo ki wajah se ho sakta hai.'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function share() {
    const b = await blob();
    if (!b) { setNote('PNG nahi ban payi.'); return; }
    const f = new File([b], fname, { type: 'image/png' });
    const data = { files: [f], title: `${ev.a} vs ${ev.b}`, text: `${ev.a} vs ${ev.b} | ${location.origin}/matches/${ev.id}` };
    if (navigator.canShare && navigator.canShare(data)) { try { await navigator.share(data); } catch (e) {} }
    else download();
  }

  return (
    <div ref={box} className="esc">
      <div className="esc-top">
        <b>{ev.a} vs {ev.b}</b>
        <span>{ev.when}{ev.upcoming ? '' : ' · past'}</span>
      </div>
      <canvas ref={cv} className="esc-cv" style={{ aspectRatio: fmt === 'story' ? '1080/1920' : '1080/1350' }} />
      {note && <p className="esc-note">{note}</p>}
      <div className="esc-btns">
        <button type="button" className="esc-b p" onClick={share}>📤 Instagram par share</button>
        <button type="button" className="esc-b" onClick={download}>⬇️ PNG download</button>
        <button type="button" className="esc-b" onClick={() => setTheme((theme + 1) % THEMES.length)}>🎨 {THEMES[theme].n}</button>
        <button type="button" className="esc-b" onClick={() => setFmt(fmt === 'post' ? 'story' : 'post')}>{fmt === 'post' ? '📱 Story banao' : '🖼️ Post banao'}</button>
      </div>
    </div>
  );
}

const CSS = `
.esc-grid{display:grid;gap:1.4rem;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.esc{padding:.9rem;border-radius:20px;border:2px solid #1e3f7a;background:linear-gradient(160deg,#0b1a36,#060c1d)}
.esc-top{display:flex;justify-content:space-between;gap:.6rem;align-items:baseline;margin-bottom:.6rem}
.esc-top b{font-size:1rem}.esc-top span{font-size:.75rem;color:#8FB8D0;white-space:nowrap}
.esc-cv{display:block;width:100%;height:auto;border-radius:12px;background:#050B1A}
.esc-note{font-size:.8rem;color:#FBBF24;margin:.5rem 0 0}
.esc-btns{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.7rem}
.esc-b{cursor:pointer;padding:.6rem .5rem;border-radius:12px;font-weight:800;font-size:.8rem;color:#E0F2FE;background:#0e2548;border:1.5px solid #2c5aa8}
.esc-b.p{grid-column:1/-1;font-size:.95rem;padding:.75rem;color:#031018;background:linear-gradient(90deg,#22D3EE,#EC4899);border:0}
`;

export default function MatchPosterCards({ events }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="esc-grid">{events.map((e, i) => <Card key={e.id} ev={e} idx={i} />)}</div>
    </>
  );
}
