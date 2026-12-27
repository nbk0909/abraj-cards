// يرسم القمر بطوره الآن، ويكتب وصفه، ويضعه هو والشمس في موضعيهما بين الأبراج.
import { SIGNS, moonAt, phaseName, drawMoon } from './moon.js';

const moon = document.getElementById('moon');
const here = document.getElementById('here');
const sun = document.getElementById('sun');
const signs = document.querySelectorAll('#path li');
const moonLabel = label('القمر', '');
const sunLabel = label('الشمس', 'gold');
const atlas = document.createElement('canvas');
let ready = false;
let drawn = null;

function label(text, tone) {
  const small = document.createElement('small');
  small.innerHTML = `${text} <i>الآن</i>`;
  small.className = tone;
  return small;
}

// يضع الجرم على الموجة، ويميّز برجه، ويكتب اسمه تحته
function place(body, longitude, mark, name) {
  const sign = Math.floor(longitude / 30);
  body.style.setProperty('--l', longitude / 360);
  body.style.setProperty('--m', Math.sin((longitude * Math.PI) / 180));
  signs.forEach((item, i) => item.classList.toggle(mark, i === sign));
  signs[sign].querySelector('span').append(name);
  return SIGNS[sign];
}

function update() {
  const { longitude, sunLongitude, elongation, lit } = moonAt(new Date());
  const moonSign = place(here, longitude, 'moon-in', moonLabel);
  place(sun, sunLongitude, 'sun-in', sunLabel);
  sun.hidden = false;

  const title = document.createElement('b');
  title.textContent = 'القمر الآن';
  const lines = [title, phaseName(elongation), document.createElement('br'), `في برج ${moonSign}`];
  document.getElementById('now').replaceChildren(...lines);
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
