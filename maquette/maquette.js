// OASIS.bxl — study model of the public part, built from the ArchiCAD plan vectors (1:100).
// x = east, z = south, y = up, metres. Origin: inner north-west corner of the exhibition hall.
import * as THREE from 'three';

const INK = 0x1c1c1c, CYAN = 0x7BEEFD;
const data = await (await fetch('model.json')).json();
const W = data.hall.w, D = data.hall.d;

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0xffffff, 1);
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 500);

const white = new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const shade = new THREE.MeshBasicMaterial({ color: 0xf1f1ee, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const floorMat = new THREE.MeshBasicMaterial({ color: CYAN, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
const line = new THREE.LineBasicMaterial({ color: INK });
const thin = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.45 });
const ghost = new THREE.LineDashedMaterial({ color: INK, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: 0.6 });
const ctxMat = new THREE.LineBasicMaterial({ color: 0x9a9a9a });

// A prism whose top follows given heights per footprint vertex: [[x, z, h], ...]
function prism(pts, base = 0, cut = Infinity, topTris = null) {
  let p = pts.map(([x, z, h]) => [x, z, Math.max(base + 0.001, Math.min(h, cut))]);
  // CCW in (x, -z) so faces point outwards
  let area = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
  let tris;
  if (topTris) {
    if (area > 0) { const n = p.length; p = p.reverse(); tris = topTris.map((t) => t.map((j) => n - 1 - j)); }
    else tris = topTris.map((t) => t.slice());
    // orient each triangle so its normal points up
    tris = tris.map(([a, b, c]) => {
      const cr = (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
      return cr > 0 ? [a, b, c] : [a, c, b];
    });
  } else {
    if (area > 0) p = p.reverse();
    tris = THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), []);
  }
  const pos = [];
  const push = (x, y, z) => pos.push(x, y, z);
  for (const [a, b, c] of tris) {
    push(p[a][0], p[a][2], p[a][1]); push(p[c][0], p[c][2], p[c][1]); push(p[b][0], p[b][2], p[b][1]); // top
    push(p[a][0], base, p[a][1]); push(p[b][0], base, p[b][1]); push(p[c][0], base, p[c][1]);       // bottom
  }
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    push(a[0], base, a[1]); push(b[0], base, b[1]); push(b[0], b[2], b[1]);
    push(a[0], base, a[1]); push(b[0], b[2], b[1]); push(a[0], a[2], a[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
function solid(g, mat = white, edgeMat = line) {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g, mat));
  grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), edgeMat));
  return grp;
}
const flat = (poly, h, base = 0) => poly.map(([x, z]) => [x, z, h]);
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function segs(list, mat) {
  const g = new THREE.BufferGeometry().setFromPoints(list.flat());
  const l = new THREE.LineSegments(g, mat);
  if (mat.isLineDashedMaterial) l.computeLineDistances();
  return l;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

let model;
const S = { cut: false, roof: false, labels: true };

function build() {
  if (model) scene.remove(model);
  model = new THREE.Group();
  const cut = S.cut ? 1.2 : Infinity;

  // floor of the public zone, in OASIS cyan
  for (const f of data.floor) {
    const sh = new THREE.Shape(f.map(([x, z]) => new THREE.Vector2(x, -z)));
    const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2);
    model.add(new THREE.Mesh(fg, floorMat));
    model.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(f.map(([x, z]) => V(x, 0, z))), line));
  }

  // walls (heights follow the sections: sawtooth gable, welcome-hall gable, 3.10 m corridor)
  for (const w of data.walls) model.add(solid(prism(w.p, 0, cut, w.t || null)));

  // coursive (U-shaped mezzanine) at 2.15 m, 0.30 m thick, with the stair opening in the NE corner
  if (!S.cut) {
    const VX = 9.62, VZ0 = 2.422, VZ1 = D - 2.438;
    const U = [[0, 0], [8.9, 0], [8.9, 1.0], [11.0, 1.0], [11.0, 2.5], [W, 2.5], [W, D], [0, D], [0, VZ1], [VX, VZ1], [VX, VZ0], [0, VZ0]];
    model.add(solid(prism(flat(U, 2.45), 2.15)));
    // railings: top rail + posts, as a drawing would show them
    const r = [], y0 = 2.45, y1 = 3.45;
    const run = (ax, az, bx, bz) => {
      r.push([V(ax, y1, az), V(bx, y1, bz)]);
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.5));
      for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; r.push([V(x, y0, z), V(x, y1, z)]); }
    };
    run(0, VZ0, VX, VZ0); run(VX, VZ0, VX, VZ1); run(VX, VZ1, 0, VZ1);
    run(8.9, 1.0, 11.0, 1.0); run(11.0, 1.0, 11.0, 2.5);
    model.add(segs(r, thin));
  }

  // stair: 12 risers of 0.204 m, three straight treads, three winders, five treads along the east wall
  const R = 0.204, X0 = 9.13, XT = 11.07;
  const treads = [
    rect(X0, 0, X0 + 0.3, 1), rect(X0 + 0.3, 0, X0 + 0.6, 1), rect(X0 + 0.6, 0, X0 + 0.9, 1),
    [[X0 + 0.9, 0], [10.6, 0], [10.6, 1], [X0 + 0.9, 1]], [[10.6, 0], [XT, 0], [XT, 1], [10.6, 1]], rect(XT, 0, W, 1),
  ];
  for (let i = 0; i < 5; i++) treads.push(rect(XT, 1 + i * 0.3, W, 1.3 + i * 0.3));
  treads.forEach((t, i) => model.add(solid(prism(flat(t, Math.min((i + 1) * R, cut)), 0))));

  // the bar in the welcome hall
  model.add(solid(prism(flat(data.bar, Math.min(1.1, cut)), 0), shade));

  // roofs as a dashed ghost: sawtooth over the hall, asymmetric gable over the welcome hall
  if (S.roof && !S.cut) {
    const g = [];
    const saw = data.saw;
    for (const [z, h] of saw) g.push([V(0, h, z), V(W, h, z)]);
    for (let i = 0; i < saw.length - 1; i++) g.push([V(0, saw[i][1], saw[i][0]), V(0, saw[i + 1][1], saw[i + 1][0])]);
    const { A, n, u, prof } = data.acc;
    const at = (s, d, h) => V(A[0] + u[0] * s + n[0] * d, h, A[1] + u[1] * s + n[1] * d);
    const L = 8.70, s0 = 0.3, pr = prof.filter(([d]) => d >= 0 && d <= 6.96);
    for (const [d, h] of pr) g.push([at(s0, d, h), at(L, d, h)]);
    for (let i = 0; i < pr.length - 1; i++) g.push([at(s0, pr[i][0], pr[i][1]), at(s0, pr[i + 1][0], pr[i + 1][1])]);
    model.add(segs(g, ghost));
  }

  // a few people for scale
  for (const [x, z, r] of [[4.2, 7.5, 0.2], [5.1, 8.6, -0.3], [6.4, 4.2, 0.9], [-6.2, -4.6, 0.4], [-9.8, -2.9, 1.2], [-17.5, -2.0, 0.3], [11.0, 6.0, -0.6]]) {
    const y = (x > 9.62 && z > 2.42 && z < D - 2.44 && x > 0) ? 2.45 : 0;
    model.add(person(x, y, z, r));
  }
  scene.add(model);
}

