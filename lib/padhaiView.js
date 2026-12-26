import { supabaseServer } from '@/lib/supabase/server';

export const TABS = [
  { k: 'jobs', kind: 'form', icon: '📝', name: 'Jobs', sub: 'Open forms and last dates', c: '#22c55e' },
  { k: 'upcoming', kind: 'upcoming', icon: '🗓️', name: 'Upcoming', sub: 'Exams coming soon', c: '#f59e0b' },
  { k: 'papers', kind: 'paper', icon: '📄', name: 'Papers', sub: 'Previous year papers', c: '#3b82f6' },
  { k: 'advice', kind: 'tip', icon: '💡', name: 'Advice', sub: 'Guidance from seniors', c: '#ec4899' },
];
// lib/exams.js ke groups ke isi order me
export const ICONS = ['🏛️','🗺️','🇮🇳','🏦','🚆','🪖','👮','👩‍🏫','⚙️','🩺','💉','⚖️','💼','🎓','🔬','🚀','🌾','🛡️','🏭','📜','📮','🧮','🏨','🎨','💻','🕵️','🏅','🗣️','🌍','🤝','⚓','⚡','🗂️','✈️','🏢','🏫'];

export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const nice = (d) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
export const daysLeft = (d) => Math.round((new Date(d) - new Date(today())) / 86400000);

// Jinki last date nikal gayi wo form nahi dikhte
export async function loadItems() {
  const { data } = await supabaseServer().from('gz_padhai').select('*').order('created_at', { ascending: false });
  const now = today();
  return (data || []).filter((x) => x.kind !== 'form' || !x.last_date || x.last_date >= now);
}

export const CSS = `
.pd{max-width:640px}
.pd h1{font-size:clamp(2.4rem,11vw,3.6rem);line-height:1.05;margin:.2rem 0 .4rem}
.pd .lead{font-size:1.05rem;color:#cbd5e1;margin:0 0 1.2rem}
.pd a.row{display:flex;align-items:center;gap:1rem;min-height:92px;padding:1rem 1.1rem;margin-bottom:.9rem;border-radius:22px;border:2px solid var(--c);background:linear-gradient(120deg,color-mix(in srgb,var(--c) 28%,#0b0f1e),#0b0f1e 75%);color:#fff;text-decoration:none;transition:transform .15s}
.pd a.row:active{transform:scale(.97)}
.pd .ic{font-size:2.3rem;flex:none}.pd .nm{flex:1;min-width:0}
.pd .nm b{display:block;font-size:1.35rem;line-height:1.25}.pd .nm small{display:block;font-size:.95rem;color:#cbd5e1;margin-top:.2rem}
.pd .num{font-size:1.5rem;font-weight:900;color:var(--c);flex:none}
.pd a.row.blink{animation:pdb 1.2s ease-in-out infinite}
@keyframes pdb{0%,100%{box-shadow:0 0 4px var(--c)}50%{box-shadow:0 0 26px 3px var(--c)}}
@media(prefers-reduced-motion:reduce){.pd a.row.blink{animation:none;box-shadow:0 0 16px var(--c)}}
.pd .txt{white-space:pre-line;overflow-wrap:anywhere;font-size:1.05rem;line-height:1.7}
.pd .sec{border:2px solid #1e3a8a;border-radius:16px;padding:1rem;margin-bottom:.8rem;background:#0b1020}
.pd .sec h2{font-size:1.25rem;margin:0 0 .5rem;color:#60a5fa}
.pd .empty{text-align:center;padding:2.5rem 1rem;border:2px dashed #475569;border-radius:20px;font-size:1.1rem}
`;
export const Style = () => <style dangerouslySetInnerHTML={{ __html: CSS }} />;
