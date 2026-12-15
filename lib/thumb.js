// Small copies of the photos. All small copies live in the "media" bucket:
//   thumbs/<path>     small  (240 px)  for round avatars and logos
//   thumbs-md/<path>  medium (720 px)  for cards and gallery photos
// Photos from the "player-photos" bucket get their copies under thumbs/pp/<path> and thumbs-md/pp/<path>.
// thumbUrl() turns a full photo address into the address of its smaller copy.
const PUB = '/storage/v1/object/public/';
// photo bucket -> folder inside thumbs/ and thumbs-md/ ('' means the same path as the original)
export const SOURCES = { media: '', 'player-photos': 'pp/' };
export const SIZES = {
  sm: { prefix: 'thumbs/', side: 240, quality: 0.72 },
  md: { prefix: 'thumbs-md/', side: 720, quality: 0.74 },
};
export const THUMB_PREFIXES = Object.values(SIZES).map((s) => s.prefix);
export const isThumbKey = (key) => THUMB_PREFIXES.some((p) => key.startsWith(p));

export function thumbUrl(url, size = 'sm') {
  if (!url || typeof url !== 'string') return url;
  const i = url.indexOf(PUB);
  if (i < 0) return url;
  const rest = url.slice(i + PUB.length);
  const slash = rest.indexOf('/');
  if (slash < 0) return url;
  const bucket = rest.slice(0, slash);
  const key = rest.slice(slash + 1);
  if (!Object.prototype.hasOwnProperty.call(SOURCES, bucket)) return url;
  if (bucket === 'media' && isThumbKey(key)) return url;
  return url.slice(0, i + PUB.length) + 'media/' + (SIZES[size] || SIZES.sm).prefix + SOURCES[bucket] + key;
}