function person(x, y, z, rot) {
  const s = new THREE.Shape();
  s.moveTo(-0.2, 0); s.lineTo(-0.17, 0.95); s.lineTo(-0.24, 1.42); s.quadraticCurveTo(-0.22, 1.55, -0.1, 1.55);
  s.lineTo(0.1, 1.55); s.quadraticCurveTo(0.22, 1.55, 0.24, 1.42); s.lineTo(0.17, 0.95); s.lineTo(0.2, 0); s.closePath();
  const head = new THREE.Shape(); head.absarc(0, 1.7, 0.12, 0, Math.PI * 2, false);
  const g = new THREE.ExtrudeGeometry([s, head], { depth: 0.04, bevelEnabled: false, curveSegments: 10 });
  const m = solid(g, white, line);
  m.position.set(x, y, z); m.rotation.y = rot;
  return m;
}

// ---------- labels ----------
const LABELS = [
  ['Espace exposition', '200 m² au sol + coursive · h 7,68 m', [5.0, 3.2, 8.0]],
  ['Hall d’accueil', 'bar + zone chill · 60 m² · h 7,20 m', [-5.9, 5.6, -5.2]],
  ['Accès rue Berthelot', 'passage depuis la rue', [-19.5, 3.4, -2.6]],
  ['Sanitaires', '', [10.9, 3.4, -2.0]],
  ['Coursive', 'h 2,15 m', [11.0, 4.0, 9.0]],
];
const labelsEl = document.getElementById('labels');
const labelEls = LABELS.map(([t, s]) => {
  const d = document.createElement('div'); d.className = 'label';
  d.innerHTML = t + (s ? `<small>${s}</small>` : ''); labelsEl.appendChild(d); return d;
});
function placeLabels() {
  const v = new THREE.Vector3();
  LABELS.forEach(([, , p], i) => {
    v.set(...p).project(camera);
    const el = labelEls[i];
    el.style.left = ((v.x + 1) / 2) * innerWidth + 'px';
    el.style.top = ((1 - v.y) / 2) * innerHeight + 'px';
    el.style.display = S.labels && !(S.cut && i === 4) ? '' : 'none';
  });
}

