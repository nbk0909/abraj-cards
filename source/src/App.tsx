import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { loadSign, signs, type Sign } from './data'
import { Home } from './Home'
import { countVisit } from './visits'
import { Year } from './Year'

export const idOf = (path: string) => signs.find((s) => s.id === path.replace(/\//g, ''))?.id ?? null

export default function App({ first }: { first: Sign | null }) {
  const [sign, setSign] = useState(first)
  const back = useRef<number | 'signs' | null>(null) // موضع الزائر في الصفحة الرئيسية قبل فتح البرج
  const wanted = useRef<string | null>(first?.id ?? null)

  const show = useCallback(async (id: string | null) => {
    wanted.current = id
    const next = id ? await loadSign(id) : null
    if (wanted.current === id) setSign(next)
  }, [])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    countVisit()
    const pop = () => { show(idOf(location.pathname)).catch(() => location.reload()) }
    addEventListener('popstate', pop)
    // نصوص الأبراج تُجهَّز في وقت الفراغ، فيُفتح البرج فوراً
    const idle = setTimeout(() => signs.forEach((s) => loadSign(s.id).catch(() => {})), 2500)
    return () => { removeEventListener('popstate', pop); clearTimeout(idle) }
  }, [show])

  const open = useCallback((id: string) => {
    if (wanted.current) history.replaceState(history.state, '', `/${id}`) // من برج إلى برج: لا خطوة جديدة في الرجوع
    else { back.current = scrollY; history.pushState({ inside: true }, '', `/${id}`) }
    show(id).catch(() => location.reload())
  }, [show])

  const close = useCallback(() => {
    if (history.state?.inside) return history.back()
    history.replaceState(null, '', '/')
    back.current = 'signs'
    show(null)
  }, [show])

  // حين يُغلق البرج يعود الزائر إلى موضعه نفسه في الصفحة
  const started = useRef(false)
  useLayoutEffect(() => {
    if (!started.current) { started.current = true; return }
    document.title = sign ? `توقعات برج ${sign.name} 2027 | أنت والأبراج` : 'أنت والأبراج'
    if (sign) return
    if (typeof back.current === 'number') scrollTo({ top: back.current, behavior: 'instant' })
    else document.getElementById('signs')?.scrollIntoView({ behavior: 'instant' })
  }, [sign])

  return sign ? <Year key={sign.id} s={sign} onOpen={open} onClose={close} /> : <Home onOpen={open} />
}
