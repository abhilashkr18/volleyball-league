'use client';
import { useEffect, useRef, useState } from 'react';
import Avatar from '@/components/Avatar';
import { toggleLike, addComment, deleteComment, loadMore } from '@/app/gallery/actions';

function ago(d) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(d).getTime()) / 1000));
  const t = [[31536000, 'y'], [2592000, 'mo'], [604800, 'w'], [86400, 'd'], [3600, 'h'], [60, 'm']];
  for (const [n, u] of t) if (s >= n) return `${Math.floor(s / n)}${u} ago`;
  return 'just now';
}

async function download(url, id) {
  const ext = (url.split('?')[0].split('.').pop() || 'jpg').slice(0, 4);
  try {
    const r = await fetch(url, { mode: 'cors' });
    const b = await r.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `ground-zero-muri-${id}.${ext}`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) { window.open(url, '_blank'); }
}

function Card({ p, isAdmin, color }) {
  const [liked, setLiked] = useState(p.liked);
  const [likes, setLikes] = useState(p.likes);
  const [pop, setPop] = useState(false);
  const [list, setList] = useState(p.comments);
  const [all, setAll] = useState(false);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef(null);
  const lastTap = useRef(0);

  useEffect(() => { try { setName(localStorage.getItem('gz_name') || ''); } catch (e) {} }, []);

  async function like(force) {
    if (force && liked) { setPop(true); setTimeout(() => setPop(false), 800); return; }
    const was = liked;
    setLiked(!was); setLikes((n) => n + (was ? -1 : 1));
    if (!was) { setPop(true); setTimeout(() => setPop(false), 800); }
    const r = await toggleLike(p.id);
    if (r.ok) { setLiked(r.liked); setLikes(r.likes); } else { setLiked(was); setLikes((n) => n + (was ? 1 : -1)); }
  }
  function tap() {
    const now = Date.now();
    if (now - lastTap.current < 320) { like(true); lastTap.current = 0; } else lastTap.current = now;
  }
  async function post(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr('');
    const r = await addComment(p.id, name, text);
    setBusy(false);
    if (r.ok) {
      setList((l) => [...l, r.comment]); setText(''); setAll(true);
      try { localStorage.setItem('gz_name', name.trim()); } catch (e2) {}
    } else setErr(r.error || 'Could not post.');
  }
  async function del(id) {
    if (!confirm('Delete this comment?')) return;
    const r = await deleteComment(id);
    if (r.ok) setList((l) => l.filter((c) => c.id !== id));
  }
  async function share() {
    const url = p.image_url;
    try {
      if (navigator.share) await navigator.share({ title: 'Ground Zero Muri', text: p.caption || 'Ground Zero Muri', url });
      else { await navigator.clipboard.writeText(url); alert('Photo link copied'); }
    } catch (e) {}
  }
  const shown = all ? list : list.slice(-2);

  return (
    <article className="gx-card" style={{ '--c': color }}>
      <header className="gx-top">
        <span className="gx-av"><b>GZ</b></span>
        <div><b>Ground Zero Muri</b><small>{p.sport} · {ago(p.created_at)}</small></div>
        <span className="gx-tag">{p.sport}</span>
      </header>
      <div className={'gx-img' + (loaded ? ' ok' : '')} onClick={tap}>
        <Avatar thumb="md" src={p.image_url} alt={p.caption || `${p.sport} photo`} onLoad={() => setLoaded(true)} draggable={false} />
        {pop && <span className="gx-heart">❤</span>}
      </div>
      <div className="gx-act">
        <button type="button" className={'gx-b' + (liked ? ' on' : '')} onClick={() => like(false)} aria-label="Like"><span>{liked ? '❤️' : '🤍'}</span></button>
        <button type="button" className="gx-b" onClick={() => { setAll(true); setTimeout(() => inputRef.current && inputRef.current.focus(), 50); }} aria-label="Comment"><span>💬</span></button>
        <button type="button" className="gx-b" onClick={share} aria-label="Share"><span>📤</span></button>
        <button type="button" className="gx-b dl" onClick={() => download(p.image_url, p.id)} aria-label="Download"><span>⬇️</span><em>Download</em></button>
      </div>
      <div className="gx-likes">{likes} {likes === 1 ? 'like' : 'likes'}</div>
      {p.caption && <p className="gx-cap"><b>Ground Zero Muri</b> {p.caption}</p>}
      {list.length > 2 && !all && <button type="button" className="gx-more" onClick={() => setAll(true)}>View all {list.length} comments</button>}
      <div className="gx-cm">
        {shown.map((c) => (
          <p key={c.id}><b>{c.name}</b> {c.body}{isAdmin && <button type="button" className="gx-x" onClick={() => del(c.id)} aria-label="Delete comment">✕</button>}</p>
        ))}
      </div>
      <form className="gx-form" onSubmit={post}>
        <input className="nm" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={40} required />
        <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment..." maxLength={300} required />
        <button type="submit" disabled={busy}>Post</button>
      </form>
      {err && <p className="gx-err">{err}</p>}
    </article>
  );
}

const COLORS = ['#F58529', '#DD2A7B', '#8134AF', '#38BDF8', '#22C55E', '#F5B820'];

export default function GalleryFeed({ initial, more: initialMore, sport, isAdmin }) {
  const [items, setItems] = useState(initial);
  const [more, setMore] = useState(initialMore);
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const busyRef = useRef(false);

  async function next() {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true);
    const r = await loadMore({ sport, offset: items.length });
    setItems((l) => [...l, ...r.items]); setMore(r.more);
    busyRef.current = false; setBusy(false);
  }
  useEffect(() => {
    const el = end.current;
    if (!el || !more || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) next(); }, { rootMargin: '700px' });
    io.observe(el);
    return () => io.disconnect();
  });

  return (
    <div className="gx-feed">
      {items.map((p, i) => <Card key={p.id} p={p} isAdmin={isAdmin} color={COLORS[i % COLORS.length]} />)}
      {more && <div ref={end} className="gx-load">{busy ? 'Loading more...' : ''}<button type="button" onClick={next} className="gx-btnmore">Load more photos</button></div>}
      {!more && items.length > 0 && <p className="gx-endmsg">You have seen every moment ✦</p>}
    </div>
  );
}
