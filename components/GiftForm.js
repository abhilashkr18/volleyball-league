'use client';
import { useState } from 'react';

async function shrink(file) {
  if (!file || !file.type.startsWith('image/')) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch (e) { return file; }
}
const ta = { width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' };

export default function GiftForm({ action }) {
  const [info, setInfo] = useState('');
  async function onPick(e) {
    const input = e.target; const f = input.files && input.files[0];
    if (!f) return;
    const s = await shrink(f);
    const dt = new DataTransfer(); dt.items.add(s); input.files = dt.files;
    setInfo(`Ready: ${(s.size / 1024).toFixed(0)} KB`);
  }
  return (
    <form action={action} className="panel">
      <h3>Add a new gift</h3>
      <p className="muted">Naya gift add karoge to wahi ab sabko dikhega. Purana gift band karna ho to neeche uska "Active" off kar do.</p>
      <label htmlFor="title">Gift ka naam</label>
      <input id="title" name="title" required maxLength={80} placeholder="e.g. Ground Zero Jersey" />
      <label htmlFor="description">Description (optional)</label>
      <textarea id="description" name="description" rows={3} maxLength={300} style={ta} />
      <label htmlFor="max_winners">Kitne log jeet sakte hain? (khali = koi limit nahi)</label>
      <input id="max_winners" name="max_winners" type="number" min="1" placeholder="e.g. 3" />
      <label htmlFor="image">Gift ki photo (optional)</label>
      <input id="image" name="image" type="file" accept="image/*" onChange={onPick} />
      {info && <p className="muted">{info}</p>}
      <p><button type="submit">Add gift</button></p>
    </form>
  );
}
