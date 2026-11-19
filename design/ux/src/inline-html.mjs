// Inlines the single-bundle build (dist-single/) into board.html so the board opens without a server.
import fs from 'node:fs'
import path from 'node:path'

const dir = path.resolve('dist-single')
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
const read = (ref) => fs.readFileSync(path.join(dir, ref.replace(/^\.\//, '')), 'utf8')
const safe = (s, tag) => s.replaceAll(`</${tag}`, `<\\/${tag}`)

html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, src) =>
  `<script type="module">${safe(read(src), 'script')}</script>`)
html = html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, href) =>
  `<style>${safe(read(href), 'style')}</style>`)
if (/src="\.\/assets|href="\.\/assets/.test(html)) throw new Error('unresolved asset reference left in HTML')
fs.writeFileSync('board.html', html)
console.log(`board.html ${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB`)
