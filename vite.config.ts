import { defineConfig } from 'vite'
import { renderApp, jsonLd } from './src/render.ts'
import { copy } from './src/data.ts'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

export default defineConfig({
  plugins: [
    {
      // Prerender: the page content is written into index.html from src/data.ts.
      name: 'prerender',
      transformIndexHtml: (html) =>
        html
          .replace('<!--app-->', renderApp())
          .replace('<!--jsonld-->', jsonLd())
          .replaceAll('%TITLE%', esc(copy.title))
          .replaceAll('%DESC%', esc(copy.description)),
    },
  ],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
})
