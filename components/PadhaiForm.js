'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { FIELDS, KINDS } from '@/lib/padhai';

export default function PadhaiForm({ item }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function save(e) {
    e.preventDefault();
    const form = e.currentTarget, fd = new FormData(form);
    const g = (k) => String(fd.get(k) || '').trim();
    setBusy(true); setMsg('');
    try {
      const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      let photo_url = item?.photo_url || null;
      const f = fd.get('photo');
      if (f?.size) {
        const path = `${crypto.randomUUID()}.${f.name.split('.').pop().toLowerCase()}`;
        const up = await sb.storage.from('padhai-photos').upload(path, f, { contentType: f.type });
        if (up.error) throw new Error('Photo upload failed. Use JPG, PNG or WEBP under 10 MB.');
        photo_url = sb.storage.from('padhai-photos').getPublicUrl(path).data.publicUrl;
      }
      const sections = Object.fromEntries(FIELDS.map(([k]) => [k, g(k)]).filter(([, v]) => v));
      const row = { kind: g('kind'), title: g('title'), body: g('body') || null, link: g('link') || null, last_date: g('last_date') || null, sections, photo_url };
      const { error } = item ? await sb.from('gz_padhai').update(row).eq('id', item.id) : await sb.from('gz_padhai').insert(row);
      if (error) throw new Error('Could not save. The link must start with https://');
      setMsg('✅ Saved');
      if (item) router.push('/admin/padhai'); else form.reset();
      router.refresh();
    } catch (x) { setMsg(x.message); }
    setBusy(false);
  }

  return (
    <form onSubmit={save}>
      <label>Category</label>
      <select name="kind" defaultValue={item?.kind || 'form'}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <label>Title</label><input name="title" required minLength={2} defaultValue={item?.title || ''} />
      <label>Photo (optional)</label><input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
      <label>Overview</label><textarea name="body" rows={5} defaultValue={item?.body || ''} />
      {FIELDS.map(([k, l]) => (<div key={k}><label>{l}</label><textarea name={k} rows={4} defaultValue={item?.sections?.[k] || ''} /></div>))}
      <label>Official Website or Apply Link</label><input name="link" type="url" placeholder="https://" defaultValue={item?.link || ''} />
      <label>Last Date to Apply</label><input name="last_date" type="date" defaultValue={item?.last_date || ''} />
      <button type="submit" disabled={busy} style={{ marginTop: '.8rem', marginBottom: '.8rem' }}>{busy ? 'Saving…' : item ? 'Update' : 'Add'}</button>
      {msg && <p><b>{msg}</b></p>}
    </form>
  );
}
