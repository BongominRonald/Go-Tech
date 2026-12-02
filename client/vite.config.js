import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { applyPageSeo, seoPages } from './src/data/seo.js'

const root = path.dirname(fileURLToPath(import.meta.url))

function seoRoutesPlugin() {
  return {
    name: 'gotech-seo-routes',
    config() {
      const indexHtml = fs.readFileSync(path.resolve(root, 'index.html'), 'utf8')

      for (const page of seoPages) {
        if (page.file === 'index.html') continue
        fs.writeFileSync(path.resolve(root, page.file), applyPageSeo(indexHtml, page))
      }

      return {
        build: {
          rollupOptions: {
            input: Object.fromEntries(
              seoPages.map((page) => [
                page.file.replace(/\.html$/, ''),
                path.resolve(root, page.file),
              ]),
            ),
          },
        },
      }
    },
    transformIndexHtml(html, ctx) {
      const file = path.basename(ctx.filename)
      const page = seoPages.find((entry) => entry.file === file) || seoPages[0]
      return applyPageSeo(html, page)
    },
  }
}

export default defineConfig({
  plugins: [react(), seoRoutesPlugin()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
