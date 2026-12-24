// Loading page. Progress follows the real loading of fonts and first photos; a click or a key skips it.
(() => {
const el = document.querySelector('.load'); if (!el) return;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, num = el.querySelector('b'), s = el.querySelector('.load__slats');
for (let i = 0; i < 9; i++) { const b = document.createElement('i'); b.style.setProperty('--i', i); s.append(b); }
let real = 0, shown = 0, done = false; const t0 = performance.now(), MIN = calm ? 300 : 2300, MAX = 6000;
const jobs = ['bar', 'h-empty', 'expo', 'door'].map((n) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = window.OIMG ? window.OIMG[n] : `assets/v2/${n}.webp`; }));
if (document.fonts) jobs.push(document.fonts.ready);
let k = 0; jobs.forEach((j) => j.then(() => { real = ++k / jobs.length; }));
function open() { if (done) return; done = true; el.style.setProperty('--p', 1); num.textContent = '100'; setTimeout(() => { el.classList.add('open'); document.body.classList.remove('is-loading'); setTimeout(() => el.classList.add('gone'), 1300); }, calm ? 0 : 350); }
(function step(t) { if (done) return; const e = performance.now() - t0, goal = e > MAX ? 1 : Math.min(real, e / MIN); shown += (goal - shown) * .14; if (goal === 1 && shown > .992) return open(); el.style.setProperty('--p', shown.toFixed(3)); num.textContent = Math.round(shown * 100); requestAnimationFrame(step); })();
el.addEventListener('click', open); addEventListener('keydown', open, { once: true });
})();
