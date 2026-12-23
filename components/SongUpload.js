'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function SongUpload({ players, have }) {
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(have);
  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = fd.get('player'), f = fd.get('song');
    if (!f?.size || f.size > 3 * 1024 * 1024) return setMsg('3 MB se chhota MP3 ya M4A chuno');
    setMsg('Upload ho raha hai…');
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const path = `${crypto.randomUUID()}.${f.name.split('.').pop().toLowerCase()}`;
    const up = await sb.storage.from('player-songs').upload(path, f, { contentType: f.type });
    if (up.error) return setMsg('Upload nahi hua. MP3 ya M4A hi chalega.');
    const url = sb.storage.from('player-songs').getPublicUrl(path).data.publicUrl;
    const { error } = await sb.from('gz_player_songs').upsert({ player_id: String(id), url });
    setMsg(error ? 'Save nahi hua' : '✅ Gaana lag gaya');
    if (!error) setDone((d) => [...d, String(id)]);
  }
  return (
    <form onSubmit={save}>
      <label>Player</label>
      <select name="player" required defaultValue="">
        <option value="" disabled>Player chuno</option>
        {players.map((p) => <option key={p.id} value={p.id}>{p.full_name}{done.includes(String(p.id)) ? ' 🎵' : ''}</option>)}
      </select>
      <label>Gaana (MP3 ya M4A, max 3 MB)</label>
      <input name="song" type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac" required />
      <button type="submit" style={{ marginTop: '.8rem' }}>Gaana lagao</button>
      {msg && <p><b>{msg}</b></p>}
    </form>
  );
}
