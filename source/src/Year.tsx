import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BriefcaseBusinessIcon, CoinsIcon, HeartIcon, HouseIcon, LeafIcon, PlaneIcon, XIcon, type LucideIcon } from 'lucide-react'
import { AuroraText } from '@/components/ui/aurora-text'
import { BlurFade } from '@/components/ui/blur-fade'
import { MagicCard } from '@/components/ui/magic-card'
import { ScrollProgress } from '@/components/ui/scroll-progress'
import { TextAnimate } from '@/components/ui/text-animate'
import { calm, day, signs, TIKTOK, useCalm, useToday, type Dated, type Sign } from './data'
import { Join } from './Join'
import { AURORA, Glyph, Gold } from './parts'

type Open = (id: string) => void

const AREAS: Record<string, [LucideIcon, string]> = {
  'الحب والعاطفة': [HeartIcon, 'الحب'], 'العمل': [BriefcaseBusinessIcon, 'العمل'], 'المال': [CoinsIcon, 'المال'],
  'الصحة والطاقة': [LeafIcon, 'الصحة'], 'البيت والعائلة': [HouseIcon, 'البيت'], 'الدراسة والسفر': [PlaneIcon, 'الدراسة والسفر'],
}
const PLANETS: Record<string, string> = { 'زحل': 'saturn', 'المشتري': 'jupiter', 'أورانوس': 'uranus', 'نبتون': 'neptune', 'بلوتو': 'pluto' }

/** يُبقي الزر المختار ظاهراً في شريطه الأفقي، دون أن يحرّك الصفحة. */
function center(row: HTMLElement | null, item?: Element | null) {
  if (!row || !item) return
  const a = row.getBoundingClientRect()
  const b = item.getBoundingClientRect()
  row.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: calm() ? 'auto' : 'smooth' })
}

const When = ({ e }: { e: Dated }) => {
  const [number, ...month] = e.l.split(' ')
  return <time dateTime={e.d}><b>{number}</b> {month.join(' ')}</time>
}

function Days({ s }: { s: Sign }) {
  const now = useToday()
  const next = now ? s.days.findIndex((e) => day(e.d) >= now) : s.days.length
  const state = (i: number) => (!now ? undefined : i === next ? 'next' : i < next || next < 0 ? 'past' : undefined)
  return (
    <section className="days">
      <div className="wrap">
        <h2>{s.daysTitle}</h2>
        <ol>{s.days.map((e, i) => <li key={e.d} className={state(i)}><When e={e} /><p>{e.t}</p></li>)}</ol>
      </div>
    </section>
  )
}

function Areas({ s }: { s: Sign }) {
  const rail = useRef<HTMLDivElement>(null)
  const chips = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    const root = rail.current!
    const watch = new IntersectionObserver((seen) => seen.forEach((x) => x.isIntersecting && setAt(Number((x.target as HTMLElement).dataset.i))), { root, threshold: 0.6 })
    root.querySelectorAll('[data-i]').forEach((x) => watch.observe(x))
    return () => watch.disconnect()
  }, [])
  useEffect(() => center(chips.current, chips.current?.children[at]), [at])
  const go = (i: number) => center(rail.current, rail.current?.children[i])
  return (
    <section className="areas" aria-label="توقعاتك في مجالات حياتك">
      <div className="chips" ref={chips}>
        {s.areas.map((a, i) => { const [Icon, short] = AREAS[a.h]; return <button key={a.h} type="button" aria-pressed={i === at} onClick={() => go(i)}><Icon aria-hidden="true" />{short}</button> })}
      </div>
      <div className="rail" ref={rail} tabIndex={0}>
        {s.areas.map((a, i) => {
          const [Icon] = AREAS[a.h]
          return (
            <article key={a.h} data-i={i}>
              <MagicCard className="area" gradientColor="#24427c" gradientOpacity={0.7} gradientFrom="#2ee6c5" gradientTo="#ff8fd8" gradientSize={260}>
                <h3><Icon aria-hidden="true" />{a.h}</h3>
                <p>{a.p}</p>
              </MagicCard>
            </article>
          )
        })}
      </div>
    </section>
  )
}

