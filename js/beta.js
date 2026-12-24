(() => {
const D = window.OASIS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, src = (n) => window.OIMG ? window.OIMG[n] : `assets/v2/${n}.webp`;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, fr = () => document.documentElement.lang === 'fr' ? 1 : 0;
const INK = '#071F21', DUO = [['#7BEEFD', INK], ['#FF7A2F', INK], ['#FFE14A', INK], ['#FF3D8B', INK], ['#2B5BFF', '#7BEEFD'], ['#ffffff', INK], [INK, '#7BEEFD']];
const paint = (t, i) => { const d = DUO[i % DUO.length]; t.dataset.c = i % DUO.length; t.style.setProperty('--bg', d[0]); t.style.setProperty('--fg', d[1]); };
const turn = (t, q) => { t._a = (t._a || 0) + q; t.style.setProperty('--a', t._a + 'deg'); };

/* tiles: O A S I S on the line of the sawtooth roof */
const sets = $$('.tiles').map((w) => { const end = w.classList.contains('tiles--end'); return [...'OASIS'].map((l, n) => { const b = document.createElement('span'); b.className = 'tile'; b.style.setProperty('--n', n); b.style.setProperty('--r', end ? 0 : n % 2); b.innerHTML = `<svg aria-hidden="true"><use href="#${l}"/></svg>`; paint(b, end ? n + 2 : [0, 1, 3, 2, 0][n]); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !document.body.classList.contains('is-loading')) hit(b); }); b.addEventListener('click', () => hit(b)); w.append(b); return b; }); });
function hit(b) { let c; const near = $$('.tile', b.parentNode).map((x) => +x.dataset.c); do c = Math.floor(Math.random() * 6); while (near.includes(c)); paint(b, c); turn(b, 90); clearTimeout(b._t); b._t = setTimeout(() => { const r = ((b._a % 360) + 360) % 360; if (r) turn(b, 360 - r); }, 1600); }

/* loading: letters tumble while the first photos load, then take their place */
const T = sets[0], pc = $('.open__pc'), shots = [['concert', ['The Alehouse Sessions, April 2026', 'The Alehouse Sessions, avril 2026']], ['club', ['Papillonneer Orchestra, April 2026', 'Papillonneer Orchestra, avril 2026']], ['h-market', ['Potpot Céramique, December 2026', 'Potpot Céramique, décembre 2026']], ['club3', ['L’Enroule, May 2026', 'L’Enroule, mai 2026']], ['h-cocktail', ['Private reception, July 2026', 'Réception privée, juillet 2026']]];
const imgs = shots.map(([n]) => { const i = new Image(); i.src = src(n); return i; });
let real = 0, shown = 0, opened = false; const t0 = performance.now(), MIN = calm ? 300 : 2800;
imgs.slice(0, 3).forEach((i) => { i.decode().catch(() => {}).then(() => { real += 1 / 4; }); }); document.fonts.ready.then(() => { real += 1 / 4; });
let beat = 0; const tum = calm ? 0 : setInterval(() => { const b = T[beat++ % 5]; b._k = (b._k || 0) + 45 * (beat % 3 ? 1 : 2); b.style.setProperty('--k', b._k + 'deg'); paint(b, +b.dataset.c + 1 + (beat % 2)); }, 170);
function open() { if (opened) return; opened = true; clearInterval(tum); pc.textContent = '100'; T.forEach((b, n) => { b.style.setProperty('--k', Math.round((b._k || 0) / 360) * 360 + 'deg'); paint(b, [0, 1, 3, 2, 0][n]); }); setTimeout(() => { document.body.classList.remove('is-loading'); next = performance.now() + 5200; }, calm ? 0 : 520); }
(function step() { if (opened) return; const e = performance.now() - t0, g = e > 6500 ? 1 : Math.min(real, e / MIN); shown += (g - shown) * .14; pc.textContent = Math.round(shown * 100); if (g >= .999 && shown > .99) return open(); requestAnimationFrame(step); })();
$('.open').addEventListener('click', open); addEventListener('keydown', open, { once: true });

/* opening photo: changes square by square */
const cv = $('.open canvas'), x = cv.getContext('2d'); let W = 0, H = 0, cur = 0, nx = 0, p = 1, next = Infinity, seen = true, lt = 0;
const cap = () => { $('.open__cap').textContent = shots[p < .5 ? cur : nx][1][fr()]; };
function cover(im, c) { if (!im.naturalWidth) return; const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; if (c) { x.save(); x.beginPath(); x.rect(...c); x.clip(); } x.drawImage(im, (W - w) / 2, (H - h) * .4, w, h); if (c) x.restore(); }
function draw() { cover(imgs[cur]); if (p < 1 || cur !== nx) { const n = W > H ? 8 : 5, s = W / n, m = Math.ceil(H / s); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = ease(clamp(p * 2.1 - ((i + (m - j)) / (n + m)) * 1.1)); if (!q) continue; const e = s * q + 1; cover(imgs[nx], [i * s + (s - e) / 2, j * s + (s - e) / 2, e, e]); } } }
function size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); draw(); }
new ResizeObserver(size).observe(cv.parentNode); imgs[0].onload = draw; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(cv);
if (!calm) (function run(t) { const dt = Math.min(50, t - lt || 0); lt = t; if (seen && opened) { if (p >= 1 && t > next) { cur = nx; nx = (cur + 1) % imgs.length; p = 0; if (!imgs[nx].naturalWidth) { nx = cur; p = 1; next = t + 1000; } } if (p < 1) { p = Math.min(1, p + dt / 1300); draw(); cap(); if (p === 1) { cur = nx; next = t + 5200; hit(T[Math.floor(Math.random() * 5)]); } } } requestAnimationFrame(run); })(0);

