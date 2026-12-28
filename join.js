// نموذج التسجيل الاختياري: مكانه آخر الصفحة، وينتقل إلى شاشة البرج المفتوح وبرجه معبّأ وحده.
// لا يُرسل شيء قبل أن يوافق الزائر ويضغط الزر.
const JOIN = 'https://vjxfsmorcyhipqnfknep.supabase.co/functions/v1/abraj-join';
const section = document.getElementById('join');
const home = document.getElementById('join-home');
const form = document.getElementById('join-form');
const button = form.querySelector('.go');
const oops = form.querySelector('.oops');
const thanks = form.querySelector('.thanks');
const label = button.textContent;
const done = new Map();
const live = document.documentElement.hasAttribute('data-paths'); // النموذج في الموقع العام وحده
let busy = false;

const MESSAGES = {
  sign: 'اختر برجك أولاً.',
  tiktok: 'اكتب اسم الحساب بالإنجليزية، كما يظهر في ملفك على تيك توك.',
  email: 'راجع الإيميل، فهو غير مكتمل.',
  consent: 'ضع علامة الموافقة أولاً.',
  busy: 'التسجيل مزدحم الآن. أعد المحاولة بعد دقيقة.',
  net: 'تعذّر التسجيل. تأكد من اتصالك، ثم أعد المحاولة.'
};

const clean = name => name.trim().replace(/^(https?:\/\/)?(www\.|m\.)?tiktok\.com\//i, '').replace(/^@+/, '').replace(/[/?#].*$/, '').toLowerCase();

function fail(field, key = field) {
  form.querySelectorAll('.bad').forEach(item => item.classList.remove('bad'));
  oops.textContent = field ? MESSAGES[key] : '';
  const input = form.elements[field];
  if (!input) return;
  input.closest('.box, .ok').classList.add('bad');
  input.focus();
}

function paint() {
  const name = done.get(form.sign.value);
  form.classList.toggle('sent', Boolean(name));
  if (!name) return;
  thanks.querySelector('bdi').textContent = `@${name}`;
  thanks.querySelector('i').textContent = form.sign.selectedOptions[0].textContent;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  const data = {
    sign: form.sign.value,
    tiktok: clean(form.tiktok.value),
    email: form.email.value.trim(),
    consent: form.consent.checked,
    website: form.extra.value
  };
  if (!data.sign) return fail('sign');
  if (!/^[a-z0-9_.]{2,24}$/.test(data.tiktok)) return fail('tiktok');
  if (data.email && !/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]{2,}$/.test(data.email)) return fail('email');
  if (!data.consent) return fail('consent');
  fail();
  busy = true;
  button.textContent = 'جارٍ التسجيل…';
  try {
    const answer = await fetch(JOIN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout?.(15000)
    });
    if (answer.ok) {
      done.set(data.sign, data.tiktok);
      try {
        localStorage.setItem('abraj.me', JSON.stringify([data.tiktok, data.email]));
      } catch {}
      paint();
      thanks.focus({ preventScroll: true });
      thanks.scrollIntoView({ block: 'center' });
    } else {
      const { error } = await answer.json().catch(() => ({}));
      fail(form.elements[error] ? error : 'none', error in MESSAGES ? error : 'net');
    }
  } catch {
    fail('none', 'net');
  }
  busy = false;
  button.textContent = label;
});

form.sign.addEventListener('change', paint);
form.addEventListener('input', event => event.target.closest('.bad') && fail());
form.querySelector('.again').addEventListener('click', () => {
  done.delete(form.sign.value);
  paint();
  form.tiktok.focus();
});

// حين يُفتح برج ينتقل النموذج إلى شاشته، ويعود إلى آخر الصفحة حين تُغلق
document.addEventListener('year', ({ detail: id }) => {
  if (!live) return;
  const slot = id ? document.querySelector(`#${id} .slot`) : home;
  if (form.parentElement !== slot) slot.append(form);
  if (id) form.sign.value = id;
  fail();
  paint();
});

try {
  const [name, email] = JSON.parse(localStorage.getItem('abraj.me')) ?? [];
  if (name) form.tiktok.value = name;
  if (email) form.email.value = email;
} catch {}
section.hidden = !live;
if (!live) form.remove();
