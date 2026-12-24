(() => {
const D = window.OASIS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const src = (n) => `assets/v2/${n}.webp`, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let L = 0;
try { L = (new URLSearchParams(location.search).get('lang') || localStorage.getItem('oasis-lang')) === 'fr' ? 1 : 0; } catch {}
const store = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

/* ---------- Hero: aligned photos, revealed slat by slat ---------- */
const hero = $('.hero'), hc = $('.hero canvas'), hx = hc.getContext('2d'), shots = ['h-empty', 'h-carpet', 'h-cocktail', 'h-market'];
const imgs = shots.map((n) => { const i = new Image(); i.src = src(n); i.onload = () => { heroDirty = true; tick(); }; return i; });
let heroDirty = true, hw = 0, hh = 0, state = -1, auto = 0, autoT = null;
function sizeHero() { const r = hc.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); hw = hc.width = Math.round(r.width * d); hh = hc.height = Math.round(r.height * d); heroDirty = true; }
function cover(im, clip) {
  if (!im.complete || !im.naturalWidth) return;
  const s = Math.max(hw / im.naturalWidth, hh / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
  if (clip) { hx.save(); hx.beginPath(); hx.rect(...clip); hx.clip(); }
  hx.drawImage(im, (hw - w) * .56, (hh - h) * .74, w, h);
  if (clip) hx.restore();
}
function drawHero(p) {
  const n = shots.length - 1, x = clamp(p) * n, i = Math.min(n - 1, Math.floor(x)), f = clamp((x - i - .22) / .56);
  cover(imgs[i]);
  if (f > 0) {
    const K = hw / hh < .9 ? 7 : 15, sw = hw / K;
    for (let j = 0; j < K; j++) {
      const q = calm ? (f > .5 ? 1 : 0) : ease(clamp(f * 1.7 - (j / K) * .7)); if (!q) continue;
      const h = hh * q, y = j % 2 ? hh - h : 0, X = Math.floor(j * sw), W = Math.ceil(sw) + 1;
      cover(imgs[i + 1], [X, y, W, h]);
      if (q < 1) { hx.fillStyle = '#7BEEFD'; hx.fillRect(X, j % 2 ? y : h - 3, W, Math.max(3, hh * .006)); }
    }
  }
  const s = f > .5 ? i + 1 : i;
  if (s !== state) { state = s; $$('.roll i').forEach((e, k) => { e.className = k === s ? 'is-on' : k < s ? 'is-out' : ''; }); $$('.ticks button').forEach((b, k) => { b.classList.toggle('is-on', k === s); b.setAttribute('aria-pressed', k === s); }); }
}
const heroP = () => { const r = hero.getBoundingClientRect(); return clamp((64 - r.top) / (r.height - innerHeight)); };
let queued = false;
function tick() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; const r = hero.getBoundingClientRect(); if (r.bottom > 0 || heroDirty) { heroDirty = false; drawHero(heroP()); } }); }
addEventListener('scroll', tick, { passive: true });
$$('.ticks button').forEach((b) => b.addEventListener('click', () => { const r = hero.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - 64 + (r.height - innerHeight) * (+b.dataset.i / 3), behavior: calm ? 'auto' : 'smooth' }); }));

