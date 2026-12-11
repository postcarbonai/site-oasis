// OASIS.bxl — one room, many lives
import * as THREE from 'three';
import { buildArchitecture, buildFurniture, USES, PIECES, COLORS } from './scene.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('.stage');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- Renderer, camera, light ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
// when the view closes in on the hall, a vertical section plane slides in and leaves only the hall (keeps the text column clear)
const cutPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 60);
renderer.clippingPlanes = [cutPlane];
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);

scene.add(new THREE.HemisphereLight(0xffffff, 0x9FD3D5, 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 2.1);
sun.position.set(-18, 34, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target); sun.target.position.set(0, 0, 3);

const modelData = await (await fetch('maquette/model.json')).json();
const arch = buildArchitecture(modelData);
const furn = buildFurniture();
scene.add(arch.group, furn.group);

// ---------- Shared state driven by intro + scroll ----------
const S = {
  appear: 0,        // 0 = hidden, 1 = room fully shown (intro fade-in)
  dim: 0,           // 1 = room faded back behind the manifesto lines
  spin: 0,          // gentle extra rotation while scrolling down
  stage: 0,         // 0..4 = Present, Perform, Gather, Practise, Work
  cam: 0,           // 0 = whole place (hero), 1 = close on the hall (uses)
  pointerX: 0, pointerY: 0,
};

// camera framings
const VIEW = {
  far:  { target: new THREE.Vector3(-9.0, 1.6, 1.5), size: 47, az: -0.72, el: 0.62 },
  near: { target: new THREE.Vector3(3.6, 2.0, 7.6), size: 31, az: -0.62, el: 0.9 },
};
const tmpT = new THREE.Vector3();
function placeCamera() {
  const w = innerWidth, h = innerHeight, aspect = w / h;
  const k = S.cam;
  tmpT.lerpVectors(VIEW.far.target, VIEW.near.target, k);
  let size = lerp(VIEW.far.size, VIEW.near.size, k);
  if (aspect < 0.8) size *= 1.25 / Math.max(aspect, 0.45) * 0.8;         // portrait: fit the width
  const az = lerp(VIEW.far.az, VIEW.near.az, k) + S.spin + S.pointerX * 0.05;
  const el = lerp(VIEW.far.el, VIEW.near.el, k) + S.pointerY * 0.03;
  camera.position.set(tmpT.x + Math.sin(az) * 60 * Math.cos(el), tmpT.y + Math.sin(el) * 60, tmpT.z + Math.cos(az) * 60 * Math.cos(el));
  camera.lookAt(tmpT);
  camera.top = size / 2; camera.bottom = -size / 2;
  camera.left = (-size * aspect) / 2; camera.right = (size * aspect) / 2;
  // on wide screens, push the model to the right of the copy
  const shift = aspect > 1.1 ? lerp(0.15, 0.16, k) : 0;
  if (shift) camera.setViewOffset(w, h, -w * shift, h * (k ? 0.02 : -0.02), w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  cutPlane.constant = lerp(60, 0.45, smooth(0.35, 1, k));
}

// ---------- Per-frame pose ----------
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// The room simply appears: a soft fade and a short rise, no fragments flying.
const allMats = new Set();
arch.group.traverse((o) => { if (o.material) allMats.add(o.material); });
furn.group.traverse((o) => { if (o.material) allMats.add(o.material); });
furn.pieces.forEach((m) => allMats.add(m.material));
let lastAppear = -1;
function poseArchitecture() {
  canvas.style.opacity = S.dim > 0 ? 1 - 0.6 * S.dim : '';   // whole picture recedes behind the manifesto, no x-ray
  if (S.appear === lastAppear) return;
  lastAppear = S.appear;
  const a = ease(clamp(S.appear));
  const fading = a < 1;
  for (const m of allMats) {
    if (m.transparent !== fading) { m.transparent = fading; m.needsUpdate = true; }
    m.opacity = a;
  }
  arch.group.position.y = (1 - a) * -1.2;
  furn.group.position.y = (1 - a) * -1.2;
}
const pA = new THREE.Vector3(), pB = new THREE.Vector3();
const aqua = new THREE.Color(COLORS.aqua), people = new THREE.Color(COLORS.people);
function poseFurniture() {
  const i0 = Math.min(3, Math.floor(S.stage)), f = S.stage - i0;
  const t = reduce ? Math.round(f) : smooth(0.2, 0.8, f);     // hold each arrangement, then move
  for (let k = 0; k < PIECES; k++) {
    const m = furn.pieces[k], a = USES[i0][k], b = USES[i0 + 1][k];
    const tk = reduce ? t : ease(clamp((t * 1.5) - (k / PIECES) * 0.5));
    pA.set(a[0], a[1] + a[4] / 2, a[2]); pB.set(b[0], b[1] + b[4] / 2, b[2]);
    m.position.lerpVectors(pA, pB, tk);
    if (pA.distanceTo(pB) > 0.5) m.position.y += Math.sin(Math.PI * tk) * 0.6;   // slight lift while moving
    m.scale.set(lerp(a[3], b[3], tk), lerp(a[4], b[4], tk), lerp(a[5], b[5], tk));
    m.rotation.set(0, lerp(a[6], b[6], tk), 0);
    m.material.color.copy((tk < 0.5 ? a[7] : b[7]) === 'people' ? people : aqua);
  }
}

let running = true, needs = true;
function frame() {
  if (running) {
    placeCamera(); poseArchitecture(); poseFurniture();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); }
addEventListener('resize', resize); resize();
addEventListener('pointermove', (e) => {
  if (reduce) return;
  S.pointerX = (e.clientX / innerWidth - 0.5) * 2; S.pointerY = (e.clientY / innerHeight - 0.5) * 2;
});

// ---------- Loader: the pool fills, then the room assembles ----------
const water = document.querySelector('.loader__water');
const count = document.querySelector('.js-count');
let shown = 0;
const target = { v: 0 };
document.fonts?.ready.then(() => { target.v = Math.max(target.v, 60); });
setTimeout(() => { target.v = Math.max(target.v, 85); }, 400);
renderer.compile(scene, camera); target.v = Math.max(target.v, 40);
const tick = setInterval(() => {
  shown = Math.min(target.v, shown + 3);
  if (performance.now() > 1400) target.v = 100;
  count.textContent = Math.round(shown); water.style.height = shown + '%';
  if (shown >= 100) { clearInterval(tick); start(); }
}, 30);

function start() {
  document.querySelector('.loader').classList.add('is-done');
  document.body.classList.remove('is-loading');
  if (reduce || !window.gsap) S.appear = 1;
  else gsap.to(S, { appear: 1, duration: 1.6, ease: 'power2.out' });
  setupScroll();
}
frame();

// ---------- Scroll choreography ----------
function setupScroll() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const lines = [...document.querySelectorAll('.manifesto__line')];
  const uses = [...document.querySelectorAll('.use')];
  const num = document.querySelector('.js-use-num'), bar = document.querySelector('.js-use-bar');

  // hero → manifesto: the room stays put while the three lines arrive
  ScrollTrigger.create({
    trigger: '.manifesto', start: 'top bottom', end: 'bottom bottom', scrub: true,
    onUpdate: (st) => {
      const p = st.progress;
      S.cam = 0;
      S.dim = smooth(0.12, 0.3, p) * (1 - smooth(0.85, 1, p));
      S.spin = smooth(0.1, 0.9, p) * 0.9;
      lines.forEach((l, i) => {
        const v = smooth(0.25 + i * 0.16, 0.38 + i * 0.16, p) * (1 - smooth(0.9, 1, p));
        l.style.opacity = v; l.style.transform = `translateY(${(1 - v) * 1.5}rem)`;
      });
    },
  });

  // uses: the view closes in on the hall, then the modules show the five configurations
  ScrollTrigger.create({
    trigger: '.uses', start: 'top bottom', end: 'bottom bottom', scrub: true,
    onUpdate: (st) => {
      const p = st.progress;
      S.dim = 0;
      S.spin = 0.9 * (1 - smooth(0.04, 0.16, p));
      S.cam = smooth(0.04, 0.18, p);
      S.stage = clamp((p - 0.18) / 0.78) * 4;
      const idx = Math.min(4, Math.round(S.stage));
      uses.forEach((u, i) => u.classList.toggle('is-active', i === idx));
      num.textContent = idx + 1; bar.style.width = ((idx + 1) / 5) * 100 + '%';
    },
  });
  // past the uses, stop drawing the 3D
  ScrollTrigger.create({
    trigger: '.room', start: 'top 60%',
    onEnter: () => { canvas.classList.add('is-off'); setTimeout(() => (running = false), 600); },
    onLeaveBack: () => { running = true; canvas.classList.remove('is-off'); },
  });
}
