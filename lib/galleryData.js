// Loads a batch of gallery photos with like counts, "liked by this device" and comments.
export async function getFeed(sb, { sport, offset = 0, limit = 8, voter = '' }) {
  let sportId = null;
  if (sport) {
    const { data: s } = await sb.from('sports').select('id').eq('slug', sport).maybeSingle();
    sportId = s?.id;
    if (!sportId) return { items: [], more: false };
  }
  let q = sb.from('photos').select('id,image_url,caption,created_at,sports(name,slug)')
    .order('created_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + limit);
  if (sportId) q = q.eq('sport_id', sportId);
  const { data } = await q;
  const more = (data || []).length > limit;
  const rows = (data || []).slice(0, limit);
  const ids = rows.map((r) => String(r.id));
  let stats = [];
  let comments = [];
  if (ids.length) {
    const [s, c] = await Promise.all([
      sb.rpc('gallery_stats', { p_ids: ids, p_voter: voter }),
      sb.from('photo_comments').select('id,photo_id,name,body,created_at').in('photo_id', ids).order('created_at'),
    ]);
    stats = s.data || [];
    comments = c.data || [];
  }
  const items = rows.map((r) => {
    const id = String(r.id);
    const st = stats.find((x) => x.photo_id === id);
    return {
      id, image_url: r.image_url, caption: r.caption, created_at: r.created_at,
      sport: r.sports?.name || 'General', slug: r.sports?.slug || '',
      likes: st?.likes || 0, liked: !!st?.liked,
      comments: comments.filter((x) => x.photo_id === id).map((x) => ({ id: x.id, name: x.name, body: x.body, created_at: x.created_at })),
    };
  });
  return { items, more };
}
