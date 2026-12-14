'use client';
import { useState } from 'react';
import { listMedia, saveThumb } from '@/app/admin/thumb-actions';
import { THUMB_SIDE } from '@/lib/thumb';

const enc = (key) => key.split('/').map(encodeURIComponent).join('/');
const mb = (n) => (n / 1048576).toFixed(1);

async function makeThumb(blob) {
  const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const scale = Math.min(1, THUMB_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * scale));
  c.height = Math.max(1, Math.round(bmp.height * scale));
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const toBlob = (type, q) => new Promise((res) => c.toBlob(res, type, q));
  let out = await toBlob('image/webp', 0.72);
  if (!out || out.type !== 'image/webp') out = await toBlob('image/jpeg', 0.72);
  return out;
}

// Makes a small copy (thumbnail) of every photo in the media bucket. Safe to run again: it skips finished ones.
export default function ThumbMaker({ base }) {
  const [phase, setPhase] = useState('idle');
  const [msg, setMsg] = useState('');
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(0);
  const [failed, setFailed] = useState([]);
  const [saved, setSaved] = useState({ before: 0, after: 0 });

  const start = async () => {
    setPhase('running'); setMsg('Photos ki list nikal raha hoon…'); setFailed([]); setDone(0); setSaved({ before: 0, after: 0 });
    const r = await listMedia();
    if (r.error) { setPhase('idle'); setMsg(r.error); return; }
    const have = new Set(r.have);
    const todo = r.originals.filter((f) => !have.has(f.key));
    setTotal(todo.length);
    if (!todo.length) { setPhase('done'); setMsg(`Sab ${r.originals.length} photos ke thumbnail pehle se bane hue hain.`); return; }
    setMsg(`${todo.length} photos ke thumbnail ban rahe hain (${r.originals.length - todo.length} pehle se the). Screen on rakho.`);
    let i = 0; let before = 0; let after = 0; let ok = 0; const bad = [];
    const worker = async () => {
      while (i < todo.length) {
        const f = todo[i]; i += 1;
        try {
          const res = await fetch(`${base}/storage/v1/object/public/media/${enc(f.key)}`);
          if (!res.ok) throw new Error(`download ${res.status}`);
          const blob = await res.blob();
          const t = await makeThumb(blob);
          if (!t) throw new Error('resize failed');
          const fd = new FormData();
          fd.append('key', f.key);
          fd.append('file', new File([t], 'thumb', { type: t.type }));
          const s = await saveThumb(fd);
          if (s.error) throw new Error(s.error);
          before += blob.size; after += t.size;
        } catch (e) { bad.push(`${f.key}: ${e.message}`); }
        ok += 1;
        setDone(ok); setSaved({ before, after }); setFailed([...bad]);
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    setPhase('done');
    setMsg(bad.length ? `Khatam, lekin ${bad.length} photos nahi bani (neeche list hai).` : 'Sab thumbnail ban gaye ✅');
  };

  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="panel">
      <button type="button" disabled={phase === 'running'} onClick={start} style={{ fontSize: '1.1rem', padding: '.8rem 1.6rem' }}>
        {phase === 'running' ? 'Ban rahe hain…' : phase === 'done' ? 'Dobara chalao (jo baki hain)' : 'Thumbnail banao'}
      </button>
      {msg && <p style={{ margin: '.8rem 0 0' }}>{msg}</p>}
      {total > 0 && (
        <>
          <div style={{ height: 10, borderRadius: 10, background: '#222', marginTop: '.6rem', overflow: 'hidden' }}><div style={{ width: `${pct}%`, height: 10, background: '#37D6FF' }} /></div>
          <p className="muted" style={{ margin: '.4rem 0 0' }}>{done} / {total} ({pct}%){saved.before > 0 ? ` · ${mb(saved.before)} MB ki photos ke badle ${mb(saved.after)} MB` : ''}</p>
        </>
      )}
      {failed.length > 0 && <div className="err" style={{ marginTop: '.8rem', maxHeight: 200, overflow: 'auto' }}>{failed.map((f) => <div key={f}>{f}</div>)}</div>}
    </div>
  );
}
