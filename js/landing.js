(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const fr = () => root.lang === 'fr' ? 1 : 0, src = (n) => `assets/v2/${n}.webp`;
const A = '#7BEEFD', P = '#CFF9FE', M = '#36CFE3', W = '#fff', K = '#000';

/* Five squares: two alternating tints, the pair changes over time, letters make a quarter turn */
const PAIRS = [[[A, K], [W, K]], [[A, K], [M, K]], [[W, K], [A, K]], [[A, K], [K, A]], [[P, K], [A, K]]];
const paint = (e, c) => { e.style.setProperty('--bg', c[0]); e.style.setProperty('--fg', c[1]); }, turn = (e, d) => { e._a = (e._a || 0) + d; e.style.setProperty('--a', e._a + 'deg'); };
const letter = (l, n) => { const s = document.createElement('span'); s.style.setProperty('--n', n); s.innerHTML = `<svg aria-hidden="true"><use href="#g${l}"/></svg>`; return s; };
const diag = $('.diag'), sq = [...'OASIS'].map((l, n) => { const s = letter(l, n); s.className = 'sq'; paint(s, PAIRS[0][n % 2]); s.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') quarter(s); }); s.addEventListener('click', () => quarter(s)); diag.append(s); return s; });
function quarter(s) { if (s._t) return; const d = s === sq[3] ? 180 : 90; turn(s, d); s._t = setTimeout(() => { turn(s, 360 - d); s._t = setTimeout(() => { s._t = 0; }, 700); }, 1100); }
let pair = 0, seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($('.op'));
if (!calm) setInterval(() => { if (!seen || document.hidden || document.body.classList.contains('is-loading')) return; pair = (pair + 1) % PAIRS.length; sq.forEach((s, n) => setTimeout(() => { paint(s, PAIRS[pair][n % 2]); if (n % 2 === pair % 2) quarter(s); }, n * 110)); }, 4600);

/* Contact stamp: zigzag edge drawn to the size of the button */
const zig = (w, h, t) => { const nx = Math.max(2, Math.round(w / t)), ny = Math.max(2, Math.round(h / t)), a = w / nx, b = h / ny, d = t / 2, p = [];
  for (let i = 0; i < nx; i++) p.push([i * a + (i ? 0 : d), d], [(i + .5) * a, 0]); for (let i = 0; i < ny; i++) p.push([w - d, i * b + (i ? 0 : d)], [w, (i + .5) * b]);
  for (let i = nx; i > 0; i--) p.push([i * a - (i === nx ? d : 0), h - d], [(i - .5) * a, h]); for (let i = ny; i > 0; i--) p.push([d, i * b - (i === ny ? d : 0)], [0, (i - .5) * b]);
  return `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`; };
const stamp = $('.stamp'), cut = () => { const w = stamp.offsetWidth, h = stamp.offsetHeight, g = parseFloat(getComputedStyle(root).fontSize) * .42; stamp.style.setProperty('--z1', zig(w, h, 13)); stamp.style.setProperty('--z2', zig(w - 2 * g, h - 2 * g, 13)); };
new ResizeObserver(cut).observe(stamp); cut();

/* The room: facts take turns in the octagon */
const oct = $('.oct'), facts = $$('.oct>span'); let f = 0, hold = 0; const fact = () => { f = (f + 1) % facts.length; facts.forEach((e, i) => e.classList.toggle('on', i === f)); };
oct.addEventListener('click', () => { hold = Date.now() + 9000; fact(); }); if (!calm) setInterval(() => { if (Date.now() > hold && !document.hidden) fact(); }, 3200);

/* Photographs */
const INFO = { concert: ['The Alehouse Sessions', '04.2026'], install: ['Lightcore', '09.2025'], 'h-carpet': ['COUP\\E, Playground', '05.2026'], market2: ['Potpot Céramique', '12.2026'], club: ['Papillonneer Orchestra', '04.2026'], dinner: [['Dinner party', 'Dîner'], '09.2026'], mats: ['Das Haus', '06.2026'], acoustic: ['Indies Keeping Secret', '09.2026 · Photo Frin Platteeuw'], beam: ['OASIS Session III', '11.2026'], papi: ['Papillonneer Orchestra', '04.2026'], club2: [['Live evening', 'Soirée live'], 'OASIS.bxl'], 'h-cocktail': [['Private reception', 'Réception privée'], '07.2026'], expo: ['KU Leuven', '05.2026'], walk: [['From the walkway', 'Depuis la coursive'], 'OASIS.bxl'] };
const name = (n) => { const a = INFO[n][0]; return Array.isArray(a) ? a[fr()] : a; }, grid = $('.gr'), ph = [], LT = [];
[...'OASIS'].forEach((l, n) => { const s = letter(l, n); s.className = 'l'; s.setAttribute('aria-hidden', 'true'); s.style.gridArea = `${n + 1}/${n + 1}`; paint(s, [[A, K], [W, K]][n % 2]); grid.append(s); LT.push(s); });
const add = (n, area) => { const b = document.createElement('button'), k = ph.length; b.type = 'button'; if (area) { b.className = 'wide'; b.style.gridArea = area; } b.innerHTML = `<img src="${src(n)}" alt="" loading="lazy"><span></span>`; b.addEventListener('click', () => show(k)); ph.push([n, b]); grid.append(b); };
add('concert', '1/4/span 2/span 2'); add('club', '4/1/span 2/span 2'); ['install', 'h-carpet', 'market2', 'dinner', 'mats', 'acoustic', 'papi', 'beam', 'h-cocktail', 'expo', 'walk', 'club2'].forEach((n) => add(n));
const dl = $('.vw'); let at = 0;
function show(k) { at = (k + ph.length) % ph.length; const n = ph[at][0]; $('img', dl).src = src(n); $('img', dl).alt = name(n); $('b', dl).textContent = name(n); $('span', dl).textContent = INFO[n][1]; if (!dl.open) dl.showModal(); }
$('.vw__n').onclick = () => show(at + 1); $('.vw__p').onclick = () => show(at - 1); $('.vw__x').onclick = () => dl.close();
dl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); }); dl.addEventListener('close', () => ph[at][1].focus({ preventScroll: true }));

