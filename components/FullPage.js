'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Home ke alawa har page pe upar ka menu aur niche ka footer chhupao, sirf Home button rakho
const CSS = `
body>header.top,body>footer.foot{display:none !important}
body{padding-top:calc(60px + env(safe-area-inset-top,0px))}
.fp-home{position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top,0px));z-index:60;display:flex;align-items:center;gap:.4rem;height:44px;padding:0 1.1rem;border-radius:999px;border:3px solid #22D3EE;background:#0b0716;color:#fff;font-weight:900;text-decoration:none;box-shadow:0 0 16px rgba(34,211,238,.7)}
@media print{.fp-home{display:none}body{padding-top:0}}
`;

export default function FullPage() {
  const path = usePathname();
  // Home pe sab kuch dikhe; TV aur overlay screen ko chhedna nahi
  if (!path || path === '/' || path.startsWith('/tv') || path.startsWith('/overlay')) return null;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href="/" className="fp-home">🏠 Home</Link>
    </>
  );
}
