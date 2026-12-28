// البحر المتحرك: مكوّن GradientWaves من React Bits، مضاء من جهة الأفق كما يضيئه القمر.
import { createElement, createRoot } from './vendor/react.js';
import GradientWaves from './components/GradientWaves.js';

const look = {
  horizonColor: '#1f5f9e',
  waveColor: '#1e6fb8',
  crestColor: '#f7eedb',
  lightAngle: 0,
  sheen: 0.95,
  zoom: 2.6,
  tilt: 80.5,
  waveScale: 2.1,
  waveRatio: 0.5,
  amplitude: 0.9,
  turbulence: 30,
  fogDepth: 34,
  speed: 0.16,
  grain: 0.04
};

const root = createRoot(document.getElementById('sea'));
const show = detail => root.render(createElement(GradientWaves, { ...look, ...detail }));
show({ dpr: 1.75, quality: 'medium' });

// إن لم يلحق الجهاز بالحركة (أقل من 40 إطاراً في الثانية) تُخفَّف الدقة مرة واحدة.
setTimeout(() => {
  let frames = 0;
  let start = 0;
  requestAnimationFrame(function count(now) {
    if (frames === 0 || document.hidden) {
      frames = 0;
      start = now;
    }
    frames += 1;
    if (frames <= 60) requestAnimationFrame(count);
    else if ((now - start) / 60 > 25) show({ dpr: 1, quality: 'low' });
  });
}, 1500);
