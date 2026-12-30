import { openBrowser } from './browser.mjs'
const browser = await openBrowser()
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const p = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: width < 500 ? 2 : 1,
    isMobile: width < 500,
  })
  await p.goto('http://127.0.0.1:5173/')
  await p.waitForFunction(() => window.atlas)
  for (const id of ['modern', 'monarch', 'rotterdam']) {
    if (id === 'monarch') await p.evaluate(() => window.atlas.visit('monarch'))
    if (id === 'rotterdam') await p.goto('http://127.0.0.1:5173/?view=rotterdam')
    await p.waitForTimeout(1500)
    console.log(
      width,
      height,
      id,
      await p.evaluate(async () => {
        let n = 0,
          initial = performance.now(),
          last = initial,
          deltas = []
        while (last - initial < 3000) {
          await new Promise(requestAnimationFrame)
          n++
          let t = performance.now()
          deltas.push(t - last)
          last = t
        }
        return {
          fps: (n * 1000) / (last - initial),
          p95: deltas.sort((a, b) => a - b)[Math.floor(n * 0.95)],
          width: document.querySelector('canvas').width,
        }
      }),
    )
  }
  await p.close()
}
await browser.close()
