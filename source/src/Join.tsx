// نموذج التسجيل الاختياري: في آخر الصفحة، وفي صفحة كل برج وبرجه معبّأ.
// لا يُرسل شيء قبل أن يوافق الزائر ويضغط الزر.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { ShineBorder } from '@/components/ui/shine-border'
import { signs } from './data'
import { Gold } from './parts'

const JOIN = 'https://vjxfsmorcyhipqnfknep.supabase.co/functions/v1/abraj-join'
const MESSAGES: Record<string, string> = {
  sign: 'اختر برجك أولاً.',
  tiktok: 'اكتب اسم الحساب بالإنجليزية، كما يظهر في ملفك على تيك توك.',
  email: 'راجع الإيميل، فهو غير مكتمل.',
  consent: 'ضع علامة الموافقة أولاً.',
  busy: 'التسجيل مزدحم الآن. أعد المحاولة بعد دقيقة.',
  net: 'تعذّر التسجيل. تأكد من اتصالك، ثم أعد المحاولة.',
}
const FIELDS = ['sign', 'tiktok', 'email', 'consent']

const clean = (name: string) => name.trim().replace(/^(https?:\/\/)?(www\.|m\.)?tiktok\.com\//i, '').replace(/^@+/, '').replace(/[/?#].*$/, '').toLowerCase()

// ما كُتب، ومن سُجّل، يبقيان حين ينتقل الزائر بين الأبراج
let draft = { tiktok: '', email: '', consent: false }
const done = new Map<string, string>()

export function Join({ sign = '' }: { sign?: string }) {
  const form = useRef<HTMLFormElement>(null)
  const thanks = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(sign)
  const [f, setF] = useState(draft)
  const [bad, setBad] = useState({ field: '', text: '' })
  const [busy, setBusy] = useState(false)
  const [, repaint] = useState(0)
  const name = done.get(at)

  useEffect(() => {
    if (draft.tiktok || draft.email) return
    try {
      const [tiktok = '', email = ''] = JSON.parse(localStorage.getItem('abraj.me') ?? '[]')
      if (tiktok || email) setF((old) => (draft = { ...old, tiktok, email }))
    } catch {}
  }, [])

  const set = (patch: Partial<typeof draft>) => { setF(draft = { ...draft, ...patch }); if (bad.text) setBad({ field: '', text: '' }) }
  const fail = (key: string) => {
    const field = FIELDS.includes(key) ? key : ''
    setBad({ field, text: MESSAGES[key] ?? MESSAGES.net })
    if (field) (form.current?.elements.namedItem(field) as HTMLElement | null)?.focus()
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const data = { sign: at, tiktok: clean(f.tiktok), email: f.email.trim(), consent: f.consent, website: (form.current!.elements.namedItem('extra') as HTMLInputElement).value }
    if (!data.sign) return fail('sign')
    if (!/^[a-z0-9_.]{2,24}$/.test(data.tiktok)) return fail('tiktok')
    if (data.email && !/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]{2,}$/.test(data.email)) return fail('email')
    if (!data.consent) return fail('consent')
    setBad({ field: '', text: '' })
    setBusy(true)
    try {
      const answer = await fetch(JOIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: 'timeout' in AbortSignal ? AbortSignal.timeout(15000) : undefined,
      })
      if (answer.ok) {
        done.set(data.sign, data.tiktok)
        try { localStorage.setItem('abraj.me', JSON.stringify([data.tiktok, data.email])) } catch {}
        setTimeout(() => { thanks.current?.focus({ preventScroll: true }); thanks.current?.scrollIntoView({ block: 'center' }) })
      } else {
        const { error } = await answer.json().catch(() => ({ error: 'net' }))
        fail(error)
      }
    } catch {
      fail('net')
    }
    setBusy(false)
  }

  const box = (field: string) => (bad.field === field ? 'box bad' : 'box')
  return (
    <section className="join" id="join">
      <div className="wrap">
        <form ref={form} onSubmit={submit} noValidate>
          <ShineBorder shineColor={['#2ee6c5', '#8b6cff', '#ff8fd8']} borderWidth={2} duration={12} />
          <div className="intro">
            <h2>سجّل ليصلك جديد برجك</h2>
            <p>اترك حسابك في تيك توك، ليراسلك صاحب الحساب بجديد برجك.</p>
          </div>
          {name ? (
            <div className="thanks" ref={thanks} tabIndex={-1} role="status">
              <b>وصل تسجيلك، شكراً لك.</b>
              <p>الحساب <bdi dir="ltr">@{name}</bdi> مسجّل مع برج {signs.find((s) => s.id === at)?.name}.</p>
              <button className="tik" type="button" onClick={() => { done.delete(at); repaint((n) => n + 1) }}>تعديل البيانات</button>
            </div>
          ) : (
            <div className="fields">
              <label htmlFor="join-sign">برجك</label>
              <div className={box('sign')}>
                <select id="join-sign" name="sign" value={at} onChange={(e) => { setAt(e.target.value); setBad({ field: '', text: '' }) }}>
                  <option value="">اختر برجك</option>
                  {signs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <ChevronDownIcon aria-hidden="true" />
              </div>
              <label htmlFor="join-tiktok">حسابك في تيك توك</label>
              <div className={box('tiktok')} dir="ltr"><b aria-hidden="true">@</b><input id="join-tiktok" name="tiktok" type="text" maxLength={80} placeholder="username" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={f.tiktok} onChange={(e) => set({ tiktok: e.target.value })} /></div>
              <label htmlFor="join-email">إيميلك <small>(اختياري)</small></label>
              <div className={box('email')} dir="ltr"><input id="join-email" name="email" type="email" maxLength={254} placeholder="name@example.com" autoComplete="email" autoCapitalize="none" spellCheck={false} value={f.email} onChange={(e) => set({ email: e.target.value })} /></div>
              <label className={bad.field === 'consent' ? 'ok bad' : 'ok'} htmlFor="join-ok"><input id="join-ok" name="consent" type="checkbox" checked={f.consent} onChange={(e) => set({ consent: e.target.checked })} /><span>عمري 18 سنة أو أكثر، وأوافق على إرسال بياناتي إلى صاحب حساب «أنت والأبراج» ليراسلني بجديد برجي.</span></label>
              <div className="trap" aria-hidden="true"><input name="extra" type="text" tabIndex={-1} autoComplete="off" /></div>
              <Gold type="submit">{busy ? 'جارٍ التسجيل…' : 'تسجيل'}</Gold>
              <p className="oops" role="alert">{bad.text}</p>
              <p className="fine">لا تظهر بياناتك في الصفحة. ولحذفها راسل الحساب في تيك توك.</p>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
