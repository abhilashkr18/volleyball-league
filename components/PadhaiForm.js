'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { FIELDS, KINDS } from '@/lib/padhai';
import { CATEGORIES } from '@/lib/exams';
import { notifyPadhai } from '@/app/admin/padhai/notify';

export default function PadhaiForm({ item }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [cat, setCat] = useState(item?.category || '');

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
      const row = { kind: g('kind'), title: g('title'), body: g('body') || null, link: g('link') || null, last_date: g('last_date') || null, category: g('category') || null, exam: g('exam') || null, sections, photo_url };
      const { data: saved, error } = await (item ? sb.from('gz_padhai').update(row).eq('id', item.id) : sb.from('gz_padhai').insert(row)).select('id').single();
      if (error) throw new Error('Could not save. The link must start with https://');
      let note = '✅ Saved';
      if (fd.get('notify')) {
        const r = await notifyPadhai(saved.id).catch(() => null);
        note += r ? ` · Notification sent to ${r.sent} device(s)` : ' · Notification could not be sent';
      }
      setMsg(note);
      if (item) router.push('/admin/padhai'); else form.reset();
      router.refresh();
    } catch (x) { setMsg(x.message); }
    setBusy(false);
  }

  return (
    <form onSubmit={save}>
      <label>Category</label>
      <select name="kind" defaultValue={item?.kind || 'form'}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <label>Exam Group</label>
      <select name="category" required value={cat} onChange={(e) => setCat(e.target.value)}>
        <option value="" disabled>Choose group</option>
        {CATEGORIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
      </select>
      <label>Exam (optional)</label>
      <select key={cat} name="exam" defaultValue={item?.category === cat ? item?.exam || '' : ''}>
        <option value="">General</option>
        {(CATEGORIES.find((c) => c.name === cat)?.exams || []).map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
      <label>Title</label><input name="title" required minLength={2} defaultValue={item?.title || ''} />
      <label>Photo (optional)</label><input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
      <label>Overview</label><textarea name="body" rows={5} defaultValue={item?.body || ''} />
      {FIELDS.map(([k, l]) => (<div key={k}><label>{l}</label><textarea name={k} rows={4} defaultValue={item?.sections?.[k] || ''} /></div>))}
      <label>Official Website or Apply Link</label><input name="link" type="url" placeholder="https://" defaultValue={item?.link || ''} />
      <label>Last Date to Apply</label><input name="last_date" type="date" defaultValue={item?.last_date || ''} />
      <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}><input key={item?.id || 'new'} name="notify" type="checkbox" defaultChecked={!item} style={{ width: 'auto' }} />Send notification to everyone</label>
      <button type="submit" disabled={busy} style={{ marginTop: '.8rem', marginBottom: '.8rem' }}>{busy ? 'Saving…' : item ? 'Update' : 'Add'}</button>
      {msg && <p><b>{msg}</b></p>}
    </form>
  );
}
