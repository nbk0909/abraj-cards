import { useEffect, useState, useSyncExternalStore } from 'react'
import list from './data/list.json'

export type Dated = { d: string; l: string; t: string }
export type Sign = {
  id: string; name: string; year: string; icon: string; orb: string
  whatLabel: string; what: string[]; title: string; lead: string
  areas: { h: string; p: string }[]
  skyTitle: string; skyIntro: string; planets: { n: string; g: string; w: string; t: string }[]
  monthsTitle: string; monthsIntro: string; months: { m: string; e: Dated[] }[]
  daysTitle: string; days: Dated[]
  wordTitle: string; word: string; deed: string; share: string; fine: string
}

/** الاسم والرمز وحدهما للصفحة الرئيسية، ونص كل برج يُحمَّل عند فتحه. */
export const signs: { id: string; name: string; icon: string }[] = list
const files = import.meta.glob<Sign>('./data/signs/*.json', { import: 'default' })
export const loadSign = (id: string) => files[`./data/signs/${id}.json`]()

export const TIKTOK = 'https://www.tiktok.com/@iiastii1'

/** منتصف ليل اليوم بالتوقيت المحلي، لمعرفة أقرب موعد لم يمضِ. */
export const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t }
export const day = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d) }

/** اليوم على جهاز الزائر. فارغ عند البناء، فلا يُكتب في الملف تاريخ قديم. */
export function useToday() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(today()), [])
  return now
}

const query = '(prefers-reduced-motion: reduce)'
export const calm = () => matchMedia(query).matches
/** هل يفضّل الزائر تقليل الحركة؟ */
export const useCalm = () =>
  useSyncExternalStore(
    (change) => { const m = matchMedia(query); m.addEventListener('change', change); return () => m.removeEventListener('change', change) },
    calm,
    () => false,
  )
