// يفتح توقعات البرج حين يُلمس، وزر الرجوع يغلقها، ولكل برج رابطه: ‎/aries في الموقع العام، و‎#aries في غيره.
const page = document.documentElement;
const paths = page.hasAttribute('data-paths');
const years = [...document.querySelectorAll('.year')];
const home = 'أنت والأبراج';
const link = id => (paths ? `/${id}` : id ? `#${id}` : location.pathname + location.search);
const asked = () => (paths && location.pathname.replace(/\//g, '')) || location.hash.slice(1);
let shown = null;

// يعلّم أقرب موعد لم يمضِ بعد
function mark(year) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let next = true;
  year.querySelectorAll('.days li').forEach(item => {
    const [y, m, d] = item.firstElementChild.dateTime.split('-').map(Number);
    const past = new Date(y, m - 1, d) < today;
    item.classList.toggle('past', past);
    item.classList.toggle('next', !past && next);
    if (!past) next = false;
  });
}

function show(id) {
  const year = years.find(item => item.id === id);
  years.forEach(item => item !== year && item.open && item.close());
  const same = shown === year;
  shown = year ?? null;
  document.dispatchEvent(new CustomEvent('year', { detail: year?.id }));
  document.title = year ? `توقعات برج ${year.querySelector('.bar').textContent.trim()} 2027` : home;
  if (!year) return;
  mark(year);
  if (!same) {
    year.removeAttribute('open');
    year.showModal();
  }
  year.querySelector('h2').focus({ preventScroll: true });
  year.scrollTop = 0;
}

function go(id) {
  page.removeAttribute('data-land');
  // الانتقال من برج إلى برج لا يضيف خطوة، فيعيدك الرجوع إلى الصفحة مباشرة
  const step = shown ? 'replaceState' : 'pushState';
  const state = shown ? history.state : { inside: true };
  try {
    history[step](state, '', link(id));
  } catch {}
  show(id);
}

function shut() {
  page.removeAttribute('data-land');
  const inside = history.state?.inside;
  show('');
  if (inside) return history.back();
  try {
    history.replaceState(null, '', link(''));
  } catch {}
  document.getElementById('signs').scrollIntoView();
}

async function send(year, button) {
  const url = `${location.origin}/${year.id}`;
  if (navigator.share) return navigator.share({ title: document.title, url }).catch(() => {});
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = 'نُسخ الرابط';
  } catch {
    button.textContent = url.replace('https://', '');
  }
  setTimeout(() => (button.textContent = label), 4000);
}

document.addEventListener('click', event => {
  const target = event.target.closest('[data-year], .shut, .share');
  if (!target) return;
  event.preventDefault();
  if (target.dataset.year) go(target.dataset.year);
  else if (target.matches('.shut')) shut();
  else send(target.closest('.year'), target);
});
years.forEach(year => {
  year.addEventListener('cancel', event => {
    event.preventDefault();
    shut();
  });
  const bar = year.querySelector('.bar');
  year.addEventListener('scroll', () => bar.classList.toggle('solid', year.scrollTop > 30), { passive: true });
});
addEventListener('popstate', () => show(asked()));
if (years.some(year => year.id === asked())) show(asked());
