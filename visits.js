// عدد زوار الصفحة في آخرها: يُحسب كل متصفح مرة واحدة، ولا يُرسل عن الزائر شيء.
const VISITS = 'https://vjxfsmorcyhipqnfknep.supabase.co/functions/v1/abraj-visits';
const KEY = 'abraj.seen';
const line = document.getElementById('visits');

async function visits(method) {
  const answer = await fetch(VISITS, { method, keepalive: true });
  if (!answer.ok) throw new Error(answer.status);
  const { visitors } = await answer.json();
  line.querySelector('b').textContent = visitors.toLocaleString('en');
  line.hidden = false;
}

if (document.documentElement.hasAttribute('data-paths')) {
  let fresh = false;
  try {
    if (!localStorage.getItem(KEY)) {
      localStorage.setItem(KEY, '1');
      fresh = true;
    }
  } catch {}
  if (fresh) {
    // إن لم يصل الطلب، يُحسب الزائر في المرة القادمة
    visits('POST').catch(() => localStorage.removeItem(KEY));
  } else {
    // الزائر العائد لا يُحسب، ويُقرأ العدد حين يقترب من آخر الصفحة
    new IntersectionObserver((seen, watch) => {
      if (!seen.some(item => item.isIntersecting)) return;
      watch.disconnect();
      visits('GET').catch(() => {});
    }, { rootMargin: '400px' }).observe(line.closest('.end'));
  }
}
