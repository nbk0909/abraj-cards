import { useEffect, useRef } from 'react'
import { useInView } from 'motion/react'
import { BriefcaseBusinessIcon, ChevronDownIcon, CoinsIcon, SunMoonIcon } from 'lucide-react'
import { Particles } from '@/components/ui/particles'
import { AuroraText } from '@/components/ui/aurora-text'
import { MagicCard } from '@/components/ui/magic-card'
import { BorderBeam } from '@/components/ui/border-beam'
import { Marquee } from '@/components/ui/marquee'
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid'
import { calm, signs, TIKTOK, useCalm } from './data'
import { Join } from './Join'
import { AURORA, Glyph, Gold } from './parts'
import { readVisits, useVisits } from './visits'
import { SkyLine, signOf, useSky, Wheel, type Sky } from './Wheel'

type Open = (id: string) => void

function Hero({ sky, onOpen }: { sky: Sky | null; onOpen: Open }) {
  const still = useCalm()
  return (
    <header className="hero">
      {!still && <Particles className="stars" quantity={90} size={0.5} staticity={80} ease={70} color="#dcecff" />}
      <div className="wrap">
        <Wheel sky={sky} onOpen={onOpen} />
        <div className="say">
          <SkyLine sky={sky} />
          <h1><AuroraText colors={AURORA} speed={0.7}>أنت والأبراج</AuroraText></h1>
          <p className="lead">رسالة السماء لك كل يوم.</p>
          <Gold onClick={() => document.getElementById('signs')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })}>
            توقعات 2027 لبرجك <ChevronDownIcon aria-hidden="true" />
          </Gold>
          <a className="tik" href={TIKTOK}>الحساب في تيك توك <bdi dir="ltr">@IIASTII1</bdi></a>
        </div>
      </div>
      <img className="logo" src="/assets/logo.webp" width="440" height="440" alt="شعار أنت والأبراج" />
    </header>
  )
}

function Signs({ sky, onOpen }: { sky: Sky | null; onOpen: Open }) {
  const moon = sky ? signOf(sky.longitude) : -1
  const sun = sky ? signOf(sky.sunLongitude) : -1
  return (
    <section className="signs" id="signs">
      <div className="wrap">
        <h2>اختر برجك، <br />واقرأ سنتك 2027</h2>
        <p className="text">الحب والعمل والمال والصحة والبيت والدراسة، بمواعيد محسوبة من مواقع الكواكب الحقيقية.</p>
        <ol>
          {signs.map((s, i) => {
            const here = i === moon ? 'moon' : i === sun ? 'sun' : undefined
            return (
              <li key={s.id} className={here}>
                <MagicCard className="sign" gradientColor="#2b4a86" gradientOpacity={0.75} gradientFrom="#2ee6c5" gradientTo="#8b6cff" gradientSize={150}>
                  <a href={`/${s.id}`} onClick={(e) => { e.preventDefault(); onOpen(s.id) }}>
                    <Glyph d={s.icon} />
                    <b>{s.name}</b>
                    {here && <small>{here === 'moon' ? 'القمر الآن' : 'الشمس الآن'}</small>}
                  </a>
                </MagicCard>
                {here && <BorderBeam size={70} duration={7} borderWidth={2} colorFrom={here === 'sun' ? '#ffd166' : '#f4fbff'} colorTo={here === 'sun' ? '#ff8fd8' : '#2ee6c5'} />}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/** بطاقات الحساب الحقيقية، تتحرك نحو اليمين كما تتحرك الأشرطة العربية. تُحمَّل حين يقترب الزائر منها. */
function Cards({ set, seconds }: { set: string; seconds: number }) {
  const box = useRef<HTMLDivElement>(null)
  const near = useInView(box, { once: true, margin: '700px 0px' })
  return (
    <div dir="ltr" className="cards" aria-hidden="true" ref={box}>
      <Marquee reverse pauseOnHover repeat={2} style={{ '--duration': `${seconds}s`, '--gap': '12px' } as React.CSSProperties}>
        {signs.map((s, i) => (
          <img key={s.id} src={near ? `/assets/series/${set}-${String(i + 1).padStart(2, '0')}.webp` : undefined} width="324" height="576" alt="" decoding="async" draggable={false} />
        ))}
      </Marquee>
    </div>
  )
}

const series = [
  { set: 'daily', name: 'بطاقة اليوم', Icon: SunMoonIcon, seconds: 70, text: 'اثنتا عشرة بطاقة من الحمل إلى الحوت، وفي كل بطاقة الطاقة والحب والمال والعمل ونصيحة فلكية.' },
  { set: 'money', name: 'طاقة المال والثروة', Icon: CoinsIcon, seconds: 84, text: 'لكل برج: الفرصة ومصدرها، وما يعطّل الرزق، ويوم الذروة في أسبوعك.' },
  { set: 'work', name: 'طاقة العمل والمهنة', Icon: BriefcaseBusinessIcon, seconds: 78, text: 'لكل برج: طاقة عملك هذا الأسبوع، موزّعة على أيامه من السبت إلى الجمعة.' },
]

const Series = () => (
  <section className="series" id="weekly">
    <div className="wrap">
      <h2>كل يوم بطاقة، <br />وكل أسبوع سلسلتان</h2>
      <BentoGrid className="bento">
        {series.map(({ set, name, Icon, seconds, text }) => (
          <BentoCard key={set} className={`tile ${set}`} name={name} description={text} Icon={Icon} href={TIKTOK} cta="الحساب في تيك توك" background={<Cards set={set} seconds={seconds} />} />
        ))}
      </BentoGrid>
    </div>
  </section>
)

function Foot() {
  const foot = useRef<HTMLElement>(null)
  const near = useInView(foot, { once: true, margin: '400px 0px' })
  const visitors = useVisits()
  useEffect(() => { if (near) readVisits() }, [near])
  return (
    <footer className="end" ref={foot}>
      <div className="wrap">
        <img src="/assets/logo.webp" width="440" height="440" alt="" loading="lazy" />
        <p>تابع الحساب ليصلك جديد الأبراج كل يوم.</p>
        <a href={TIKTOK}>فتح الحساب في تيك توك</a>
        <p className="visits">{visitors !== null && <>عدد زوار الصفحة <b>{visitors.toLocaleString('en')}</b></>}</p>
      </div>
    </footer>
  )
}

export function Home({ onOpen }: { onOpen: Open }) {
  const sky = useSky()
  return (
    <>
      <Hero sky={sky} onOpen={onOpen} />
      <main>
        <Signs sky={sky} onOpen={onOpen} />
        <Series />
        <Join />
      </main>
      <Foot />
    </>
  )
}
