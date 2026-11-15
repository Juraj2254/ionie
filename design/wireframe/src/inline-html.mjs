// Inlines the single-bundle build (dist-single/) into ploca.html so the board opens by double-click.
import fs from 'node:fs'
import path from 'node:path'

const dir = path.resolve('dist-single')
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
const read = (ref) => fs.readFileSync(path.join(dir, ref.replace(/^\.\//, '')), 'utf8')
// Inline text must not close its own tag early.
const safe = (s, tag) => s.replaceAll(`</${tag}`, `<\\/${tag}`)

html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, src) =>
  `<script type="module">${safe(read(src), 'script')}</script>`)
html = html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, href) =>
  `<style>${safe(read(href), 'style')}</style>`)
if (/src="\.\/assets|href="\.\/assets/.test(html)) throw new Error('unresolved asset reference left in HTML')
fs.writeFileSync('ploca.html', html)
console.log(`ploca.html ${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB`)
