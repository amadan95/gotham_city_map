import { openBrowser } from './browser.mjs'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5293 } })
const browser = await openBrowser()
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
try {
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const url = server.resolvedUrls.local[0]
  await p.goto(url + '?tour=rewind')
  await p.waitForFunction(() => window.atlas)
  const results = await p.evaluate(async () => {
    let frames = 0,
      t0 = performance.now(),
      probes = new Set()
    while (window.atlas.state().tour && performance.now() - t0 < 48000) {
      await new Promise(requestAnimationFrame)
      let s = window.atlas.state()
      probes.add(s.id)
      frames++
    }
    return { fps: (frames * 1000) / (performance.now() - t0), probes: [...probes] }
  })
  console.log('Real-time tour', results)
  assert.deepEqual(results.probes, ['modern', 'bridges', 'rotterdam'])
  assert.equal(await p.locator('[data-do="release"]').textContent(), 'Explore 1609')
  await p.click('[data-do="replay"]')
  await p.waitForTimeout(630)
  assert.equal(await p.evaluate(() => window.atlas.state().id), 'modern')
  await p.click('#tour')
  await p.waitForTimeout(150)
  assert.ok(!(await p.evaluate(() => window.atlas.state().tour)))
  await p.click('#settings')
  await p.click('[data-do="opt:labels"]')
  await p.keyboard.press('Escape')
  await p.mouse.move(800, 390)
  await p.mouse.wheel(0, -280)
  await p.waitForTimeout(500)
  assert.ok(await p.evaluate(() => window.atlas.state().camera[2] > 13.1 && !window.atlas.options.labels))
  assert.deepEqual(errors, [])
  console.log('End choices, replay, stop and manual control passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
