import { readFile, writeFile } from 'node:fs/promises'
const read = (f) => readFile(f, 'utf8')
let html = await read('dist/index.html')
const [, js] = html.match(/<script[^>]+src="([^"]+)"/)
const [, css] = html.match(/<link[^>]+href="([^"]+\.css)"/)
const script = await read('dist' + js)
let style = await read('dist' + css)
for (const [, url, format] of style.matchAll(/url\((\/assets\/[^)]+\.(woff2?))\)/g)) {
  const data = await readFile('dist' + url)
  style = style.replaceAll(url, 'data:font/' + format + ';base64,' + data.toString('base64'))
}
html = html
  .replace(
    /<script[^>]+><\/script>/,
    () => '<script type="module">' + script.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(/<link[^>]+\.css"[^>]*>/, () => '<style>' + style + '</style>')
const licenses = await Promise.all(
  ['three', '@fontsource/fredoka'].map((n) => read('node_modules/' + n + '/LICENSE')),
)
await writeFile('dist/THIRD_PARTY_NOTICES.txt', licenses.join('\n\n'))
await writeFile('Gotham City in Clay.html', html + '\n<!--\n' + licenses.join('\n\n') + '\n-->')