/* ---------- Axonometric: real hall (12.05 x 14.79 m), moving furniture ---------- */
const HW = 12.05, HD = 14.79, SAW = [[0, 6.04], [1.5, 7.68], [7.3, 4.97], [9.39, 7.68], [14.79, 4.84]], MY = 2.15, MT = .3, VX = 9.48, Z0 = 2.42, Z1 = 12.35, N = 96;
const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// piece: [kind, x, z, w, h, d, y, tone]   kinds: b box, c round, p person
const box = (x, z, w, h, d, t = 0, y = 0) => ['b', x, z, w, h, d, y, t], cyl = (x, z, w, h, t = 0, y = 0) => ['c', x, z, w, h, w, y, t], man = (x, z, y = 0, h = 1.68) => ['p', x, z, .36, h, .36, y, 2];
const LAY = {
  empty: () => [man(5.4, 7.4)],
  expo: () => [box(3, 4.6, .14, 2.6, 3.2, 1), box(6.6, 4.4, 3, 2.6, .14, 1), box(6.4, 8.8, .14, 2.6, 3.2, 1), box(2.8, 10.2, 3, 2.6, .14, 1), box(4.8, 6.6, .7, 1, .7), box(8.2, 7, .7, 1.2, .7), box(1.4, 7.4, .7, 1, .7), box(4.6, 11.6, .7, 1, .7), box(8.4, 11, .7, .8, .7), man(4, 5.6), man(5.4, 8), man(7.4, 5.6), man(1.9, 8.4), man(7.3, 9.9), man(10.8, 6.6, 2.45), man(10.9, 7.2, 2.45)],
  concert: () => { const p = [box(1.5, 7.4, 2.4, .5, 6, 1), box(3.1, 3.7, .7, 1.8, .7, 2), box(3.1, 11.1, .7, 1.8, .7, 2), man(1.6, 5.8, .5), man(1.9, 7.4, .5), man(1.6, 9, .5)]; for (let i = 0; i < 64; i++) p.push(man(4 + rnd(i) * 5.1, 2.9 + rnd(i + 200) * 9, 0, 1.55 + rnd(i + 9) * .3)); for (let i = 0; i < 9; i++) p.push(man(10, 3.4 + i * 1, 2.45)); return p; },
  round: () => { const p = [cyl(4.8, 7.4, 2.6, .12, 1), man(4.3, 7), man(5.3, 7.1), man(4.8, 8.1)]; [[2.5, 14], [3.35, 20], [4.15, 26]].forEach(([r, n], k) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k * .2, x = 4.8 + Math.cos(a) * r, z = 7.4 + Math.sin(a) * r; p.push(box(x, z, .42, .45, .42)); } }); return p; },
  floor: () => { const p = [box(4.8, 7.4, 8.6, .04, 9.2, 1), box(1.2, 5, .8, .9, .6, 2, .04), box(1.2, 10, .8, .9, .6, 2, .04), man(4.6, 6.8, .04), man(5.4, 7.9, .04)]; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 2.3 + rnd(i) * 1.7; p.push(box(4.8 + Math.cos(a) * r, 7.4 + Math.sin(a) * r, i % 3 ? .6 : 1.6, i % 3 ? .16 : .26, .55, i % 3 ? 0 : 2, .04)); } return p; },
  cocktail: () => { const p = [box(1.1, 7.4, .9, .9, 7, 1), box(8.6, 11.4, 1.6, 1.05, .7, 2)]; [[3.6, 4], [6.2, 3.9], [8.4, 5.6], [4.9, 6.4], [7, 7.8], [3.9, 9], [5.8, 10.6], [8.4, 9.2]].forEach(([x, z], i) => { p.push(cyl(x, z, .8, 1.1)); for (let k = 0; k < 3; k++) { const a = k * 2.1 + i; p.push(man(x + Math.cos(a) * .85, z + Math.sin(a) * .85)); } }); return p; },
  dinner: () => { const p = []; [2.6, 6.8].forEach((x) => { for (let i = 0; i < 4; i++) p.push(box(x, 4.1 + i * 2.2, 1, .75, 2.16, 1)); for (let i = 0; i < 12; i++) p.push(box(x - .85, 3.4 + i * .74, .42, .45, .42), box(x + .85, 3.4 + i * .74, .42, .45, .42)); for (let i = 0; i < 4; i++) p.push(cyl(x, 4.1 + i * 2.2, .12, .35, 2, .75)); }); p.push(man(4.7, 6), man(4.7, 9.6)); return p; },
  market: () => { const p = []; [1.2, 4.4, 5.6, 8.6].forEach((x, a) => { for (let i = 0; i < 4; i++) { const z = 3.9 + i * 2.3; p.push(box(x, z, .85, .78, 1.9, a % 2)); p.push(cyl(x, z - .5, .3, .3, 2, .78), cyl(x, z + .4, .4, .18, 0, .78)); } }); for (let i = 0; i < 22; i++) p.push(man((i % 2 ? 2.7 : 7.1) + rnd(i) * .7, 3 + rnd(i + 50) * 9)); return p; },
  show: () => { const p = [man(4, 6.6), man(5.6, 8.2), box(1, 4, .7, 1.6, .7, 2), box(1, 10.8, .7, 1.6, .7, 2)]; for (let i = 0; i < 12; i++) p.push(box(2.4 + i * .62, 3.2, .5, .14, .5, i % 2), box(2.4 + i * .62, 11.7, .5, .14, .5, i % 2)); for (let i = 0; i < 12; i++) p.push(box(8.9, 3.9 + i * .64, .5, .14, .5, i % 2), box(8.1, 4.2 + i * .6, .5, .14, .5, 0)); return p; },
};
const sets = D.layouts.map((l) => { const p = LAY[l.id]().slice(0, N); p.sort((a, b) => a[1] - b[1]); while (p.length < N) { const i = p.length; p.push(['b', 1 + (i * 1.7) % 9, 3 + (i * 2.3) % 9, 0, 0, 0, 0, 0]); } return p; });
const ac = $('.axo canvas'), ax = ac.getContext('2d'); let aw = 0, ah = 0, A = .62, At = .62, cur = 1, prev = 0, mt = 0, axoOn = false, last = 0, u = 1;
const El = .62, sE = Math.sin(El), cE = Math.cos(El);
function sizeAxo() { const r = ac.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); aw = ac.width = Math.round(r.width * d); ah = ac.height = Math.round(r.height * d); }
let sA = 0, cA = 1;
const pr = (x, y, z) => { const X = x - HW / 2, Z = z - HD / 2, r = X * sA + Z * cA, v = X * cA - Z * sA; return [aw / 2 + r * u, ah * .67 - (y * cE + v * sE) * u]; };
const poly = (pts, fill, stroke, lw = 1) => { ax.beginPath(); pts.forEach((p, i) => { const q = pr(...p); i ? ax.lineTo(...q) : ax.moveTo(...q); }); if (fill) { ax.closePath(); ax.fillStyle = fill; ax.fill(); } if (stroke) { ax.strokeStyle = stroke; ax.lineWidth = lw * u / 32; ax.stroke(); } };
const TONE = [['#fff', '#DCEAEA', '#C7DCDC'], ['#7BEEFD', '#58D3E4', '#45BFD1'], ['#0F3B3E', '#0B2E30', '#082426']], INK = '#0F3B3E';
function slab(x0, z0, x1, z1) { return [[x0, MY + MT, z0], [x1, MY + MT, z0], [x1, MY + MT, z1], [x0, MY + MT, z1]]; }
function piece(k, x, z, w, h, d, y, t) {
  if (k === 'p') { if (h < .2) return; ax.strokeStyle = INK; ax.lineCap = 'round'; ax.lineWidth = u * .2; const a = pr(x, y + .1, z), b = pr(x, y + h - .42, z), c = pr(x, y + h - .12, z); ax.beginPath(); ax.moveTo(...a); ax.lineTo(...b); ax.stroke(); ax.beginPath(); ax.arc(c[0], c[1], u * .14, 0, 7); ax.fillStyle = INK; ax.fill(); return; }
  if (w < .03) return; const T = TONE[t], X0 = x - w / 2, X1 = x + w / 2, Z0_ = z - d / 2, Z1_ = z + d / 2, Y = y + h, lw = .9;
  if (k === 'c') { const c = pr(x, Y, z), b = pr(x, y, z), R = w / 2 * u; ax.lineWidth = lw * u / 32; ax.strokeStyle = INK; ax.fillStyle = T[1]; ax.beginPath(); ax.ellipse(b[0], b[1], R, R * sE, 0, 0, Math.PI); ax.lineTo(c[0] - R, c[1]); ax.lineTo(c[0] + R, c[1]); ax.closePath(); ax.fill(); ax.stroke(); ax.fillStyle = T[0]; ax.beginPath(); ax.ellipse(c[0], c[1], R, R * sE, 0, 0, 7); ax.fill(); ax.stroke(); return; }
  poly([[X0, y, Z0_], [X0, y, Z1_], [X0, Y, Z1_], [X0, Y, Z0_], [X0, y, Z0_]], T[1], INK, lw);
  const zf = sA > 0 ? Z1_ : Z0_; poly([[X0, y, zf], [X1, y, zf], [X1, Y, zf], [X0, Y, zf], [X0, y, zf]], T[2], INK, lw);
  poly([[X0, Y, Z0_], [X1, Y, Z0_], [X1, Y, Z1_], [X0, Y, Z1_], [X0, Y, Z0_]], T[0], INK, lw);
}
function rail(x0, z0, x1, z1) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.1), y = MY + MT; poly([[x0, y + 1, z0], [x1, y + 1, z1]], null, '#0E7486', 1.6); poly([[x0, y + .5, z0], [x1, y + .5, z1]], null, '#0E7486', .8); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; poly([[x, y, z], [x, y + 1, z]], null, '#0E7486', .9); } }
function drawAxo() {
  sA = Math.sin(A); cA = Math.cos(A); u = Math.min(aw / 19.6, ah / 18.2); ax.clearRect(0, 0, aw, ah);
  poly([[0, 0, 0], [HW, 0, 0], [HW, 0, HD], [0, 0, HD], [0, 0, 0]], '#fff', INK, 2);
  // far walls: east gable (sawtooth), then the long wall that faces the camera
  poly([[HW, 0, 0], ...SAW.map(([z, y]) => [HW, y, z]), [HW, 0, HD]], '#E3EFEF', INK, 2);
  const wz = sA > 0 ? 0 : HD, wy = sA > 0 ? 6.04 : 4.84; poly([[0, 0, wz], [0, wy, wz], [HW, wy, wz], [HW, 0, wz], [0, 0, wz]], '#D7E7E7', INK, 2);
  // walkway against the far walls, drawn before the furniture; the near one is only outlined after
  const N_ = [0, 0, HW, Z0], S_ = [0, Z1, HW, HD], E_ = [VX, Z0, HW, Z1], far = sA > 0 ? N_ : S_, near = sA > 0 ? S_ : N_;
  const P = sets[prev], C = sets[cur], items = [];
  for (let i = 0; i < N; i++) { const a = P[i], b = C[i], q = ease(clamp(mt * 1.55 - (i / N) * .55)), l = (m) => a[m] + (b[m] - a[m]) * q; const lift = calm ? 0 : Math.sin(q * Math.PI) * (1.1 + rnd(i) * 1.6); const it = [q < .5 ? a[0] : b[0], l(1), l(2), l(3), l(4), l(5), l(6) + lift, q < .5 ? a[7] : b[7]]; it.v = (it[1]) * cA - it[2] * sA - it[6] * .02; items.push(it); }
  items.sort((a, b) => (b[4] < .06 && b[3] > 5 ? 1 : 0) - (a[4] < .06 && a[3] > 5 ? 1 : 0) || b.v - a.v);
  const low = items.filter((i) => i[6] < 2.3 || i[1] < VX), up = items.filter((i) => !(i[6] < 2.3 || i[1] < VX));
  for (const z of [Z0 - .2, 7.4, Z1 + .2]) poly([[VX + .15, 0, z], [VX + .15, MY, z]], null, INK, 4);
  poly(slab(...far), '#F6FBFB', INK, 1.4); poly(slab(...E_), '#F6FBFB', INK, 1.4);
  const fz = sA > 0 ? Z0 : Z1; poly([[0, MY, fz], [VX, MY, fz], [VX, MY + MT, fz], [0, MY + MT, fz], [0, MY, fz]], '#fff', INK, 1.4); poly([[VX, MY, Z0], [VX, MY, Z1], [VX, MY + MT, Z1], [VX, MY + MT, Z0], [VX, MY, Z0]], '#fff', INK, 1.4);
  up.forEach((i) => piece(...i)); rail(0, fz, VX, fz); rail(VX, Z0, VX, Z1); low.forEach((i) => piece(...i));
  const nz = sA > 0 ? Z1 : Z0; ax.setLineDash([u * .22, u * .18]); poly([...slab(...near), slab(...near)[0]], null, INK, 1); poly([[0, 0, sA > 0 ? HD : 0], [0, sA > 0 ? 4.84 : 6.04, sA > 0 ? HD : 0], [HW, sA > 0 ? 4.84 : 6.04, sA > 0 ? HD : 0]], null, INK, .8); ax.setLineDash([]);
}
function loop(t) { if (!axoOn) return; const dt = Math.min(50, t - last || 16); last = t; const moving = mt < 1 || Math.abs(At - A) > .001; if (mt < 1) mt = calm ? 1 : Math.min(1, mt + dt / 1500); A += (At - A) * .12; if (moving || axoDirty) { axoDirty = false; drawAxo(); } requestAnimationFrame(loop); }
let axoDirty = true, down = null;
const axo = $('.axo');
axo.addEventListener('pointerdown', (e) => { down = [e.clientX, At]; stopAuto(); });
addEventListener('pointermove', (e) => { if (down) { At = clamp(down[1] - (e.clientX - down[0]) * .005, -1.15, 1.15); if (Math.abs(At) < .06) At = .06 * Math.sign(At || 1); } });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { down = null; });

