'use client';
import { useEffect, useState } from 'react';
import { listMedia, saveThumb } from '@/app/admin/thumb-actions';
import { SIZES } from '@/lib/thumb';

// Runs quietly when the admin opens the dashboard. Makes the small copies of any new photo,
// at most once every 3 hours, so nobody has to remember to run the thumbnail tool.
const KEY = 'gz-thumb-auto';
const EVERY = 3 * 3600 * 1000;
const MAX_PER_RUN = 15;
const enc = (key) => key.split('/').map(encodeURIComponent).join('/');

async function resize(bmp, side, quality) {
  const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * scale));
  c.height = Math.max(1, Math.round(bmp.height * scale));
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const toBlob = (type) => new Promise((res) => c.toBlob(res, type, quality));
  let out = await toBlob('image/webp');
  if (!out || out.type !== 'image/webp') out = await toBlob('image/jpeg');
  return out;
}

export default function AutoThumbs() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        if (Date.now() - Number(localStorage.getItem(KEY) || 0) < EVERY) return;
        localStorage.setItem(KEY, String(Date.now()));
        const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const r = await listMedia();
        if (dead || r.error) return;
        const have = Object.fromEntries(Object.keys(SIZES).map((s) => [s, new Set(r.have[s] || [])]));
        const todo = r.originals
          .map((f) => ({ ...f, sizes: Object.keys(SIZES).filter((s) => !have[s].has(f.key)) }))
          .filter((f) => f.sizes.length);
        if (!todo.length) return;
        const batch = todo.slice(0, MAX_PER_RUN);
        setMsg(`🖼️ ${todo.length} nayi photo ke chhote thumbnail ban rahe hain…`);
        let failed = 0;
        for (const f of batch) {
          if (dead) break;
          try {
            const res = await fetch(`${base}/storage/v1/object/public/${f.bucket || 'media'}/${enc(f.path || f.key)}`);
            if (!res.ok) throw new Error('download');
            const bmp = await createImageBitmap(await res.blob(), { imageOrientation: 'from-image' });
            for (const s of f.sizes) {
              const t = await resize(bmp, SIZES[s].side, SIZES[s].quality);
              if (!t) throw new Error('resize');
              const fd = new FormData();
              fd.append('key', f.key);
              fd.append('size', s);
              fd.append('file', new File([t], 'thumb', { type: t.type }));
              const sv = await saveThumb(fd);
              if (sv.error) throw new Error(sv.error);
            }
          } catch { failed += 1; }
        }
        // More left (or a failure)? Let the next dashboard visit continue instead of waiting 3 hours.
        if (todo.length > MAX_PER_RUN || failed) localStorage.removeItem(KEY);
        if (!dead) {
          setMsg(failed ? '⚠️ Kuch thumbnail nahi bane. /admin/photos par jaakar ek baar chala do.' : '✅ Naye thumbnail ban gaye.');
          setTimeout(() => setMsg(''), 6000);
        }
      } catch {
        // Quiet on purpose: the tool at /admin/photos is always there as a manual option.
      }
    })();
    return () => { dead = true; };
  }, []);
  return msg ? <p className="muted" style={{ margin: '.2rem 0 .6rem' }}>{msg}</p> : null;
}
