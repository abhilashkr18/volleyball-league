'use client';
import { useState } from 'react';

// Buttons above the report: save as PDF (browser print dialog) and share the report link.
export default function ReportActions({ title }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title, text: title, url }); return; }
    } catch { return; }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch {}
  };
  return (
    <div className="rp-bar">
      <button type="button" onClick={() => window.print()}>📄 Download PDF</button>
      <button type="button" className="btn-line" onClick={share}>{copied ? 'Link copied ✓' : '🔗 Share link'}</button>
      <span className="muted">Tip: in the print window choose <b>Save as PDF</b>.</span>
    </div>
  );
}
