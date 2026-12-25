// Loading screen: the section of the Main Room draws itself, then the garage door rolls up.
// One line at the start of <body>, on any page:
//   <script src="js/section-loader.js" data-size="open" data-wait="assets/v2/empty2.webp"></script>   opening of the site
//   <script src="../js/section-loader.js"></script>                                                 any other page, smaller and shorter
// Progress follows real loading (images in data-wait, fonts, page load). A click or a key skips it.
(() => {
const me = document.currentScript, opening = me.dataset.size === 'open', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = `.is-loading{overflow:hidden}
.sl{position:fixed;inset:0;z-index:90;display:grid;place-items:center;color:#071F21;cursor:pointer}
.sl__slats{position:absolute;inset:0;display:grid;grid-template-rows:repeat(9,1fr)}
.sl__slats i{background:#7BEEFD;box-shadow:0 1px 0 #7BEEFD;transform-origin:50% 0;transition:transform .55s cubic-bezier(.7,0,.2,1);transition-delay:calc((8 - var(--i))*55ms)}
.sl__in{position:relative;width:7.5rem;transition:opacity .2s}.sl--open .sl__in{width:clamp(13rem,24vw,21rem)}
.sl svg{display:block;width:100%;overflow:visible}.sl path,.sl circle{fill:none;stroke:currentColor;stroke-width:.2;stroke-linejoin:round}.sl--open path,.sl--open circle{stroke-width:.11}
.sl .l1,.sl .l2{stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--p,0))}.sl .l2{stroke-dashoffset:calc(1 - clamp(0,(var(--p,0) - .45)*1.8,1))}.sl .l3{opacity:clamp(0,(var(--p,0) - .8)*8,1)}
.sl b{display:block;margin-top:.9rem;text-align:right;font:700 .8rem/1 Archivo,Helvetica,Arial,sans-serif;font-variant-numeric:tabular-nums}.sl--open b{font-size:1rem}
.sl.up .sl__in{opacity:0}.sl.up .sl__slats i{transform:scaleY(0)}
@media(prefers-reduced-motion:reduce){.sl__slats i{transition:none}}`;
const st = document.createElement('style'); st.textContent = css; document.head.append(st);
const el = document.createElement('div'); el.className = 'sl' + (opening ? ' sl--open' : ''); el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'OASIS.bxl');
el.innerHTML = `<div class="sl__slats" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
<div class="sl__in" aria-hidden="true"><svg viewBox="-.1 -7.8 15 7.9"><path class="l1" pathLength="1" d="M0 0V-6.04L1.5 -7.68L7.3 -4.97L9.39 -7.68L14.79 -4.84V0Z"/><path class="l2" pathLength="1" d="M0 -2.45H2.42V-3.45H0M14.79 -2.45H12.35V-3.45H14.79M2.2 -2.45V0M12.57 -2.45V0"/>${opening ? '<g class="l3"><circle cx="5.3" cy="-1.6" r=".14"/><path d="M5.3 -1.42V-.7L5.12 0M5.3 -.7L5.48 0M5.02 -.85L5.3 -1.25L5.58 -.85"/></g>' : ''}</svg><b>0</b></div>`;
document.body.classList.add('is-loading'); document.body.prepend(el);
const num = el.querySelector('b'), t0 = performance.now(), MIN = calm ? 200 : opening ? 2200 : 1100, MAX = opening ? 6000 : 4000;
const jobs = (me.dataset.wait || '').split(' ').filter(Boolean).map((u) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = u; }));
if (document.fonts) jobs.push(document.fonts.ready);
if (!opening) jobs.push(new Promise((r) => addEventListener('load', r, { once: true })));
let k = 0, real = 0, shown = 0, done = false; jobs.forEach((j) => j.then(() => { real = ++k / jobs.length; }));
const set = (v) => { el.style.setProperty('--p', v.toFixed(3)); num.textContent = Math.round(v * 100); };
function up() { if (done) return; done = true; set(1); setTimeout(() => { el.classList.add('up'); document.body.classList.remove('is-loading'); setTimeout(() => el.remove(), calm ? 0 : 1200); }, calm ? 0 : opening ? 350 : 150); }
(function step() { if (done) return; const e = performance.now() - t0, goal = e > MAX ? 1 : Math.min(real, e / MIN); shown += (goal - shown) * .16; if (goal === 1 && shown > .99) return up(); set(shown); requestAnimationFrame(step); })();
setTimeout(up, MAX + 1500);   // also opens when the tab is in the background and frames are paused
el.addEventListener('click', up); addEventListener('keydown', up, { once: true });
})();