const list = $('.layouts__list');
D.layouts.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.addEventListener('click', () => { stopAuto(); pick(i); }); list.append(b); });
list.addEventListener('keydown', (e) => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); stopAuto(); pick((cur + s + D.layouts.length) % D.layouts.length); list.children[cur].focus(); } });
function label() {
  const l = D.layouts[cur]; [...list.children].forEach((b, i) => { b.textContent = D.layouts[i].n[L]; b.setAttribute('aria-checked', i === cur); b.tabIndex = i === cur ? 0 : -1; });
  $('.proof b').textContent = l.who[L]; $('.proof span').textContent = l.when[L]; $('.js-desc').textContent = l.d[L];
  const c = $('.js-plan'); c.textContent = (L ? 'Prévoir : ' : 'Plan this: ') + l.n[L].toLowerCase();
  c.href = 'mailto:info.oasisbxl@gmail.com?subject=' + encodeURIComponent((L ? 'Projet à OASIS.bxl : ' : 'Project at OASIS.bxl: ') + l.n[L]);
}
function pick(i, first) {
  if (i === cur && !first) return; if (!first) prev = cur; cur = i; mt = first ? 1 : 0; axoDirty = true; label();
  const w = $('.proof__img'), im = new Image(); im.alt = D.layouts[i].n[L] + ', ' + D.layouts[i].who[L]; im.src = src(D.layouts[i].img); im.onload = () => { w.append(im); while (w.children.length > 2) w.firstChild.remove(); };
  if (innerWidth <= 1000) { const b = list.children[i]; list.scrollTo({ left: b.offsetLeft - 24, behavior: calm ? 'auto' : 'smooth' }); }
}
function stopAuto() { auto = 1; clearInterval(autoT); }

