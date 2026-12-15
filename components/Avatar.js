'use client';
import { useState } from 'react';
import { thumbUrl } from '@/lib/thumb';

// A photo that loads a smaller copy: thumb="sm" for avatars and logos (about 10 KB),
// thumb="md" for cards and gallery photos (about 60 KB). The full photo is about 200 KB.
// If the smaller copy does not exist yet, it quietly shows the full photo instead.
export default function Avatar({ src, alt = '', thumb = 'sm', ...rest }) {
  const [bad, setBad] = useState(false);
  if (!src) return null;
  return <img {...rest} src={bad ? src : thumbUrl(src, thumb)} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}
