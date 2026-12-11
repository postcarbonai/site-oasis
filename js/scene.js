// OASIS.bxl — scene data
// Public part of 130 rue Berthelot, from the ArchiCAD plans (Post Carbon, 05/11/2026).
// Units: metres. x = east, z = south, y = up. Origin = north-west inner corner of the exhibition hall.
import * as THREE from 'three';

export const COLORS = {
  wall: 0xF3F7F7,
  wallCut: 0xE8F3F3,
  floor: 0xFFFFFF,
  slab: 0xFFFFFF,
  rail: 0x0E7486,
  aqua: 0x0F3B3E,        // modules: deep teal, so they read on an Aqua Splash page
  people: 0xFFFFFF,
  bar: 0x0F3B3E,
};

const HALL = { w: 12.0, d: 14.79, eave: 4.84, ridge: 7.68 };   // Espace exposition: 200 m² + coursive
const MEZZ = { y: 2.15, t: 0.30, voidX1: 9.48, voidZ0: 2.42, voidZ1: 12.35 };

// Sawtooth (shed) roof profile of the hall, seen on the west gable: two north lights.
function roofH(z) {
  const pts = [[0, HALL.eave], [1.7, HALL.ridge], [7.4, HALL.eave], [9.4, HALL.ridge], [14.4, HALL.eave], [HALL.d, HALL.eave]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [z0, h0] = pts[i], [z1, h1] = pts[i + 1];
    if (z >= z0 && z <= z1) return h0 + (h1 - h0) * ((z - z0) / (z1 - z0));
  }
  return HALL.eave;
}

const mats = {};
function mat(color) {
  if (!mats[color]) mats[color] = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 });
  return mats[color];
}
const unitBox = new THREE.BoxGeometry(1, 1, 1);

