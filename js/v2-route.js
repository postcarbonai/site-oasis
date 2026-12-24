// Second axonometric: the way in, from rue Berthelot to the Main Room. Cut model (walls at 1.15 m) after the 1:100 plan.
// Metres. x = east, z = south, y = up. Same origin as the layouts drawing (north-west corner of the Main Room).
(() => {
const D = window.OASIS.route, root = document.querySelector('.route'); if (!root) return;
const $ = (s) => root.querySelector(s), cv = $('canvas'), c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const INK = '#0F3B3E', DEEP = '#0E7486', AQ = '#7BEEFD', H = 1.15, EL = .84, sE = Math.sin(EL), cE = Math.cos(EL);
const fr = () => document.documentElement.lang === 'fr' ? 1 : 0;
// floors: [polygon, step it belongs to, or -1 when private]
const S = (x) => -.56 - .1186 * (x + 12.47), Nn = (x) => -3.79 - .1205 * (x + 19.9);
const FL = [
  [[[-41.6, -8], [-37.7, -8.4], [-36.3, 5.6], [-40.2, 6]], 0],
  [[[-37.3, Nn(-37.3)], [-24.7, Nn(-24.7)], [-24.4, S(-24.4)], [-36.9, S(-36.9)]], 0],
  [[[-24.7, Nn(-24.7)], [-19.9, -3.79], [-20.33, -7.19], [-13.36, -8.02], [-12.47, S(-12.47)], [-24.4, S(-24.4)]], 1],
  [[[-13.3, -7.9], [-4.45, -8.95], [-3.58, -1.95], [-3.58, -.3], [-12.45, -.3]], 2],
  [[[-3.58, -1.95], [4.9, -3], [5, -.3], [-3.58, -.3]], 3],
  [[[4.9, -3], [12.35, -3.85], [12.35, -.3], [5, -.3]], 3],
  [[[0, -.1], [12.3, -.1], [12.3, 14.9], [0, 14.9]], 4],
  [[[-37.8, -5.2], [-20.4, -7.2], [-19.9, -3.79], [-37.3, Nn(-37.3)]], -1],
  [[[-4.45, -9.1], [4.1, -10.1], [4.9, -3], [-3.58, -1.95]], -1],
  [[[-12.3, -.1], [0, -.1], [0, 14.9], [-12.3, 14.9]], -1],
];
// walls: [x0, z0, x1, z1, thickness]. Doors are the gaps.
const WL = [
  [-36.9, 2.45, -12.4, -.42, .3], [-37.3, -1.72, -19.95, -3.86, .3], [-37.35, -1.7, -37.8, -5.3, .3], [-37.8, -5.3, -20.4, -7.3, .3], [-20.4, -7.3, -4.45, -9.2, .3], [-4.45, -9.2, 4.15, -10.2, .3],
  [-20.33, -7.2, -20.15, -5.9, .3], [-20.05, -5, -19.9, -3.8, .3],
  [-13.4, -8.1, -12.8, -3.25, .3], [-12.55, -1.1, -12.45, -.3, .3],
  [-4.45, -9.1, -3.62, -1.95, .3], [-3.62, -1.95, 1.1, -2.52, .25], [2.7, -2.72, 4.9, -3, .25], [4.15, -10.2, 4.95, -3, .3],
  [4.93, -3, 5, -2, .2], [5.05, -1.05, 5.1, -.3, .2], [4.95, -3, 12.45, -3.88, .3],
  [10.9, -2.55, 12.3, -2.55, .1], [10.9, -1.5, 12.3, -1.5, .1],
  [-12.4, -.2, -9.4, -.2, .36], [-7.6, -.2, 2.06, -.2, .36], [3.75, -.2, 12.4, -.2, .36],
  [12.35, -3.9, 12.35, 15.1, .36], [-12.4, 15, 12.5, 15, .36], [-12.35, -.2, -12.35, 15, .36], [0, 0, 0, 14.9, .16],
];
const BX = [[-11.3, -4.2, 2.4, 1.1, 1, 1], [-6.4, -6.4, 2.1, .42, .85, 0], [-6.2, -4.7, .9, .36, .9, 1], [-7.9, -5, .8, .42, .8, 0]];   // bar, lounge
for (let i = 0; i < 6; i++) BX.push([11.7, .2 + i * .36 + .5, 1.1, (6 - i) * .19, .34, 0]);
const PP = [[-29, .2], [-17.2, -5.2], [-10.4, -2.9], [-8.6, -3.3], [-5.6, -5.6], [4.6, 5.2], [5.6, 5.9], [7.4, 9.6], [3.2, 10.8]];
const PATH = [[-40.2, 1.6], [-36.9, .5], [-30, -.15], [-24.5, -1], [-17.5, -2.3], [-12.6, -2.15], [-8.8, -2.2], [-4, -1.15], [.6, -1.45], [2.9, -1.5], [2.9, .4], [3.6, 3.6], [6, 7.4]];
const STOP = [.0, .43, .62, .82, 1];
let len = [0]; for (let i = 1; i < PATH.length; i++) len.push(len[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
const LT = len[len.length - 1], at = (t) => { const d = clamp(t) * LT; let i = 1; while (i < len.length - 1 && len[i] < d) i++; const q = (d - len[i - 1]) / (len[i] - len[i - 1]); return [PATH[i - 1][0] + (PATH[i][0] - PATH[i - 1][0]) * q, PATH[i - 1][1] + (PATH[i][1] - PATH[i - 1][1]) * q]; };
const TAG = [[-38.6, 1.6, .2], [-17, -5.4, .2], [-8.6, -6.7, .2], [.6, -1.5, .2], [7.2, 8.4, .2]];
STOP[0] = .06; STOP[1] = len[4] / LT; STOP[2] = len[6] / LT; STOP[3] = len[8] / LT;

let w = 0, h = 0, dpr = 1, tall = false, on = false, last = 0, step = -1, walked = 0, goal = 0, spin = 0, spun = 0, first = true, dirty = true, tour = false;
const cam = { a: 1.36, x: 0, z: 0, u: 10, ox: .5, oy: .5 }; let tgt = { ...cam };
let sA, cA;
const raw = (x, y, z, k = cam) => { const s = Math.sin(k.a), q = Math.cos(k.a), X = x - k.x, Z = z - k.z; return [X * s + Z * q, -(y * cE + (X * q - Z * s) * sE)]; };
const pr = (x, y, z) => { const X = x - cam.x, Z = z - cam.z; return [w * cam.ox + (X * sA + Z * cA) * cam.u, h * cam.oy - (y * cE + (X * cA - Z * sA) * sE) * cam.u]; };
const dep = (x, z) => x * cA - z * sA;
function fit(pts, a, box) { const k = { a, x: 0, z: 0 }; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const [X, Y] = raw(p[0], p[2] || 0, p[1], k); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  const u = Math.min(w * (box[2] - box[0]) / (x1 - x0), h * (box[3] - box[1]) / (y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; // screen offset -> world on the floor
  const s = Math.sin(a), q = Math.cos(a), v = -my / sE; return { a, x: mx * s + v * q, z: mx * q - v * s, u, ox: (box[0] + box[2]) / 2, oy: (box[1] + box[3]) / 2 }; }
const ALL = [[-41.6, -8], [-40.2, 6], [-4.4, -9.3], [4.2, -10.3], [12.5, -3.9], [12.5, 15.2, 0], [12.5, 0, 7.4], [12.5, 9.4, 7.7], [-12.5, 15.2]];
const ZOOM = [[[-41, -6], [-41, 5], [-22, -6], [-22, 4]], [[-27, -7], [-27, 3], [-9, -9], [-9, 2]], [[-16, -9], [-16, 2], [1, -9.5], [1, 3]], [[-7, -5], [-7, 4], [13, -5], [13, 4]], [[-3, -4], [12.5, -4], [-3, 15.2], [12.5, 15.2], [12.5, 0, 7.4], [12.5, 9.4, 7.7]]];
function aim() { const a = (tall ? .3 : 1.36) + spin; tgt = step < 0 ? fit(ALL, a, tall ? [.03, .03, .97, .98] : [.02, .02, .98, .98]) : fit(ZOOM[step], a, tall ? [.05, .05, .95, .95] : [.06, .06, .95, .95]); dirty = true; }
function poly(p, fill, stroke, lw = 1) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw * dpr; c.stroke(); } }
const items = [];
function wall([x0, z0, x1, z1, t]) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.1)), nx = -(z1 - z0) / L * t / 2, nz = (x1 - x0) / L * t / 2;
  for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n; items.push({ k: 'w', a: [x0 + (x1 - x0) * p, z0 + (z1 - z0) * p], b: [x0 + (x1 - x0) * q, z0 + (z1 - z0) * q], n: [nx, nz], e0: i === 0, e1: i === n - 1 }); }
}
WL.forEach(wall); BX.forEach((b) => items.push({ k: 'b', b })); PP.forEach((p) => items.push({ k: 'p', p })); const me = { k: 'm', p: [0, 0] }; items.push(me);
function drawWall(o) {
  const { a, b, n } = o, A = [a[0] + n[0], a[1] + n[1]], B = [b[0] + n[0], b[1] + n[1]], C = [b[0] - n[0], b[1] - n[1]], E = [a[0] - n[0], a[1] - n[1]], P = (p, y) => pr(p[0], y, p[1]);
  const front = dep(...n) < 0, F = front ? [A, B] : [E, C], bk = front ? [E, C] : [A, B]; // visible long side
  poly([P(F[0], 0), P(F[1], 0), P(F[1], H), P(F[0], H)], '#C9DEDE'); 
  const ex = dep(b[0] - a[0], b[1] - a[1]) < 0; if (ex && o.e1) poly([P(B, 0), P(C, 0), P(C, H), P(B, H), P(B, 0)], '#DCEAEA', INK, .9); if (!ex && o.e0) poly([P(A, 0), P(E, 0), P(E, H), P(A, H), P(A, 0)], '#DCEAEA', INK, .9);
  poly([P(A, H), P(B, H), P(C, H), P(E, H)], INK); poly([P(A, H), P(B, H)], null, INK, .8); poly([P(E, H), P(C, H)], null, INK, .8); poly([P(F[0], 0), P(F[1], 0)], null, INK, .9);
}
function drawBox([x, z, bw, bh, bd, t]) { const X0 = x - bw / 2, X1 = x + bw / 2, Z0 = z - bd / 2, Z1 = z + bd / 2, xf = cA > 0 ? X0 : X1, zf = sA > 0 ? Z1 : Z0, T = t ? [AQ, '#58D3E4', '#45BFD1'] : ['#fff', '#DCEAEA', '#C7DCDC'];
  poly([pr(xf, 0, Z0), pr(xf, 0, Z1), pr(xf, bh, Z1), pr(xf, bh, Z0), pr(xf, 0, Z0)], T[1], INK, .9); poly([pr(X0, 0, zf), pr(X1, 0, zf), pr(X1, bh, zf), pr(X0, bh, zf), pr(X0, 0, zf)], T[2], INK, .9); poly([pr(X0, bh, Z0), pr(X1, bh, Z0), pr(X1, bh, Z1), pr(X0, bh, Z1), pr(X0, bh, Z0)], T[0], INK, .9); }
