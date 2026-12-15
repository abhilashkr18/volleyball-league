// Small copies of the photos in the "media" bucket:
//   thumbs/<path>     small  (240 px)  for round avatars and logos
//   thumbs-md/<path>  medium (720 px)  for cards and gallery photos
// thumbUrl() turns a full photo address into the address of its smaller copy.
const MARK = '/storage/v1/object/public/media/';
export const SIZES = {
  sm: { prefix: 'thumbs/', side: 240, quality: 0.72 },
  md: { prefix: 'thumbs-md/', side: 720, quality: 0.74 },
};
export const THUMB_PREFIXES = Object.values(SIZES).map((s) => s.prefix);
export const isThumbKey = (key) => THUMB_PREFIXES.some((p) => key.startsWith(p));

export function thumbUrl(url, size = 'sm') {
  if (!url || typeof url !== 'string') return url;
  const i = url.indexOf(MARK);
  if (i < 0) return url;
  const key = url.slice(i + MARK.length);
  if (isThumbKey(key)) return url;
  return url.slice(0, i + MARK.length) + (SIZES[size] || SIZES.sm).prefix + key;
}
