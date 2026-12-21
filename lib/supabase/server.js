import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function supabaseServer() {
  const store = cookies();
  // If a V+ volunteer is signed in, tell the database who is asking (only used for scoring rules).
  const vol = store.get('gz_vol')?.value;
  const headers = vol && /^[A-Za-z0-9_-]{20,200}$/.test(vol) ? { 'x-gz-vol': vol } : undefined;
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
    ...(headers ? { global: { headers } } : {}),
  });
}
