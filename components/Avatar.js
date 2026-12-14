'use client';
import { useState } from 'react';
import { thumbUrl } from '@/lib/thumb';

// A small photo. It loads the tiny copy (about 10 KB instead of 200 KB).
// If the tiny copy does not exist yet, it quietly shows the full photo instead.
export default function Avatar({ src, alt = '', ...rest }) {
  const [bad, setBad] = useState(false);
  if (!src) return null;
  return <img {...rest} src={bad ? src : thumbUrl(src)} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}
