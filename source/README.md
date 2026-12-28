# مصدر صفحة «أنت والأبراج»

الصفحة: https://iiastii1.vercel.app. مبنية بـ React ومكوّنات Magic UI.

- التصميم: `src/page.css`، والأقسام: `src/Home.tsx` و`src/Year.tsx`.
- نصوص الأبراج: `src/data/signs/*.json`.
- صور البطاقات المتحركة: `assets/series` في جذر الفرع.

## البناء

```sh
cd source && npm install && npm run build
```

يكتب البناء `index.html` وصفحات الأبراج و`assets/app` في جذر الفرع `page`.

## النشر

يُنشر على مشروع `iiastii1` في Vercel من لقطة لهذا الفرع عند رقم الإيداع، من دون المجلدات `source` و`cards` و`video`.
النسخة السابقة من الصفحة محفوظة في الفرع `page-react-bits`.
