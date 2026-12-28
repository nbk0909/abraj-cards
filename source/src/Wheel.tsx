import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { OrbitingCircles } from '@/components/ui/orbiting-circles'
import { drawMoon, moonAt, phaseName, SIGNS } from './moon.js'
import { signs } from './data'
import { Glyph } from './parts'

/** دورة كاملة كل ثلاث دقائق: حركة تُرى ولا تُتعب، ويبقى لمس الرمز سهلاً. */
const TURN = 180

export type Sky = ReturnType<typeof moonAt>

/** موضعا القمر والشمس الآن، ويُحدَّثان كل خمس دقائق وعند العودة إلى الصفحة. فارغان عند البناء. */
export function useSky() {
  const [sky, setSky] = useState<Sky | null>(null)
  useEffect(() => {
    const update = () => { if (!document.hidden) setSky(moonAt(new Date())) }
    update()
    const id = setInterval(update, 300000)
    document.addEventListener('visibilitychange', update)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', update) }
  }, [])
  return sky
}
export const signOf = (longitude: number) => Math.floor(longitude / 30) % 12

/** الزاوية على العجلة، من أسفلها ومع عقارب الساعة. الأبراج مرتبة عكس العقارب كما في الخريطة الفلكية. */
const angleOf = (longitude: number) => 345 - longitude

function useAtlas() {
  const [atlas, setAtlas] = useState<HTMLCanvasElement | null>(null)
  useEffect(() => {
    let live = true
    const load = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
      const image = new Image()
      image.onload = () => done(image)
      image.onerror = fail
      image.src = src
    })
    // نصفا سطح القمر، ثم خريطة تضاريسه على اليمين
    Promise.all(['top', 'bottom', 'relief'].map((part) => load(`/assets/moon-${part}.webp`))).then(([top, bottom, relief]) => {
      if (!live) return
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 720
      const pen = canvas.getContext('2d')!
      pen.drawImage(top, 0, 0)
      pen.drawImage(bottom, 0, 360)
      pen.drawImage(relief, 720, 0)
      setAtlas(canvas)
    }).catch(() => {})
    return () => { live = false }
  }, [])
  return atlas
}

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5)

export function Wheel({ sky, onOpen }: { sky: Sky | null; onOpen: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const moon = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState(340)
  const atlas = useAtlas()

  useLayoutEffect(() => {
    const el = box.current!
    const watch = new ResizeObserver(() => setSize(el.clientWidth))
    setSize(el.clientWidth)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const phase = sky && Math.round(sky.elongation * 4) / 4
  useEffect(() => {
    if (atlas && moon.current && phase !== null) drawMoon(moon.current, atlas, phase)
  }, [atlas, phase])

  const icon = Math.round(Math.max(38, size * 0.112))
  const radius = Math.round(size / 2 - icon / 2 - 1)
  const moonSign = sky ? signOf(sky.longitude) : -1
  const sunSign = sky ? signOf(sky.sunLongitude) : -1
  const order = useMemo(() => signs.map((_, i) => 11 - i), [])

  return (
    <div className="wheel group" ref={box}>
      <svg className="dial" viewBox="-200 -200 400 400" aria-hidden="true" style={{ animationDuration: `${TURN}s` }}>
        <circle r="141" /><circle r="152" />
        {TICKS.map((a) => {
          const edge = a % 30 === 15
          return <line key={a} y1={edge ? 141 : 147} y2={edge ? 198 : 152} transform={`rotate(${a})`} className={edge ? 'edge' : undefined} />
        })}
        {sky && <g transform={`rotate(${angleOf(sky.sunLongitude)})`} className="mark sun"><circle cy="146.5" r="6.5" /></g>}
        {sky && <g transform={`rotate(${angleOf(sky.longitude)})`} className="mark moon"><circle cy="146.5" r="5.5" /></g>}
      </svg>
      <canvas ref={moon} width={720} height={720} role="img" aria-label={sky ? `القمر الآن ${phaseName(sky.elongation)}` : 'القمر'} data-ready={Boolean(atlas)} />
      <OrbitingCircles radius={radius} iconSize={icon} duration={TURN} path={false} className="spoke">
        {order.map((i) => (
          <button key={i} type="button" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(signs[i].id)} className={i === sunSign ? 'sun' : i === moonSign ? 'moon' : undefined}>
            <Glyph d={signs[i].icon} />
          </button>
        ))}
      </OrbitingCircles>
    </div>
  )
}

export function SkyLine({ sky }: { sky: Sky | null }) {
  return (
    <p className="skyline">
      {sky && <span><i className="moon" />القمر الآن {phaseName(sky.elongation)} في برج {SIGNS[signOf(sky.longitude)]}</span>}
      {sky && <span><i className="sun" />والشمس في برج {SIGNS[signOf(sky.sunLongitude)]}</span>}
    </p>
  )
}
