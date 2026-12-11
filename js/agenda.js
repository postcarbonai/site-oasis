// OASIS.bxl — agenda and links, read from the Linktree (single source), via /api/linktree.
(function () {
  const next = document.querySelector('.js-agenda-next');
  if (!next) return;
  const past = document.querySelector('.js-agenda-past');
  const empty = document.querySelector('.js-agenda-empty');
  const links = document.querySelector('.js-agenda-links');
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = (iso) => { const [y, m, dd] = iso.split('-').map(Number); return { y, m, d: dd }; };
  const fmt = (e) => {
    const a = d(e.start), b = e.end ? d(e.end) : null;
    if (!b) return `${a.d} ${MONTHS[a.m - 1]}`;
    return a.m === b.m ? `${a.d}–${b.d} ${MONTHS[a.m - 1]}` : `${a.d} ${MONTHS[a.m - 1]} – ${b.d} ${MONTHS[b.m - 1]}`;
  };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const isUpcoming = (e) => new Date((e.end || e.start) + 'T23:59:59') >= today;
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const cta = (u) => /passpass|entrytickets|ra\.co|shotgun|eventbrite/.test(host(u)) ? 'Tickets' : 'More info';

  function render(data) {
    const groups = data.groups || [];
    const byTitle = (t) => groups.find((g) => g.title.trim().toLowerCase() === t);
    const dated = groups.flatMap((g) => g.items).filter((i) => i.start);
    const seen = new Set();
    const events = dated.filter((e) => !seen.has(e.url + e.start) && seen.add(e.url + e.start));
    const upcoming = events.filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start));
    const done = events.filter((e) => !isUpcoming(e)).sort((a, b) => b.start.localeCompare(a.start));
    const throwback = (byTitle('events throwback')?.items || []).filter((i) => !i.start);

    next.innerHTML = upcoming.map((e) => `
      <li class="event">
        <a href="${esc(e.url)}" rel="noopener" target="_blank">
          ${e.thumb ? `<img src="${esc(e.thumb)}" alt="" loading="lazy" />` : '<span class="event__ph"></span>'}
          <span class="event__date">${fmt(e)}</span>
          <span class="event__title">${esc(e.label)}</span>
          <span class="event__cta">${cta(e.url)} ↗</span>
        </a>
      </li>`).join('');
    empty.hidden = upcoming.length > 0;

    past.innerHTML = [...done.map((e) => ({ when: `${fmt(e)} ${d(e.start).y}`, t: e.label, u: e.url })), ...throwback.map((e) => ({ when: '', t: e.label, u: e.url }))]
      .slice(0, 8)
      .map((e) => `<li><a href="${esc(e.u)}" rel="noopener" target="_blank"><span>${esc(e.when)}</span>${esc(e.t)}<i>↗</i></a></li>`).join('');

    const cols = ['join us', 'infos'].map(byTitle).filter(Boolean).filter((g) => g.items.length);
    const socials = (data.links || []).filter((l) => !/carrd\.co/.test(l.url));
    if (socials.length) cols.push({ title: 'Follow', items: socials });
    links.innerHTML = cols.map((g) => `
      <div><h3>${esc(g.title.toLowerCase() === 'infos' ? 'Info' : g.title.replace(/\b\w/g, (c) => c.toUpperCase()).replace('Us', 'us'))}</h3>
      <ul>${g.items.map((i) => `<li><a href="${esc(i.url)}" rel="noopener" target="_blank">${esc(i.label)}</a></li>`).join('')}</ul></div>`).join('');
  }

  fetch('/api/linktree')
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch(() => fetch('data/linktree.json').then((r) => r.json()))   // fallback: last snapshot in the repo
    .then(render)
    .catch(() => { empty.hidden = false; });
})();
