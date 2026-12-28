// يبني الصفحة، ثم يكتب ملف HTML جاهز المحتوى للصفحة الرئيسية ولكل برج، ليظهر النص قبل اكتمال التحميل.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'

const SITE = 'https://iiastii1.vercel.app'
const out = new URL('../', import.meta.url)
await rm(new URL('assets/app', out), { recursive: true, force: true })
await build()
await build({ build: { ssr: 'src/server.tsx', outDir: '.ssr', emptyOutDir: true, manifest: false }, logLevel: 'warn' })

const { render, full: signs } = await import('./.ssr/server.js')
const template = await readFile(new URL('index.html', out), 'utf8')
const manifest = JSON.parse(await readFile(new URL('assets/app/manifest.json', out), 'utf8'))
const text = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

function head({ title, about, path, image }) {
  const [t, d] = [text(title), text(about)]
  return `<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${SITE}/${path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_KW">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${SITE}/${path}">
<meta property="og:image" content="${SITE}/assets/${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`
}
const page = (meta, id, extra = '') => template.replace('<!--head-->', () => head(meta) + extra).replace('<!--app-->', () => render(id))

const name = 'أنت والأبراج'
for (const s of signs) {
  const chunk = manifest[`src/data/signs/${s.id}.json`].file
  await mkdir(new URL(s.id, out), { recursive: true })
  await writeFile(new URL(`${s.id}/index.html`, out), page({
    title: `توقعات برج ${s.name} 2027 | ${name}`,
    about: `${s.title}. توقعات ${s.name} في الحب والعمل والمال والصحة والبيت والدراسة، مع مواعيد السنة المهمة.`,
    path: s.id, image: `share/${s.id}.jpg`,
  }, s.id, `\n<link rel="modulepreload" href="/${chunk}">`))
}
await writeFile(new URL('index.html', out), page({
  title: name,
  about: 'توقعات 2027 لكل برج في الحب والعمل والمال والصحة والبيت والدراسة، بمواعيد محسوبة من مواقع الكواكب الحقيقية.',
  path: '', image: 'preview.jpg',
}, null))
console.log(`كُتبت الصفحة الرئيسية و${signs.length} صفحة للأبراج`)