// ---------- Architecture: the study model built from the ArchiCAD plan vectors (maquette/model.json) ----------
// Line-drawing look, after the Atelier Bow-Wow axonometrics: white volumes, ink edges.
const INK = 0x0F3B3E;
const lineMat = new THREE.LineBasicMaterial({ color: INK });
const thinMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.5 });
const whiteMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// A prism whose top follows the heights given per footprint vertex: [[x, z, h], ...]
function prism(pts, base = 0, topTris = null) {
  let p = pts.map(([x, z, h]) => [x, z, Math.max(base + 0.001, h)]);
  let area = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
  let tris;
  if (topTris) {
    if (area > 0) { const n = p.length; p = p.reverse(); tris = topTris.map((t) => t.map((j) => n - 1 - j)); }
    else tris = topTris.map((t) => t.slice());
    tris = tris.map(([a, b, c]) => {
      const cr = (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
      return cr > 0 ? [a, b, c] : [a, c, b];
    });
  } else {
    if (area > 0) p = p.reverse();
    tris = THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), []);
  }
  const pos = [], push = (x, y, z) => pos.push(x, y, z);
  for (const [a, b, c] of tris) {
    push(p[a][0], p[a][2], p[a][1]); push(p[c][0], p[c][2], p[c][1]); push(p[b][0], p[b][2], p[b][1]);
    push(p[a][0], base, p[a][1]); push(p[b][0], base, p[b][1]); push(p[c][0], base, p[c][1]);
  }
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    push(a[0], base, a[1]); push(b[0], base, b[1]); push(b[0], b[2], b[1]);
    push(a[0], base, a[1]); push(b[0], b[2], b[1]); push(a[0], a[2], a[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}
function solid(group, g, mat = whiteMat()) {
  group.add(new THREE.Mesh(g, mat));
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), lineMat));
}
const flatH = (poly, h) => poly.map(([x, z]) => [x, z, h]);
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function buildArchitecture(data) {
  const group = new THREE.Group();
  const W = data.hall.w, D = data.hall.d;

  // floor of the public zone: one flat white plane with its outline
  for (const f of data.floor) {
    const fg = new THREE.ShapeGeometry(new THREE.Shape(f.map(([x, z]) => new THREE.Vector2(x, -z))));
    fg.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })));
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(f.map(([x, z]) => V3(x, 0, z))), lineMat));
  }
  // walls, heights from the sections (sawtooth gable, welcome-hall gable, 3.10 m corridor)
  for (const w of data.walls) solid(group, prism(w.p, 0, w.t || null));

  // coursive (U-shaped mezzanine) at 2.15 m, with the stair opening in the NE corner
  const VX = 9.62, VZ0 = 2.422, VZ1 = D - 2.438;
  const U = [[0, 0], [8.9, 0], [8.9, 1.0], [11.0, 1.0], [11.0, 2.5], [W, 2.5], [W, D], [0, D], [0, VZ1], [VX, VZ1], [VX, VZ0], [0, VZ0]];
  solid(group, prism(flatH(U, 2.45), 2.15));
  const r = [], y0 = 2.45, y1 = 3.45;
  const run = (ax, az, bx, bz) => {
    r.push(V3(ax, y1, az), V3(bx, y1, bz));
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.5));
    for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; r.push(V3(x, y0, z), V3(x, y1, z)); }
  };
  run(0, VZ0, VX, VZ0); run(VX, VZ0, VX, VZ1); run(VX, VZ1, 0, VZ1); run(8.9, 1.0, 11.0, 1.0); run(11.0, 1.0, 11.0, 2.5);
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(r), thinMat));

  // stair: 12 risers of 0.204 m
  const R = 0.204, X0 = 9.13, XT = 11.07;
  const treads = [rect(X0, 0, X0 + 0.3, 1), rect(X0 + 0.3, 0, X0 + 0.6, 1), rect(X0 + 0.6, 0, X0 + 0.9, 1),
    rect(X0 + 0.9, 0, 10.6, 1), rect(10.6, 0, XT, 1), rect(XT, 0, W, 1)];
  for (let i = 0; i < 5; i++) treads.push(rect(XT, 1 + i * 0.3, W, 1.3 + i * 0.3));
  treads.forEach((t, i) => solid(group, prism(flatH(t, (i + 1) * R), 0)));

  // the bar in the welcome hall
  solid(group, prism(flatH(data.bar, 1.1), 0), new THREE.MeshBasicMaterial({ color: 0xE6F2F3, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  return { group };
}

function rand(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- Furniture: one set of modules, five arrangements ----------
// Each pose: [x, y, z, w, h, d, rotY, kind]  (x/z = centre on the floor, y = base height)
const N = 40;
const A = 'aqua', P = 'people';

function storage(i) {                      // the stack under the south coursive
  const col = i % 6, lvl = Math.floor(i / 6);
  return [8.9 + (col % 3) * 1.0, lvl * 0.26, 13.0 + Math.floor(col / 3) * 0.9, 0.9, 0.24, 0.8, 0, A];
}

function present() {                       // exhibition: free-standing walls + plinths
  const p = [
    [3.0, 0, 4.6, 3.2, 2.8, 0.16, 0.5, A], [6.8, 0, 4.9, 3.2, 2.8, 0.16, -0.5, A],
    [3.2, 0, 8.6, 3.2, 2.8, 0.16, -0.5, A], [7.0, 0, 8.9, 3.2, 2.8, 0.16, 0.5, A],
    [2.4, 0, 11.4, 0.16, 2.8, 2.6, 0, A], [6.2, 0, 11.6, 3.0, 2.8, 0.16, 0, A],
    [1.4, 0, 6.6, 0.7, 1.0, 0.7, 0, A], [5.0, 0, 6.8, 0.7, 1.0, 0.7, 0, A], [8.4, 0, 6.6, 0.7, 1.0, 0.7, 0, A],
    [4.9, 0, 10.2, 0.7, 1.0, 0.7, 0, A], [8.6, 0, 11.0, 0.7, 1.2, 0.7, 0, A], [1.4, 0, 9.4, 0.7, 1.0, 0.7, 0, A],
    [5.3, 0, 3.0, 0.45, 1.7, 0.45, 0, P], [4.4, 0, 7.6, 0.45, 1.7, 0.45, 0, P], [7.9, 0, 10.0, 0.45, 1.7, 0.45, 0, P],
  ];
  return p;
}
function perform() {                       // concert: stage against the west gable + standing crowd
  const p = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) p.push([1.2 + i * 2.0, 0, 4.4 + j * 2.4, 2.0, 0.5, 2.4, 0, A]);
  p.push([4.2, 0, 3.3, 0.7, 1.9, 0.7, 0, A], [4.2, 0, 11.5, 0.7, 1.9, 0.7, 0, A]);
  p.push([1.4, 0.5, 6.4, 0.45, 1.7, 0.45, 0, P], [2.6, 0.5, 8.1, 0.45, 1.7, 0.45, 0, P]);
  for (let i = 0; i < 20; i++) {
    const r = (k) => rand(i * 13 + k);
    p.push([5.8 + r(1) * 5.4, 0, 3.4 + r(2) * 8.0, 0.45, 1.6 + r(3) * 0.25, 0.45, 0, P]);
  }
  return p;
}
function gather() {                        // dinner: two long tables, benches, guests
  const p = [];
  for (const x of [3.6, 8.0]) for (let j = 0; j < 5; j++) p.push([x, 0, 3.0 + j * 2.0, 0.95, 0.75, 1.96, 0, A]);
  for (const x of [2.8, 4.4, 7.2, 8.8]) p.push([x, 0, 7.0, 0.36, 0.45, 9.8, 0, A]);
  for (let i = 0; i < 12; i++) {
    const side = [2.8, 4.4, 7.2, 8.8][i % 4];
    p.push([side, 0.45, 3.0 + Math.floor(i / 4) * 3.2 + (i % 2) * 0.9, 0.4, 0.75, 0.4, 0, P]);
  }
  return p;
}
function practise() {                      // workshop / rehearsal: a circle of stools, two tables, easels
  const p = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    p.push([5.0 + Math.cos(a) * 3.4, 0, 7.4 + Math.sin(a) * 3.4, 0.45, 0.45, 0.45, a, A]);
  }
  p.push([4.4, 0, 7.4, 1.8, 0.9, 0.9, 0, A], [5.8, 0, 7.4, 1.0, 0.9, 0.9, 0, A]);
  p.push([1.4, 0, 4.4, 0.12, 1.8, 1.1, 0.3, A], [1.4, 0, 10.4, 0.12, 1.8, 1.1, -0.3, A]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; p.push([5.0 + Math.cos(a) * 2.2, 0, 7.4 + Math.sin(a) * 2.2, 0.45, 1.65, 0.45, 0, P]); }
  return p;
}
function work() {                          // coworking: desk clusters on the floor and on the coursive
  const p = [], my = MEZZ.y + MEZZ.t;
  for (const [cx, cz] of [[2.6, 4.6], [6.6, 4.6], [2.6, 9.6], [6.6, 9.6]]) {
    p.push([cx, 0, cz - 0.42, 1.6, 0.75, 0.8, 0, A], [cx, 0, cz + 0.42, 1.6, 0.75, 0.8, 0, A]);
    p.push([cx, 0, cz - 1.15, 0.5, 0.85, 0.5, 0, P], [cx, 0, cz + 1.15, 0.5, 0.85, 0.5, 0, P]);
  }
  for (let i = 0; i < 4; i++) p.push([11.3, my, 3.8 + i * 2.0, 0.8, 0.75, 1.6, 0, A]);
  for (let i = 0; i < 3; i++) p.push([1.6 + i * 2.6, my, 1.0, 1.6, 0.75, 0.8, 0, A]);
  p.push([4.6, 0, 7.1, 3.0, 0.75, 1.2, 0, A]);
  p.push([11.3, my, 4.6, 0.45, 1.2, 0.45, 0, P], [2.4, my, 1.7, 0.45, 1.2, 0.45, 0, P]);
  return p;
}

export const USES = [present(), perform(), gather(), practise(), work()].map((list) => {
  const out = list.slice(0, N);
  let s = 0;
  while (out.length < N) out.push(storage(s++));
  return out;
});
export const PIECES = N;

export function buildFurniture() {
  const group = new THREE.Group();
  const pieces = [];
  for (let i = 0; i < N; i++) {
    const m = new THREE.Mesh(unitBox, new THREE.MeshStandardMaterial({ color: COLORS.aqua, roughness: 0.75 }));
    m.castShadow = false; m.receiveShadow = false;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(unitBox), new THREE.LineBasicMaterial({ color: 0x0F3B3E })));
    group.add(m); pieces.push(m);
  }
  return { group, pieces };
}
