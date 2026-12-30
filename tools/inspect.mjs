import { openBrowser } from './browser.mjs'
const b = await openBrowser(),
  p = await b.newPage({ viewport: { width: +process.env.W || 1100, height: +process.env.H || 760 } })
p.on('console', (m) => {
  if (m.type() !== 'debug') console.log(m.text().slice(0, 1100))
})
p.on('pageerror', (e) => console.log(e.message))
for (let [i, path] of process.argv.slice(2).entries()) {
  await p.goto('http://127.0.0.1:5173/?' + path)
  await p.waitForTimeout(1200)
  console.log(
    await p.evaluate(() => {
      let gl = document.querySelector('canvas')?.getContext('webgl2')
      return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }),
  )
  await p.screenshot({ path: '/tmp/shot' + i + '.jpg', quality: 91 })
}
await b.close()
