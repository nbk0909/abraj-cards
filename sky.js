// يرسم القمر بطوره الآن، ويكتب وصفه، ويضعه في مكانه بين الأبراج.
import { SIGNS, moonAt, phaseName, drawMoon } from './moon.js';

const moon = document.getElementById('moon');
const here = document.getElementById('here');
const atlas = document.createElement('canvas');
let ready = false;
let drawn = null;

function update() {
  const { longitude, elongation, lit } = moonAt(new Date());
  const sign = Math.floor(longitude / 30);

  const title = document.createElement('b');
  title.textContent = 'القمر الآن';
  const lines = [title, phaseName(elongation), document.createElement('br'), `في برج ${SIGNS[sign]}`];
  document.getElementById('now').replaceChildren(...lines);
  document.querySelectorAll('#path li').forEach((item, i) => item.classList.toggle('on', i === sign));
  here.style.setProperty('--l', longitude / 360);
  here.style.setProperty('--m', Math.sin((longitude * Math.PI) / 180));
  document.querySelector('.scene').style.setProperty('--lit', lit);

  if (ready && (drawn === null || Math.abs(elongation - drawn) > 0.25)) {
    drawn = elongation;
    drawMoon(moon, atlas, elongation);
    const small = here.querySelector('canvas');
    const pen = small.getContext('2d');
    pen.imageSmoothingQuality = 'high';
    pen.clearRect(0, 0, small.width, small.height);
    pen.drawImage(moon, 0, 0, small.width, small.height);
    here.hidden = false;
  }
}

// نصفا سطح القمر، ثم خريطة تضاريسه على اليمين
const load = (name, x, y) =>
  new Promise((done, fail) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => done([image, x, y]);
    image.onerror = fail;
    image.src = `assets/${name}.webp`;
  });

update();
Promise.all([load('moon-top', 0, 0), load('moon-bottom', 0, 360), load('moon-relief', 720, 0)]).then(tiles => {
  atlas.width = 1080;
  atlas.height = 720;
  const pen = atlas.getContext('2d');
  tiles.forEach(tile => pen.drawImage(...tile));
  ready = true;
  update();
});
setInterval(update, 300000);
document.addEventListener('visibilitychange', () => document.hidden || update());
