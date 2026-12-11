// GET /api/linktree — reads the public OASIS.bxl Linktree and returns its groups and links as JSON.
// The Linktree is the single source for the site's agenda: items titled "DD/MM - Title" become dated events.
// Cached on Vercel's CDN for an hour, then served stale for up to a day while it refreshes.
const SOURCE = 'https://linktr.ee/info.oasisbxl';

function parseDate(title, now = new Date()) {
  // "05/12 & 06/12 - POTPOT", "21/11 - SESSION III", "05/11/2027 - ..."
  const m = title.match(/^\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?:\s*(?:&|-|–|au|to)\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?)?\s*[-–:]\s*(.+)$/);
  if (!m) return null;
  const year = (d, mo, y) => {
    if (y) return y.length === 2 ? 2000 + +y : +y;
    // no year written: pick the one that puts the date closest to today
    const cands = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];
    return cands.reduce((best, c) => Math.abs(new Date(c, mo - 1, d) - now) < Math.abs(new Date(best, mo - 1, d) - now) ? c : best);
  };
  const iso = (d, mo, y) => `${year(+d, +mo, y)}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { start: iso(m[1], m[2], m[3]), end: m[4] ? iso(m[4], m[5], m[6] || m[3]) : null, label: m[7].replace(/\s*-\s*tickets?\s*$/i, '').trim() };
}

function shape(next, now = new Date()) {
  const pp = next.props.pageProps;
  const all = (pp.links || []).filter((l) => !l.locked && l.url);
  const thumb = (l) => (l.modifiers && l.modifiers.thumbnailUrl) || l.thumbnail || null;
  const item = (l) => {
    const date = parseDate(l.title || '', now);
    return { title: l.title, label: date ? date.label : l.title, url: l.url, thumb: thumb(l), start: date && date.start, end: date && date.end };
  };
  const groups = (pp.links || []).filter((l) => l.type === 'GROUP').sort((a, b) => a.position - b.position).map((g) => ({
    title: g.title,
    items: all.filter((l) => l.parent && String(l.parent.id) === String(g.id)).sort((a, b) => a.position - b.position).map(item),
  }));
  const loose = all.filter((l) => !l.parent && l.type !== 'GROUP').sort((a, b) => a.position - b.position).map(item);
  return { source: SOURCE, fetchedAt: now.toISOString(), groups, links: loose };
}

async function handler(req, res) {
  try {
    const r = await fetch(SOURCE, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; oasisbxl-site/1.0)', 'accept-language': 'en' } });
    if (!r.ok) throw new Error('Linktree ' + r.status);
    const html = await r.text();
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) throw new Error('no page data');
    const data = shape(JSON.parse(m[1]));
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.status(502).json({ error: String(e.message || e) });
  }
}

module.exports = handler;
module.exports.shape = shape;
module.exports.parseDate = parseDate;