/* door slats, turning shapes, type that widens with the scroll */
const ds = $('.door__slats'); for (let i = 0; i < 10; i++) ds.append(document.createElement('i'));
/* mosaic */
const C = ['#7BEEFD', '#FF7A2F', '#FFE14A', '#FF3D8B', '#ffffff'], G = [['concert', 1], 'S', ['install'], ['h-carpet'], 'A', ['market2'], ['club', 1], ['dinner'], 'O', 'I', ['mats'], ['acoustic', 1], ['beam'], 'A', 'S', ['papi'], ['club2'], ['h-cocktail'], ['expo'], ['walk']];
const INFO = { concert: ['The Alehouse Sessions', '04.2026'], install: ['Lightcore', '09.2025'], 'h-carpet': ['COUP\\E, Playground', '05.2026'], market2: ['Potpot Céramique', '12.2026'], club: ['Papillonneer Orchestra', '04.2026'], dinner: [['Dinner party', 'Dîner'], '09.2026'], mats: ['Das Haus', '06.2026'], acoustic: ['Indies Keeping Secret', '09.2026 · Photo Frin Platteeuw'], beam: ['OASIS Session III', '11.2026'], papi: ['Papillonneer Orchestra', '04.2026'], club2: [['Live evening', 'Soirée live'], 'OASIS.bxl'], 'h-cocktail': [['Private reception', 'Réception privée'], '07.2026'], expo: ['KU Leuven', '05.2026'], walk: [['From the walkway', 'Depuis la coursive'], 'OASIS.bxl'] };
const name = (n) => { const a = INFO[n][0]; return Array.isArray(a) ? a[fr()] : a; }, grid = $('.mosaic__grid'), ph = []; let ci = 0;
G.forEach((g) => { if (typeof g === 'string') { const d = document.createElement('div'); d.className = 'f'; d.setAttribute('aria-hidden', 'true'); d.style.setProperty('--c', C[ci++ % 5]); d.innerHTML = `<svg><use href="#${g}"/></svg>`; grid.append(d); return; } const b = document.createElement('button'), k = ph.length; b.type = 'button'; b.className = 'm' + (g[1] ? ' big' : ''); b.style.setProperty('--c', C[(k + 1) % 5]); b.innerHTML = `<img src="${src(g[0])}" alt="" loading="lazy"><span></span>`; b.addEventListener('click', () => show(k)); ph.push([g[0], b, C[(k + 1) % 5]]); grid.append(b); });
const dl = $('.view'); let at = 0;
function show(k) { at = (k + ph.length) % ph.length; const [n, , c] = ph[at]; $('img', dl).src = src(n); $('img', dl).alt = name(n); $('b', dl).textContent = name(n); $('span', dl).textContent = INFO[n][1]; dl.style.setProperty('--c', c); if (!dl.open) dl.showModal(); }
$('.view__n').onclick = () => show(at + 1); $('.view__p').onclick = () => show(at - 1); $('.view__x').onclick = () => dl.close(); $('.view>img').onclick = () => show(at + 1);
dl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); }); dl.addEventListener('close', () => ph[at][1].focus({ preventScroll: true }));
function names() { ph.forEach(([n, b]) => { $('span', b).innerHTML = ''; $('span', b).append(name(n)); const s = document.createElement('small'); s.textContent = INFO[n][1]; $('span', b).append(s); b.setAttribute('aria-label', name(n)); }); cap(); }
new MutationObserver(names).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); names();

const door = $('.door'), txt = $('.door__txt'), st = $$('.stretch'), fs = $$('.f'), vs = $$('.verbs li'), al = $('.ag__left'); let q = false;
const bar = $('.bar'), yel = $('.route');
function scroll() {
  { const y = yel.getBoundingClientRect(); bar.classList.toggle('alt', y.top < 40 && y.bottom > 40); }
  q = false; const vh = innerHeight, dr = door.getBoundingClientRect(), t = clamp((-dr.top - vh * .18) / (dr.height - vh * 1.45));
  if (dr.bottom > 0 && dr.top < vh) { const s = [...ds.children]; s.forEach((e, i) => { const k = clamp(t * 1.5 - (9 - i) / 9 * .5); e.style.transform = `scaleY(${1 - ease(k)})`; }); txt.style.setProperty('--c', clamp(t * 1.5 - .08) * 108 + '%'); }
  st.forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return; e.style.setProperty('--w', 62 + 63 * ease(clamp((vh - r.top) / (vh * .62))) + '%'); });
  if (calm) return; const r = (e, f = 180) => { const b = e.getBoundingClientRect(); return b.bottom < 0 || b.top > vh ? null : (b.top + b.height / 2 - vh / 2) / vh * f; };
  fs.forEach((e, i) => { const v = r(e, i % 2 ? 180 : -180); if (v !== null) e.style.setProperty('--rot', Math.round(v / 90) * 90 + ease(clamp(Math.abs(v / 90 - Math.round(v / 90)) * 2)) * 45 * Math.sign(v / 90 - Math.round(v / 90)) + 'deg'); });
  vs.forEach((e, i) => { const v = r(e, i % 2 ? 160 : -160); if (v !== null) { const k = Math.abs(v) < 24 ? 0 : v - 24 * Math.sign(v); e.style.setProperty('--rot', k + 'deg'); e.style.setProperty('--s', 1 - Math.min(.4, Math.abs(k) / 260)); } });
  const a = al.getBoundingClientRect(); if (a.top < vh && a.bottom > 0) al.style.setProperty('--rot', (vh - a.top) / vh * 45 + 'deg');
}
addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(scroll); } }, { passive: true }); addEventListener('resize', scroll); scroll();
})();
