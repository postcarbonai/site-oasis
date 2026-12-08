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

// ---------- Architecture as fragments (so the room can come apart) ----------
export function buildArchitecture() {
  const group = new THREE.Group();
  const frags = [];
  const add = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); frags.push(mesh); return mesh; };

  // axis-aligned box, optionally cut into pieces of ~step along its long axis
  function box(x0, x1, y0, y1, z0, z1, color, step = 0) {
    const along = (x1 - x0) >= (z1 - z0) ? 'x' : 'z';
    const len = along === 'x' ? x1 - x0 : z1 - z0;
    const n = step ? Math.max(1, Math.round(len / step)) : 1;
    for (let i = 0; i < n; i++) {
      const a = along === 'x' ? [x0 + (len * i) / n, x0 + (len * (i + 1)) / n] : [x0, x1];
      const b = along === 'z' ? [z0 + (len * i) / n, z0 + (len * (i + 1)) / n] : [z0, z1];
      const m = new THREE.Mesh(unitBox, mat(color));
      m.scale.set(a[1] - a[0], y1 - y0, b[1] - b[0]);
      m.position.set((a[0] + a[1]) / 2, (y0 + y1) / 2, (b[0] + b[1]) / 2);
      add(m);
    }
  }
  // floor tiles
  function floor(x0, x1, z0, z1, step = 2.5, color = COLORS.floor) {
    const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
      box(x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, -0.25, 0, z0 + ((z1 - z0) * j) / nz, z0 + ((z1 - z0) * (j + 1)) / nz, color);
  }
  // west gable wall of the hall, in strips with sloped tops
  function gableWall(x0, x1, step = 1.2) {
    const n = Math.round(HALL.d / step);
    for (let i = 0; i < n; i++) {
      const za = (HALL.d * i) / n, zb = (HALL.d * (i + 1)) / n;
      const s = new THREE.Shape();
      s.moveTo(za, 0); s.lineTo(zb, 0); s.lineTo(zb, roofH(zb)); s.lineTo(za, roofH(za)); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
      g.rotateY(-Math.PI / 2);              // shape x -> world +z ; extrusion -> world -x
      const m = new THREE.Mesh(g, mat(COLORS.wall));
      m.position.set(x1, 0, 0);
      // recentre geometry so fragments rotate about their own centre
      g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox.getCenter(c);
      g.translate(-c.x, -c.y, -c.z); m.position.add(c);
      add(m);
    }
  }

  const T = 0.3, W = HALL.w, D = HALL.d;

  // --- Exhibition hall ---
  floor(0, W, 0, D);
  gableWall(-T, 0);                                       // west gable (towards private workshops)
  // north wall with the double doors to the corridor (opening x 2.06 → 3.75)
  box(0, 2.06, 0, HALL.eave, -T, 0, COLORS.wall, 1.2);
  box(2.06, 3.75, 2.3, HALL.eave, -T, 0, COLORS.wall);
  box(3.75, W + T, 0, HALL.eave, -T, 0, COLORS.wall, 1.4);
  // south and east walls are cut low, like a model with its front lifted off
  box(-T, W + T, 0, 0.7, D, D + T, COLORS.wallCut, 2.5);
  box(W, W + T, 0, 0.7, 0, D, COLORS.wallCut, 2.5);

  // coursive (U-shaped mezzanine), slab in pieces
  const y0 = MEZZ.y, y1 = MEZZ.y + MEZZ.t;
  box(0, W, y0, y1, 0, MEZZ.voidZ0, COLORS.slab, 1.5);                  // north
  box(0, W, y0, y1, MEZZ.voidZ1, D, COLORS.slab, 1.5);                  // south
  box(MEZZ.voidX1, W, y0, y1, MEZZ.voidZ0, MEZZ.voidZ1, COLORS.slab, 1.65); // east
  // railings along the void
  const rail = (x0, x1, z0, z1) => {
    box(x0, x1, y1 + 1.0, y1 + 1.05, z0, z1, COLORS.rail, 2.5);
    const len = Math.max(x1 - x0, z1 - z0), n = Math.round(len / 1.25);
    for (let i = 0; i <= n; i++) {
      const t = i / n, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      box(px - 0.025, px + 0.025, y1, y1 + 1.0, pz - 0.025, pz + 0.025, COLORS.rail);
    }
  };
  rail(0, MEZZ.voidX1, MEZZ.voidZ0, MEZZ.voidZ0 + 0.05);
  rail(0, MEZZ.voidX1, MEZZ.voidZ1 - 0.05, MEZZ.voidZ1);
  rail(MEZZ.voidX1 - 0.05, MEZZ.voidX1, MEZZ.voidZ0, MEZZ.voidZ1);
  // L-shaped stair in the north-east corner, up to the coursive
  for (let i = 0; i < 7; i++) box(9.2 + i * 0.3, 9.5 + i * 0.3, 0, (i + 1) * 0.17, 0.05, 1.05, COLORS.slab);
  for (let i = 0; i < 6; i++) box(11.0, 11.95, 0, 1.19 + (i + 1) * 0.16, 1.1 + i * 0.27, 1.37 + i * 0.27, COLORS.slab);

  // --- Corridor from rue Berthelot (north of the hall) ---
  floor(-14, W, -2.2, -T, 2.6);
  box(-14, -4.6, 0, 3.1, -2.5, -2.2, COLORS.wall, 2.0);                // north side, west of the welcome hall door
  box(-4.6, 4.9, 0, 3.1, -2.5, -2.2, COLORS.wall, 2.0);

  // --- Welcome hall: bar + chill zone, 60 m², 7 m high ---
  const hall2 = new THREE.Group(); hall2.rotation.y = 0.1; hall2.position.set(-8.8, 0, -5.4);
  group.add(hall2);
  const g0 = frags.length;
  floor(-4.1, 4.1, -3.4, 3.4, 2.1);
  box(-4.4, 4.4, 0, 4.4, -3.7, -3.4, COLORS.wall, 1.8);                 // north
  box(-4.4, -4.1, 0, 4.4, -3.4, 3.4, COLORS.wall, 1.7);                 // west
  box(4.1, 4.4, 0, 1.2, -3.4, 3.4, COLORS.wallCut, 1.7);                // east (cut)
  box(-2.6, 0.2, 0, 1.1, -2.9, -2.2, COLORS.bar);                       // the bar
  box(0.8, 2.8, 0, 0.45, -1.0, 0.0, COLORS.slab);                       // lounge sofa
  box(0.8, 2.8, 0.45, 0.85, -1.05, -0.8, COLORS.slab);
  for (const m of frags.slice(g0)) { group.remove(m); hall2.add(m); }

  // --- Toilets block (east end of the corridor) ---
  floor(4.9, W, -4.1, -2.5, 1.8);
  box(4.9, W + T, 0, 2.6, -4.4, -4.1, COLORS.wall, 1.8);
  box(9.2, 9.3, 0, 2.2, -4.1, -2.5, COLORS.wall);
  box(10.6, 10.7, 0, 2.2, -4.1, -2.5, COLORS.wall);

  // exploded pose for every fragment: pushed out from the centre, lifted, spun
  group.updateMatrixWorld(true);
  const centre = new THREE.Vector3(2, 0, 4);
  frags.forEach((m, i) => {
    const wp = new THREE.Vector3(); m.getWorldPosition(wp);
    const dir = wp.clone().sub(centre); dir.y = 0; if (dir.lengthSq() < 0.01) dir.set(1, 0, 0);
    dir.normalize();
    const r = rand(i + 1);
    m.userData.home = { p: m.position.clone(), r: m.rotation.clone() };
    m.userData.away = {
      p: m.position.clone().add(dir.multiplyScalar(6 + r * 14)).add(new THREE.Vector3(0, 4 + rand(i + 7) * 16, 0)),
      r: new THREE.Euler((rand(i + 3) - 0.5) * 3, (rand(i + 5) - 0.5) * 3, (rand(i + 9) - 0.5) * 3),
    };
    m.userData.delay = rand(i + 11) * 0.35;
  });

  return { group, frags };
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
    m.castShadow = true; m.receiveShadow = true;
    m.userData.scatter = {
      p: new THREE.Vector3((rand(i + 40) - 0.5) * 30, 6 + rand(i + 41) * 14, (rand(i + 42) - 0.5) * 30),
      r: (rand(i + 43) - 0.5) * 6,
    };
    group.add(m); pieces.push(m);
  }
  return { group, pieces };
}
