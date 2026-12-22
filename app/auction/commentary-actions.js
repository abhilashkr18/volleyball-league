'use server';
import { supabaseServer } from '@/lib/supabase/server';
import { lotHistory } from '@/lib/lotHistory';

// Sirf safe details (phone / DOB / emergency kabhi nahi) commentary ke liye.
export async function getCommentary(lotId) {
  const sb = supabaseServer();
  const { data } = await sb.rpc('reg_commentary', { p_lot: String(lotId) });
  const hist = await lotHistory(sb, String(lotId)).catch(() => null);
  return { ...(data || {}), hist };
}
