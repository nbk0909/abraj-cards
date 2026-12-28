/*!
 * لمسات الضوء في صفحة «أنت والأبراج»، منقولة إلى JavaScript عادي من مكوّنات React Bits (reactbits.dev):
 * GradientText (التدرّج المتحرك في العناوين) وSpotlightCard (بقعة الضوء على البطاقات) وStarBorder (الضوء الدائر حول الزر).
 * Copyright (c) 2026 David Haz. MIT + Commons Clause: https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
 * الألوان من متغيرات الصفحة --fx1 و--fx2 و--fx3، وكل الحركة تتوقف عند تفضيل تقليل الحركة.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = getComputedStyle(document.documentElement);
const colors = ['--fx1', '--fx2', '--fx3'].map(v => css.getPropertyValue(v).trim()).filter(Boolean);
const visible = new Set();
const seen = new IntersectionObserver(entries => {
  entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
});

// GradientText: تدرّج خطي يتأرجح ذهاباً وإياباً (yoyo) بسرعة 8 ثوانٍ وعرض 3 أضعاف النص
const texts = [...document.querySelectorAll('[data-gt]')];
texts.forEach(el => {
  const inner = document.createElement('span');
  inner.className = 'gt';
  while (el.firstChild) inner.appendChild(el.firstChild);
  el.appendChild(inner);
  seen.observe(el);
});
const loop = [...colors, colors[0]];
function paintText(el, time) {
  const period = 300;
  const cycle = time / 8;
  const swing = cycle % 2;
  const t = swing < 1 ? swing : 2 - swing;
  const offset = (0.5 - Math.cos(Math.PI * t) / 2) * (period - 100);
  const stops = loop.map((c, i) => `${c} ${((i / (loop.length - 1)) * period - offset).toFixed(2)}%`);
  el.style.setProperty('--gt', `repeating-linear-gradient(90deg, ${stops.join(', ')})`);
}

// SpotlightCard: بقعة ضوء ناعمة تتجول وحدها في البطاقة (ambient)، وتتبع الإصبع أو المؤشر عند اللمس
const cards = [...document.querySelectorAll('.month, .planets li, .areas .wrap > div')];
const state = new Map();
cards.forEach((el, i) => {
  el.classList.add('spot');
  state.set(el, { x: 0.5, y: 0.5, px: null, py: null, t: i * 7.3 });
  seen.observe(el);
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const s = state.get(el);
    s.px = (e.clientX - r.left) / r.width;
    s.py = (e.clientY - r.top) / r.height;
  });
  el.addEventListener('pointerleave', () => {
    const s = state.get(el);
    s.px = s.py = null;
  });
});
function paintCard(el, dt) {
  const s = state.get(el);
  s.t += dt;
  const tx = s.px ?? 0.5 + 0.34 * Math.sin(s.t * 0.43);
  const ty = s.py ?? 0.5 + 0.3 * Math.sin(s.t * 0.61 + 1.3);
  const k = 1 - Math.exp(-dt / 0.12);
  s.x += (tx - s.x) * k;
  s.y += (ty - s.y) * k;
  el.style.setProperty('--sx', `${(s.x * 100).toFixed(1)}%`);
  el.style.setProperty('--sy', `${(s.y * 100).toFixed(1)}%`);
}

let last = performance.now();
let clock = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  texts.forEach(el => visible.has(el) && paintText(el, clock));
  cards.forEach(el => visible.has(el) && paintCard(el, dt));
  requestAnimationFrame(tick);
}
texts.forEach(el => paintText(el, 0));
cards.forEach(el => paintCard(el, 0));
if (!reduce) requestAnimationFrame(tick);

// StarBorder: ضوء يدور حول حافة الزر الرئيسي
document.querySelectorAll('.door, .acts .share').forEach(el => el.classList.add('starb'));
