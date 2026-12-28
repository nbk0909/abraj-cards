// عدد زوار الصفحة: يُحسب كل متصفح مرة واحدة، ولا يُرسل عن الزائر شيء.
import { useSyncExternalStore } from 'react'

const VISITS = 'https://vjxfsmorcyhipqnfknep.supabase.co/functions/v1/abraj-visits'
const KEY = 'abraj.seen'
let count: number | null = null
const watchers = new Set<() => void>()

async function ask(method: 'GET' | 'POST') {
  const answer = await fetch(VISITS, { method, keepalive: true })
  if (!answer.ok) throw new Error(String(answer.status))
  count = (await answer.json()).visitors
  watchers.forEach((tell) => tell())
}

/** الزائر الجديد يُحسب عند أول فتح، سواء دخل من الصفحة الرئيسية أو من رابط برج. */
export function countVisit() {
  let fresh = false
  try {
    if (!localStorage.getItem(KEY)) {
      localStorage.setItem(KEY, '1')
      fresh = true
    }
  } catch {}
  // إن لم يصل الطلب، يُحسب الزائر في المرة القادمة
  if (fresh) ask('POST').catch(() => { try { localStorage.removeItem(KEY) } catch {} })
}

/** الزائر العائد لا يُحسب، ويُقرأ العدد حين يقترب من آخر الصفحة. */
export function readVisits() {
  if (count === null) ask('GET').catch(() => {})
}

export const useVisits = () =>
  useSyncExternalStore((tell) => { watchers.add(tell); return () => watchers.delete(tell) }, () => count, () => null)