/* ---------- Light ---------- */
const slats = $('.slats');
D.light.forEach(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'slat' + (i === 3 ? ' is-on' : ''); b.style.setProperty('--i', i); b.innerHTML = `<img src="${src(n)}" alt="" loading="lazy"><span></span>`; const on = () => $$('.slat').forEach((s) => { s.classList.toggle('is-on', s === b); s.setAttribute('aria-pressed', s === b); }); b.setAttribute('aria-pressed', i === 3); b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on()); b.addEventListener('focus', on); b.addEventListener('click', on); slats.append(b); });

/* ---------- Past ---------- */
const ol = $('.index ol'), peek = $('.peek');
D.past.forEach((p) => { const li = document.createElement('li'); li.innerHTML = `<img src="${src(p[4])}" alt="" loading="lazy"><b></b><span></span><time>${p[3]}</time>`; $('b', li).textContent = p[0]; li.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; peek.innerHTML = `<img src="${src(p[4])}" alt="">`; peek.classList.add('on'); }); ol.append(li); });
ol.addEventListener('pointerleave', () => peek.classList.remove('on'));
ol.addEventListener('pointermove', (e) => { peek.style.transform = `translate(${Math.min(e.clientX + 24, innerWidth - 340)}px,${clamp(e.clientY - 120, 80, innerHeight - 250)}px)`; });