// ---------- camera: axonometric, turned by dragging ----------
const VIEWS = { so: [-0.72, 0.62], se: [0.62, 0.62], ne: [2.45, 0.66], no: [-2.42, 0.66], plan: [0, Math.PI / 2 - 0.001] };
const cam = { az: VIEWS.so[0], el: VIEWS.so[1], zoom: 1, taz: VIEWS.so[0], tel: VIEWS.so[1] };
const target = new THREE.Vector3(-11.0, 1.5, 2.8);
function placeCamera() {
  cam.az += (cam.taz - cam.az) * 0.12; cam.el += (cam.tel - cam.el) * 0.12;
  const aspect = innerWidth / innerHeight;
  let size = (cam.el > 1.4 ? 34 : 38) / cam.zoom; if (aspect < 1) size /= aspect * 0.95;
  camera.position.set(target.x + Math.sin(cam.az) * Math.cos(cam.el) * 100, target.y + Math.sin(cam.el) * 100, target.z + Math.cos(cam.az) * Math.cos(cam.el) * 100);
  camera.up.set(0, 1, 0);
  if (cam.el > 1.5) camera.up.set(0, 0, -1);
  camera.lookAt(target);
  camera.top = size / 2; camera.bottom = -size / 2; camera.left = -size * aspect / 2; camera.right = size * aspect / 2;
  camera.updateProjectionMatrix();
  if (document.body.classList.contains('print') && model) fitToModel(aspect);
}
// print mode: frame the model tightly, centred, with a margin for the title block
const box = new THREE.Box3(), corner = new THREE.Vector3();
function fitToModel(aspect) {
  camera.updateMatrixWorld(); model.updateMatrixWorld(true);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  model.traverse((o) => {
    const pos = o.geometry?.attributes?.position; if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      corner.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
    }
  });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let w = (x1 - x0) * 1.12, h = (y1 - y0) * 1.22;
  if (w / h > aspect) h = w / aspect; else w = h * aspect;
  camera.left = cx - w / 2; camera.right = cx + w / 2; camera.top = cy + h / 2; camera.bottom = cy - h / 2;
  camera.updateProjectionMatrix();
}
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return;
  cam.taz -= (e.clientX - drag.x) * 0.006; cam.tel = Math.min(Math.PI / 2 - 0.001, Math.max(0.12, cam.tel + (e.clientY - drag.y) * 0.005));
  drag = { x: e.clientX, y: e.clientY }; setPressed(null);
});
canvas.addEventListener('pointerup', () => (drag = null));
const EMBED = new URLSearchParams(location.search).get('embed') === '1';
if (EMBED) document.body.classList.add('embed');
// in the site, the wheel keeps scrolling the page; pinch (ctrl+wheel) or the +/- buttons zoom
canvas.addEventListener('wheel', (e) => { if (EMBED && !e.ctrlKey) return; e.preventDefault(); cam.zoom = Math.min(4, Math.max(0.5, cam.zoom * Math.exp(-e.deltaY * 0.001))); }, { passive: false });

const viewBtns = [...document.querySelectorAll('[data-view]')];
function setPressed(btn) { viewBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn)); }
viewBtns.forEach((b) => b.addEventListener('click', () => { [cam.taz, cam.tel] = VIEWS[b.dataset.view]; setPressed(b); }));
const toggle = (id, key) => document.getElementById(id).addEventListener('click', (e) => {
  S[key] = !S[key]; e.currentTarget.setAttribute('aria-pressed', S[key]); if (key !== 'labels') build();
});
const zoomBy = (f) => (cam.zoom = Math.min(4, Math.max(0.5, cam.zoom * f)));
document.getElementById('z-in')?.addEventListener('click', () => zoomBy(1.25));
document.getElementById('z-out')?.addEventListener('click', () => zoomBy(0.8));
toggle('t-cut', 'cut'); toggle('t-roof', 'roof'); toggle('t-labels', 'labels');

// deep links for snapshots: ?view=se&cut=1&roof=0&labels=0
const q = new URLSearchParams(location.search);
if (q.get('view') && VIEWS[q.get('view')]) { [cam.az, cam.el] = [cam.taz, cam.tel] = VIEWS[q.get('view')]; setPressed(viewBtns.find((b) => b.dataset.view === q.get('view'))); }
for (const k of ['cut', 'roof', 'labels']) if (q.has(k)) { S[k] = q.get(k) === '1'; document.getElementById('t-' + k)?.setAttribute('aria-pressed', S[k]); }

function resize() { renderer.setSize(innerWidth, innerHeight, false); }
addEventListener('resize', resize); resize();
build();
(function frame() { placeCamera(); renderer.render(scene, camera); placeLabels(); requestAnimationFrame(frame); })();
if (q.get('print') === '1') document.body.classList.add('print');
document.body.dataset.ready = '1';
