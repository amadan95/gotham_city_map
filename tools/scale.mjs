import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { metresBetween } from '../src/geography.ts'
import { mainlandBounds } from '../src/districts.ts'
import { outline } from '../src/data.ts'
const server = await createServer({ server: { host: '127.0.0.1', port: 5277 }, logLevel: 'error' })
await server.listen()
const root = server.resolvedUrls.local[0],
  b = await openBrowser(),
  errors = []
await mkdir('shots/geography', { recursive: true })
try {
  for (const mobile of [false, true]) {
    const w = mobile ? 390 : 1440,
      h = mobile ? 844 : 900
    const page = await b.newPage({
      viewport: { width: w, height: h },
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
    })
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(e.message))
    const screen = async (name) =>
      page.screenshot({
        path: 'shots/geography/' + (mobile ? 'mobile-' : 'wide-') + name + '.jpg',
        quality: 94,
      })
    const load = async (params = '') => {
      await page.goto(root + '?' + params)
      await page.waitForFunction(() => window.atlas)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(540)
    }
    const wait = (ms = 1370) => page.waitForTimeout(ms)
    const click = (s) => (mobile ? page.tap(s) : page.click(s))
    const state = () => page.evaluate(() => window.atlas.state())
    async function checkScale() {
      const data = await page.evaluate(() => {
        const r = document.getElementById('distance-ticks').getBoundingClientRect()
        const a = window.atlas.ground(r.left, r.bottom),
          b = window.atlas.ground(r.right, r.bottom)
        const displayed = document.getElementById('distance').textContent
        return {
          actual: window.atlas.distance(a, b),
          expected: parseFloat(displayed) * (displayed.includes('km') ? 1000 : 1),
        }
      })
      assert.ok(Math.abs(data.actual / data.expected - 1) < 0.002, 'scale mismatch ' + JSON.stringify(data))
    }
    await load()
    await screen('start')
    await checkScale()
    await click('#fit')
    await wait()
    await screen('city')
    await checkScale()
    const vertices = outline('modern')
      .flat()
      .filter(([x, y]) => x >= 0 && x <= 1000 && y >= 0 && y <= 1200)
      .concat(mainlandBounds)
    const bounds = async () => {
      const pts = await page.evaluate((pts) => pts.map((p) => window.atlas.project(...p)), vertices)
      for (let p of pts) assert.ok(p[0] > 0 && p[0] < w && p[1] > 64 && p[1] < h - 60, JSON.stringify(p))
    }
    await bounds()
    await click('#plan')
    await wait(1100)
    await click('#fit')
    await wait()
    await checkScale()
    await bounds()
    assert.equal((await state()).plan, 1)
    await screen('plan')
    const points = await page.evaluate(() =>
      [
        [620, 535],
        [695, 675],
        [590, 535],
        [620, 505],
      ].map((p) => window.atlas.project(...p)),
    )
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
    assert.ok(
      Math.abs(d(points[0], points[2]) / d(points[0], points[3]) - 1) < 0.0001,
      'ground distances must agree',
    )
    await click('#scale')
    for (let p of points.slice(0, 2)) await page.mouse.click(p[0], p[1])
    await wait(200)
    const m = (await state()).measure
    assert.equal(m.length, 2)
    const measured = metresBetween(...m, true)
    assert.ok(Math.abs(measured - metresBetween([620, 535], [695, 675], true)) < 8)
    await screen('distance')
    console.log(w + 'px fit, plan, ruler, tower to theater', measured)
    await click('#measure')
    await click('#plan')
    await load('view=modern&x=638&y=690&z=' + (mobile ? '14.44' : '15.04') + '&bearing=-.13')
    await screen('bridge')
    await checkScale()
    await load('view=modern&place=monarch')
    await wait()
    await screen('block')
    await checkScale()
    await load('view=modern&x=695&y=677.75&z=' + (mobile ? '18.83' : '19.86') + '&time=day&bearing=-.12')
    await screen('street')
    await checkScale()
    await load('view=knight&place=wayne')
    await wait()
    await screen('knight')
    await checkScale()
    await load('view=rises&place=stadium')
    await wait()
    await screen('stadium')
    await checkScale()
    await load('view=asylum&place=glass')
    await wait()
    await screen('gardens')
    await checkScale()
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('All scale and projection checks passed.')
} finally {
  await b.close()
  await server.close()
}