/* ---------- Language ---------- */
const en = {}; $$('[data-t]').forEach((e) => { en[e.dataset.t] = e.textContent; });
function speak() {
  document.documentElement.lang = L ? 'fr' : 'en'; $$('[data-t]').forEach((e) => { e.textContent = L ? D.fr[e.dataset.t] : en[e.dataset.t]; });
  const b = $('.lang'); b.textContent = L ? 'EN' : 'FR'; b.setAttribute('aria-label', L ? 'Switch to English' : 'Passer en français'); label();
  D.light.forEach((l, i) => { $('span', slats.children[i]).textContent = l[1 + L]; slats.children[i].setAttribute('aria-label', l[1 + L]); });
  D.past.forEach((p, i) => { $('span', ol.children[i]).textContent = p[1 + L]; });
}
$('.lang').addEventListener('click', () => { L ^= 1; store('oasis-lang', L ? 'fr' : 'en'); speak(); });

/* ---------- Boot ---------- */
speak(); sizeHero(); sizeAxo(); pick(1, true); drawAxo(); tick();
new ResizeObserver(() => { sizeHero(); tick(); }).observe(hc.parentNode); new ResizeObserver(() => { sizeAxo(); axoDirty = true; if (!axoOn) drawAxo(); }).observe(axo);
new IntersectionObserver(([e]) => { const was = axoOn; axoOn = e.isIntersecting; if (axoOn && !was) requestAnimationFrame(loop); clearInterval(autoT); if (axoOn && !auto && !calm) autoT = setInterval(() => pick((cur + 1) % D.layouts.length), 4200); }, { threshold: .35 }).observe(axo);
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
$$('.slats,.section,.trio figure,.work figure').forEach((e) => io.observe(e));
})();
