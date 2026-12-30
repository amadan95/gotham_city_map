import assert from 'node:assert/strict'
import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
const server = await createServer({ server: { host: '127.0.0.1', port: 5266 }, logLevel: 'error' })
await server.listen()
const browser = await openBrowser()
const root = server.resolvedUrls.local[0],
  dir = 'shots/navigation'
await mkdir(dir, { recursive: true })
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage(
      mobile
        ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
        : { viewport: { width: 1440, height: 900 } },
    )
    const errors = []
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(7000)
    const screen = (name) =>
      p.screenshot({ path: dir + '/' + (mobile ? 'phone' : 'desktop') + '-' + name + '.jpg', quality: 94 })
    const click = (sel) => (mobile ? p.tap(sel) : p.click(sel))
    async function stable() {
      await p.waitForFunction(() => window.atlas && !window.atlas.state().flying)
      await p.waitForTimeout(450)
    }
    async function state() {
      return await p.evaluate(() => window.atlas.state())
    }
    const search = async (s) => {
      await click('#search')
      await p.fill('#search', s)
    }
    await p.goto(root + '?view=modern&place=monarch')
    await stable()
    await search('Monarch Street')
    await screen('search')
    await p.keyboard.press('Enter')
    await stable()
    const road = await state()
    assert.equal(road.street, 'Monarch Street')
    assert.ok(!road.stage, 'cast should leave a selected street clear')
    assert.match(await p.innerText('#card'), /25 m wide/)
    await screen('street')
    await p.reload()
    await stable()
    assert.equal((await state()).street, road.street)
    assert.ok(Math.abs((await state()).camera[0] - road.camera[0]) < 0.01)
    await click('#close')
    await search('Somerset Airfield')
    const measure = await p.evaluate(async () => {
      const frames = []
      let last = performance.now()
      document.querySelector('#panel .row').click()
      const s = () => window.atlas.state()
      for (let i = 0; i < 250 && s().flying; i++) {
        await new Promise(requestAnimationFrame)
        const t = performance.now(),
          a = s()
        frames.push([t - last, a.camera[2], a.tiles])
        last = t
      }
      const times = frames.map((a) => a[0]).sort((a, b) => a - b)
      return {
        frames: times.length,
        peakTiles: Math.max(...frames.map((r) => r[2])),
        minZ: Math.min(...frames.map((r) => r[1])),
        fps: Math.round((1000 * times.length) / times.reduce((a, b) => a + b, 0)),
        p95: +times[Math.floor(0.95 * times.length)].toFixed(1),
        max: frames.sort((a, b) => b[0] - a[0]).slice(0, 4),
      }
    })
    console.log(mobile ? 'phone' : 'desktop', measure)
    assert.ok(measure.minZ < 13.9)
    assert.ok(measure.frames > 30)
    await stable()
    assert.equal((await state()).selected, 'airport')
    await screen('airfield')
    await search('Monarch Theatre')
    await p.keyboard.press('Enter')
    await p.waitForTimeout(820)
    await screen('flight')
    assert.ok((await state()).flying)
    await stable()
    assert.equal((await state()).selected, 'monarch')
    await search('Quayside')
    await p.keyboard.press('Enter')
    await stable()
    assert.equal((await state()).street, 'Quayside')
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
  await server.close()
}
