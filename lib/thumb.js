// Small copies of the photos in the "media" bucket live under thumbs/<same path>.
// thumbUrl() turns a full photo address into the address of its small copy.
const MARK = '/storage/v1/object/public/media/';
export const THUMB_PREFIX = 'thumbs/';
export const THUMB_SIDE = 240;

export function thumbUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const i = url.indexOf(MARK);
  if (i < 0) return url;
  const key = url.slice(i + MARK.length);
  if (key.startsWith(THUMB_PREFIX)) return url;
  return url.slice(0, i + MARK.length) + THUMB_PREFIX + key;
}