/* Agenda: the Linktree is the only source; repo snapshot as fallback */
const MON = [['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']]; let ev = null;
const when = (e) => { const [y, m, d] = e.start.split('-').map(Number), M = MON[fr()], b = e.end ? e.end.split('-').map(Number) : null; return (b ? (b[1] === m ? `${d}–${b[2]} ${M[m - 1]}` : `${d} ${M[m - 1]} – ${b[2]} ${M[b[1] - 1]}`) : `${d} ${M[m - 1]}`) + ' ' + y; };
function row(e) { const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('time'), b = document.createElement('b'), i = document.createElement('span'); if (/^https?:/.test(e.url || '')) { a.href = e.url; a.target = '_blank'; a.rel = 'noopener'; } t.textContent = when(e); t.dateTime = e.start; b.textContent = e.label; i.textContent = '↗'; i.setAttribute('aria-hidden', 'true'); a.append(t, b, i); li.append(a); return li; }
function agenda() { if (!ev) return; const now = new Date(); now.setHours(0, 0, 0, 0); const up = (e) => new Date((e.end || e.start) + 'T23:59:59') >= now, nx = ev.filter(up).sort((a, b) => a.start.localeCompare(b.start)), old = ev.filter((e) => !up(e)).sort((a, b) => b.start.localeCompare(a.start)).slice(0, 8); $('.js-next').replaceChildren(...nx.map(row)); $('.js-none').hidden = nx.length > 0; $('.js-past').replaceChildren(...old.map(row)); $('.js-past').parentNode.hidden = !old.length; }
fetch('/api/linktree').then((r) => r.ok ? r.json() : Promise.reject()).catch(() => fetch('data/linktree.json').then((r) => r.json())).then((d) => { const s = new Set(); ev = (d.groups || []).flatMap((g) => g.items).filter((i) => i.start && !s.has(i.url + i.start) && s.add(i.url + i.start)); agenda(); }).catch(() => {});

if (Date.now() > Date.parse('2027-01-17T23:59:59+01:00')) $('#open-call').remove();

/* Language */
function names() { ph.forEach(([n, b]) => { const s = $('span', b), m = document.createElement('small'); m.textContent = INFO[n][1]; s.replaceChildren(name(n), m); b.setAttribute('aria-label', name(n)); }); $('.js-3d').href = 'maquette/'; agenda(); }
new MutationObserver(names).observe(root, { attributes: true, attributeFilter: ['lang'] }); names();

/* Scroll */
const hd = $('.hd'), op = $('.op'), dia = $('.dia'), rm = $('.rm__img'), nb = $('.nb'), n0 = $('.js-300'), dark = $$('.op,.ag0'), photos = $$('.rm__img,.gr,.tw img'); let q = false, counted = false;
function scroll() {
  q = false; const vh = innerHeight; hd.classList.toggle('past', op.getBoundingClientRect().bottom < vh * .35);
  hd.classList.toggle('on-blue', !dark.some((e) => { const r = e.getBoundingClientRect(); return r.top < 34 && r.bottom > 34; }));
  hd.classList.toggle('quiet', photos.some((e) => { const r = e.getBoundingClientRect(); return r.top < 50 && r.bottom > 20; }));   // links step aside over photographs
  const d = dia.getBoundingClientRect(); if (d.top < vh && d.bottom > 0) { const t = clamp((vh * .75 - d.top) / (d.height - vh * .25)), e = calm ? 1 : ease(t); const need = Math.hypot(innerWidth, vh) / (Math.min(innerWidth, vh) * .66) * 1.08; dia.style.setProperty('--k', (.45 + (need - .45) * e).toFixed(3)); dia.style.setProperty('--o', clamp((1 - t) * 4)); }
  if (!calm) { const r = rm.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) rm.style.setProperty('--y', ((r.top + r.height / 2 - vh / 2) / vh * -6).toFixed(2) + '%'); LT.forEach((e, i) => { const b = e.getBoundingClientRect(), s = b.top < vh * .72; if (b.height && s !== !!e._s) { e._s = s; turn(e, i % 2 ? -360 : 360); } }); }
  if (!counted && nb.getBoundingClientRect().top < vh * .55) { counted = true; if (!calm) { const t0 = performance.now(); (function c(t) { const p = clamp((t - t0) / 1300); n0.textContent = Math.round(300 * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(c); })(t0); } }
}
addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(scroll); } }, { passive: true }); addEventListener('resize', scroll); scroll();
})();
