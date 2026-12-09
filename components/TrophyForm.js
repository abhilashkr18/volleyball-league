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

export default function TrophyForm({ action }) {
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
      <h3>Add a trophy</h3>
      <label htmlFor="title">Trophy / tournament name</label>
      <input id="title" name="title" required maxLength={80} placeholder="e.g. Summer Volleyball Cup" />
      <label htmlFor="winner">Winner (team or player)</label>
      <input id="winner" name="winner" maxLength={80} />
      <label htmlFor="runner_up">Runner-up</label>
      <input id="runner_up" name="runner_up" maxLength={80} />
      <label htmlFor="year">Year</label>
      <input id="year" name="year" maxLength={10} placeholder="2026" />
      <label htmlFor="description">Description (optional)</label>
      <textarea id="description" name="description" rows={3} maxLength={300} style={ta} />
      <label htmlFor="image">Photo (optional)</label>
      <input id="image" name="image" type="file" accept="image/*" onChange={onPick} />
      {info && <p className="muted">{info}</p>}
      <label htmlFor="sort_order">Order (small number first, within same year)</label>
      <input id="sort_order" name="sort_order" type="number" defaultValue={0} />
      <p><button type="submit">Add trophy</button></p>
    </form>
  );
}
