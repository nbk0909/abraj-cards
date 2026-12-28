import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// الناتج يُكتب في جذر الفرع، والصور والخطوط باقية هناك كما هي
export default defineConfig({
  base: '/',
  publicDir: false,
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'assets/app',
    manifest: 'assets/app/manifest.json',
    // متصفح تيك توك الداخلي قد يكون أقدم من متصفح الهاتف
    target: ['es2020', 'safari15.4', 'ios15.4', 'chrome100'],
  },
})