function man([x, z], big) { const u = cam.u * (big ? 1.5 : 1), a = pr(x, .1, z), b = [a[0], a[1] - 1.1 * cE * u], hd = [a[0], b[1] - .42 * u * cE * 1.1]; c.strokeStyle = c.fillStyle = big ? DEEP : INK; c.lineCap = 'round'; c.lineWidth = .24 * u; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.beginPath(); c.arc(hd[0], hd[1], .17 * u, 0, 7); c.fill(); c.lineCap = 'butt'; }
function line(t0, t1, col, lw, dash) { if (t1 <= t0) return; c.beginPath(); const n = 90; for (let i = 0; i <= n; i++) { const p = at(t0 + (t1 - t0) * i / n), q = pr(p[0], .02, p[1]); i ? c.lineTo(...q) : c.moveTo(...q); } c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); }
function draw() {
  sA = Math.sin(cam.a); cA = Math.cos(cam.a); c.clearRect(0, 0, w, h);
  const cur = step >= 0 ? step : STOP.findIndex((s, i) => walked <= (i < 4 ? (s + STOP[i + 1]) / 2 : 2));
  FL.forEach(([p, s]) => poly([...p, p[0]].map(([x, z]) => pr(x, 0, z)), s < 0 ? '#D3E2E2' : (s === cur && (step >= 0 || tour)) ? AQ : '#fff', s < 0 || s === 0 ? null : INK, .7));
  // gate line between passage and courtyard
  c.setLineDash([4 * dpr, 3 * dpr]); poly([pr(-24.7, 0, Nn(-24.7)), pr(-24.4, 0, S(-24.4))], null, INK, 1.2); c.setLineDash([]);
  line(0, 1, 'rgba(14,116,134,.35)', Math.max(2 * dpr, cam.u * .1), [cam.u * .35, cam.u * .35]); line(0, walked, DEEP, Math.max(3 * dpr, cam.u * .17));
  me.p = at(walked);
  for (const o of items) { const p = o.k === 'w' ? [(o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2] : o.k === 'b' ? o.b : o.p; o.v = dep(p[0], p[1]); }
  items.sort((a, b) => b.v - a.v).forEach((o) => o.k === 'w' ? drawWall(o) : o.k === 'b' ? drawBox(o.b) : man(o.p, o.k === 'm'));
  // volumes above the cut: walkway and roof outlines
  const U = [[0, 0], [11, 0], [11, 2.42], [12.2, 2.42], [12.2, 14.8], [0, 14.8], [0, 12.35], [9.5, 12.35], [9.5, 2.42], [0, 2.42]], P = (y) => U.map(([x, z]) => pr(x, y, z)), up = P(2.45); poly([...up, up[0]], 'rgba(255,255,255,.4)', DEEP, 1.3);
  const R = [[0, 2.42], [9.5, 2.42], [9.5, 12.35], [0, 12.35]]; poly(R.map(([x, z]) => pr(x, 3.45, z)), null, DEEP, 1.2); for (let i = 0; i < 3; i++) for (let j = 0; j <= 8; j++) { const q = j / 8, x = R[i][0] + (R[i + 1][0] - R[i][0]) * q, z = R[i][1] + (R[i + 1][1] - R[i][1]) * q; poly([pr(x, 2.45, z), pr(x, 3.45, z)], null, DEEP, .7); }
  c.setLineDash([5 * dpr, 4 * dpr]); const G = 'rgba(15,59,62,.55)', saw = [[0, 6.04], [1.5, 7.68], [7.3, 4.97], [9.39, 7.68], [14.8, 4.84]];
  poly([pr(12.3, H, 0), ...saw.map(([z, y]) => pr(12.3, y, z)), pr(12.3, H, 14.9)], null, G, 1); poly([pr(0, H, 0), ...saw.map(([z, y]) => pr(0, y, z)), pr(0, H, 14.9)], null, G, 1); saw.forEach(([z, y]) => poly([pr(0, y, z), pr(12.3, y, z)], null, G, .8));
  const g0 = [[-13.3, -7.9, 4.97], [-13.15, -6.5, 7.2], [-12.45, -.4, 4.9]], g1 = [[-4.45, -9, 4.97], [-4.3, -7.5, 7.2], [-3.6, -1.9, 4.9]]; for (const g of [g0, g1]) poly([pr(g[0][0], H, g[0][1]), ...g.map(([x, z, y]) => pr(x, y, z)), pr(g[2][0], H, g[2][1])], null, G, 1); g0.forEach((p, i) => poly([pr(p[0], p[2], p[1]), pr(g1[i][0], g1[i][2], g1[i][1])], null, G, .8)); c.setLineDash([]);
  tags.forEach((t, i) => { const q = pr(TAG[i][0], TAG[i][2], TAG[i][1]); const X = Math.min(q[0] / dpr - 17, w / dpr - t.offsetWidth - 8); t.style.transform = `translate(${step < 0 ? Math.max(6, X) : X}px,${q[1] / dpr}px) translateY(-50%)`; t.classList.toggle('is-on', i === cur && (step >= 0 || tour)); t.classList.toggle('is-off', step >= 0 && Math.abs(i - step) > 1); t.classList.toggle('is-seen', walked >= STOP[i] - .04 || !tour); });
}
function loop(t) {
  if (!on) return; const dt = Math.min(50, t - last || 16); last = t; const k = calm ? 1 : 1 - Math.pow(.0035, dt / 1000); let mv = dirty; dirty = false;
  for (const p in cam) { const d = tgt[p] - cam[p]; if (Math.abs(d) > (p === 'u' ? .01 : .0015)) { cam[p] += d * k; mv = true; } else cam[p] = tgt[p]; }
  const d = goal - walked; if (Math.abs(d) > .0005) { const v = dt / (tour ? 7000 : 2600); walked = calm || Math.abs(d) < v ? goal : walked + Math.sign(d) * v; mv = true; if (walked === goal && tour) { tour = false; card(-1); } else if (tour) { const i = STOP.findIndex((s, n) => walked <= (n < 4 ? (s + STOP[n + 1]) / 2 : 2)); if (i !== shown) card(i); } }
  if (mv) draw(); requestAnimationFrame(loop);
}
const tags = D.steps.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.tabIndex = -1; b.innerHTML = `<b>${i + 1}</b><span></span>`; b.addEventListener('click', () => go(i)); $('.route__stage').append(b); return b; });
const bar = $('.route__steps'), btns = [-1, 0, 1, 2, 3, 4].map((i) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => go(i)); bar.append(b); return b; });
let shown = null;
function card(i) {
  const L = fr(), s = i < 0 ? D.all : D.steps[i]; if (shown !== i) { const im = $('.route__img'); im.hidden = !s.img; if (s.img) { const e = new Image(); e.src = window.OIMG ? window.OIMG[s.img] : `assets/v2/${s.img}.webp`; e.alt = s.alt[L]; if (s.img === 'bar') e.style.objectPosition = '50% 92%'; im.append(e); while (im.children.length > 2) im.firstChild.remove(); } else im.replaceChildren(); } shown = i;
  $('.route__card h3').textContent = s.n[L]; $('.route__card p').textContent = s.d[L]; btns.forEach((b, n) => { const on_ = n - 1 === i; b.setAttribute('aria-pressed', on_); if (on_ && innerWidth < 860) bar.scrollTo({ left: b.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); });
}
function go(i) { first = false; tour = false; step = i; goal = i < 0 ? 1 : STOP[i]; card(i); aim(); }
function speak() { const L = fr(); btns.forEach((b, n) => { b.innerHTML = n ? `<b>${n}</b> ` : ''; b.append(n ? D.steps[n - 1].n[L] : D.all.b[L]); }); tags.forEach((t, i) => { t.lastChild.textContent = D.steps[i].t[L]; }); const s = shown; shown = null; card(s === null ? -1 : s); }
function size() { const r = $('.route__stage').getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = cv.width = Math.round(r.width * dpr); h = cv.height = Math.round(r.height * dpr); tall = r.width < 700; aim(); Object.assign(cam, tgt); draw(); }
let dn = null; $('.route__stage').addEventListener('pointerdown', (e) => { dn = [e.clientX, spin]; }); addEventListener('pointermove', (e) => { if (dn) { spin = clamp(dn[1] - (e.clientX - dn[0]) * .004, tall ? -.25 : -.7, tall ? .8 : .3); aim(); } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { dn = null; });
new MutationObserver(speak).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
speak(); size(); new ResizeObserver(size).observe($('.route__stage'));
new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { if (first) { first = false; goal = 1; tour = !calm; if (calm) walked = 1; } last = 0; dirty = true; requestAnimationFrame(loop); } }, { threshold: .4 }).observe($('.route__stage'));
})();