const Planets = ({ s }: { s: Sign }) => (
  <section className="planets">
    <div className="wrap">
      <h2>{s.skyTitle}</h2>
      <p className="text">{s.skyIntro}</p>
      <ul>
        {s.planets.map((p) => (
          <li key={p.n}>
            {PLANETS[p.n]
              ? <img className={PLANETS[p.n]} src={`/assets/orb-${PLANETS[p.n]}.webp`} width="720" height="720" alt="" loading="lazy" />
              : <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 36a14 14 0 1 1 14 0" /><circle cx="14" cy="38" r="4" /><circle cx="34" cy="38" r="4" /></svg>}
            <div><h3>{p.n} <span>{p.g}</span></h3><p><b>{p.w}</b> {p.t}</p></div>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

function Months({ s }: { s: Sign }) {
  const now = useToday()
  const [picked, setM] = useState<number | null>(null)
  // الشهر الحالي في 2027، ويناير قبلها وبعدها
  const m = picked ?? (now?.getFullYear() === 2027 ? now.getMonth() : 0)
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => center(chips.current, chips.current?.children[m]), [m])
  return (
    <section className="months">
      <div className="wrap">
        <h2>{s.monthsTitle}</h2>
        <p className="text">{s.monthsIntro}</p>
      </div>
      <div className="chips" ref={chips}>
        {s.months.map((x, i) => <button key={x.m} type="button" aria-pressed={i === m} onClick={() => setM(i)}>{x.m}</button>)}
      </div>
      <div className="wrap">
        {/* الأشهر كلها في الصفحة، ويظهر منها المختار */}
        {s.months.map((x, i) => {
          const list = <ol>{x.e.map((e, k) => <li key={k}><When e={e} /><p>{e.t}</p></li>)}</ol>
          return <div key={x.m} hidden={i !== m}>{i === m ? <BlurFade duration={0.35} offset={8} initial={picked === null ? false : 'hidden'}>{list}</BlurFade> : list}</div>
        })}
      </div>
    </section>
  )
}

function Message({ s }: { s: Sign }) {
  const still = useCalm()
  const [label, setLabel] = useState(s.share)
  const send = async () => {
    const url = `${location.origin}/${s.id}`
    if (typeof navigator.share === 'function') return void navigator.share({ title: document.title, url }).catch(() => {})
    try { await navigator.clipboard.writeText(url); setLabel('نُسخ الرابط') } catch { setLabel(url.replace('https://', '')) }
    setTimeout(() => setLabel(s.share), 4000)
  }
  return (
    <section className="message">
      <div className="wrap">
        <h2>{s.wordTitle}</h2>
        {still ? <p className="word">{s.word}</p> : <TextAnimate as="p" className="word" animation="blurInUp" by="word" once duration={0.8}>{s.word}</TextAnimate>}
        <p className="deed">{s.deed}</p>
        <Gold onClick={send}>{label}</Gold>
        <a className="tik" href={TIKTOK}>الحساب في تيك توك</a>
        <p className="fine">{s.fine}</p>
      </div>
    </section>
  )
}

export function Year({ s, onOpen, onClose }: { s: Sign; onOpen: Open; onClose: () => void }) {
  const title = useRef<HTMLHeadingElement>(null)
  const i = signs.findIndex((x) => x.id === s.id)
  const before = signs[(i + 11) % 12]
  const after = signs[(i + 1) % 12]
  useLayoutEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus({ preventScroll: true }) }, [s])
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const move = () => setSolid(scrollY > 40)
    move()
    addEventListener('scroll', move, { passive: true })
    return () => removeEventListener('scroll', move)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [onClose])
  return (
    <div className="year" key={s.id}>
      <ScrollProgress className="progress" />
      <div className={solid ? 'bar solid' : 'bar'}><span><Glyph d={s.icon} />{s.name}</span><button type="button" aria-label="إغلاق" onClick={onClose}><XIcon aria-hidden="true" /></button></div>
      <header className={`top ${s.orb}`}>
        <img className="orb" src={`/assets/orb-${s.orb}.webp`} width="720" height="720" alt="" />
        <div className="wrap">
          <p className="what"><b>{s.whatLabel}</b> {s.what.join(' ')}</p>
          <h1 ref={title} tabIndex={-1}>{s.name} <span>{s.year}</span></h1>
          <p className="title"><AuroraText colors={AURORA} speed={0.7}>{s.title}</AuroraText></p>
          <p className="lead">{s.lead}</p>
        </div>
      </header>
      <main>
        <Days s={s} />
        <Areas s={s} />
        <Planets s={s} />
        <Months s={s} />
        <Message s={s} />
        <Join sign={s.id} />
        <nav className="turn wrap" aria-label="أبراج أخرى">
          {[before, after].map((x) => <a key={x.id} href={`/${x.id}`} onClick={(e) => { e.preventDefault(); onOpen(x.id) }}><Glyph d={x.icon} />{x.name}</a>)}
        </nav>
      </main>
    </div>
  )
}
