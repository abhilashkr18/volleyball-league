'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { FORM_CSS } from '@/lib/gzTheme';

function Pick({ label, name, options, type = 'radio', required }) {
  return (
    <>
      <p className="rf-q">{label}</p>
      <div className="rf-opts">
        {options.map((o) => <label key={o} className="rf-opt"><input type={type} name={name} value={o} required={required} /><i /><span>{o}</span></label>)}
      </div>
    </>
  );
}
const F = ({ label, name, ...rest }) => (<><label htmlFor={name}>{label}</label><input id={name} name={name} {...rest} /></>);

export default function OwnerForm({ comp }) {
  const [cat, setCat] = useState('');
  const [co, setCo] = useState(false);
  const [back, setBack] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');

  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const g = (k) => String(fd.get(k) || '').trim();
    setBusy(true); setErr('');
    try {
      const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      const upload = async (k) => {
        const f = fd.get(k);
        if (!f || !f.size) return '';
        if (!['image/jpeg', 'image/png'].includes(f.type) || f.size > 2 * 1024 * 1024) throw new Error('Photo JPG ya PNG ho aur 2 MB se chhoti.');
        const path = `${crypto.randomUUID()}.${f.type === 'image/png' ? 'png' : 'jpg'}`;
        const { error } = await sb.storage.from('owner-photos').upload(path, f, { contentType: f.type });
        if (error) throw new Error('Photo upload nahi hui, dobara try karo.');
        return sb.storage.from('owner-photos').getPublicUrl(path).data.publicUrl;
      };
      const data = {};
      for (const k of ['nickname', 'team_name', 'ownership', 'prev_team', 'prev_seasons', 'titles', 'champ_seasons', 'emergency', 'playing', 'bat_hand', 'bat_pos', 'bowl_style', 'bowl_arm', 'spin', 'keeping', 'experience', 'prev_kpl', 'prev_kpl_team']) data[k] = g(k);
      data.roles = fd.getAll('roles').join(', ');
      data.team_logo = await upload('team_logo');
      const p = {
        category: cat, name: g('name'), age: g('age'), code: g('code'), whatsapp: g('whatsapp'), address: g('address'),
        photo_url: await upload('photo'),
        co_name: co ? g('co_name') : '', co_age: g('co_age'), co_code: g('co_code'), co_whatsapp: g('co_whatsapp'),
        co_photo_url: co ? await upload('co_photo') : '', data,
      };
      const { data: res, error } = await sb.rpc('kpl_owner_submit', { p_comp: String(comp), p });
      if (error) throw new Error('Kuch gadbad hui. Dobara try karo.');
      if (res.error) throw new Error(res.error);
      setDone(res.owner_code);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }

  if (done) return (
    <div className="rg-ticket">
      <p className="big">👑 REGISTRATION DONE!</p>
      <p style={{ margin: 0 }}>Tumhari Owner ID</p>
      <p className="no">{done}</p>
      <p className="muted">Admin approve karega. Is page ka screenshot rakh lo. 📸</p>
    </div>
  );

  const img = 'image/jpeg,image/png';
  return (
    <form onSubmit={submit} className="rf">
      <style dangerouslySetInnerHTML={{ __html: FORM_CSS }} />
      <div className="rf-sec s1">
        <h3 className="rf-h"><b>1</b>Personal Information</h3>
        <F label="Full Name (Required)" name="name" required minLength={2} maxLength={60} />
        <F label="Nickname (Optional)" name="nickname" maxLength={30} />
        <F label="Age (Required)" name="age" type="number" min="10" max="99" required />
        <p className="rf-q">Owner Category</p>
        <div className="rf-opts">
          {[['gzm', 'GZM Member'], ['foreign', 'Foreign Owner']].map(([v, l]) => <label key={v} className="rf-opt"><input type="radio" name="category" required onChange={() => setCat(v)} /><i /><span>{l}</span></label>)}
        </div>
        {cat === 'gzm' && <F label="GZM ID (Required)" name="code" required maxLength={14} placeholder="GZM-000052" autoCapitalize="characters" />}
        {cat === 'foreign' && (
          <>
            <F label="WhatsApp Number (Required)" name="whatsapp" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} />
            <F label="Address (Required)" name="address" required maxLength={120} />
          </>
        )}
        {cat && <F label={`Owner Photo (${cat === 'foreign' ? 'Required' : 'Optional'}, JPG/PNG, max 2 MB)`} name="photo" type="file" accept={img} required={cat === 'foreign'} />}
      </div>
      <div className="rf-sec s2">
        <h3 className="rf-h"><b>2</b>Team Ownership</h3>
        <F label="Team Name (Optional, auction ke baad bhi rakh sakte ho 😂)" name="team_name" maxLength={40} />
        <F label="Team Logo (Optional)" name="team_logo" type="file" accept={img} />
        <p className="rf-q">Ownership Type</p>
        <div className="rf-opts">
          {['New Owner', 'Returning Owner'].map((o) => <label key={o} className="rf-opt"><input type="radio" name="ownership" value={o} required onChange={() => setBack(o === 'Returning Owner')} /><i /><span>{o}</span></label>)}
        </div>
        {back && (
          <>
            <F label="Previous Team Name" name="prev_team" required />
            <F label="Previous KPL Seasons" name="prev_seasons" required placeholder="Jaise: 3, 4, 5" />
            <F label="Number of KPL Titles Won" name="titles" type="number" min="0" required />
            <F label="Championship Seasons (Optional)" name="champ_seasons" />
          </>
        )}
        <F label="Emergency Contact (Optional)" name="emergency" inputMode="numeric" maxLength={10} />
      </div>
      <div className="rf-sec s3">
        <h3 className="rf-h"><b>3</b>Co-Owner</h3>
        <label className="rf-opt"><input type="checkbox" checked={co} onChange={(e) => setCo(e.target.checked)} /><i /><span>Co-owner add karna hai</span></label>
        {co && (
          <>
            <F label="Co-Owner Full Name (Required)" name="co_name" required maxLength={60} />
            <F label="Co-Owner Age (Required)" name="co_age" type="number" min="10" max="99" required />
            <F label="Co-Owner GZM ID (Optional)" name="co_code" maxLength={14} autoCapitalize="characters" />
            <F label="Co-Owner WhatsApp (Optional)" name="co_whatsapp" inputMode="numeric" maxLength={10} />
            <F label="Co-Owner Photo (Optional)" name="co_photo" type="file" accept={img} />
          </>
        )}
      </div>
      <div className="rf-sec s1">
        <h3 className="rf-h"><b>4</b>Cricket Profile 🏏</h3>
        <Pick label="Player ke roop me bhi khelna hai?" name="playing" options={['Yes', 'No']} required />
        <Pick label="Player Role (ek se zyada chun sakte ho)" name="roles" type="checkbox" options={['Batsman', 'Bowler', 'All-Rounder', 'Wicket Keeper', 'Not Playing']} />
        <Pick label="Batting Hand" name="bat_hand" options={['Right-Handed', 'Left-Handed']} />
        <Pick label="Batting Position" name="bat_pos" options={['Opener', 'Middle Order', 'Lower Order', 'Flexible']} />
        <Pick label="Bowling Style" name="bowl_style" options={['Fast', 'Medium Pace', 'Spin', 'Do Not Bowl']} />
        <Pick label="Bowling Arm" name="bowl_arm" options={['Right Arm', 'Left Arm']} />
        <Pick label="Spin Type (agar spin)" name="spin" options={['Off Spin', 'Leg Spin', 'Other']} />
        <Pick label="Wicket keeping kar sakte ho?" name="keeping" options={['Yes', 'No']} />
        <Pick label="Experience" name="experience" options={['Beginner', 'Intermediate', 'Experienced']} />
        <Pick label="Pehle KPL khela hai?" name="prev_kpl" options={['Yes', 'No']} />
        <F label="Previous KPL Team (agar ho)" name="prev_kpl_team" />
      </div>
      <div className="rf-sec s2">
        <h3 className="rf-h"><b>5</b>Declaration</h3>
        {['Main official KPL auction me hissa lunga', 'Auction rules aur Ground Zero Muri tournament regulations follow karunga', 'Franchise ko manage karunga aur owner ki zimmedari lunga', 'Di gayi jaankari sahi hai'].map((t) => (
          <label key={t} className="rf-opt"><input type="checkbox" required /><i /><span>{t}</span></label>
        ))}
      </div>
      {err && <div className="err">{err}</div>}
      <button type="submit" className="rg-go" disabled={busy}>{busy ? 'BHEJ RAHE HAIN…' : '👑 OWNER REGISTER KARO'}</button>
    </form>
  );
}
