import { openBrowser } from './browser.mjs'
import { pathToFileURL } from 'node:url'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5290 } })
const browser = await openBrowser()
try {
  for (let url of [pathToFileURL('Gotham City in Clay.html').href, server.resolvedUrls.local[0]]) {
    const page = await browser.newPage()
    const errors = []
    page.setDefaultTimeout(8000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.goto(url)
    await page.waitForFunction(() => window.atlas, null, { timeout: 4500 })
    const state = () => page.evaluate(() => window.atlas.state())
    await page.waitForFunction(() => window.atlas.state().episode === 'crime')
    await page.click('#patrol')
    await page.waitForFunction(() => window.atlas.state().episode === 'pursuit')
    assert.equal((await state()).tour, 'patrol')
    await page.keyboard.press('Space')
    const clock = (await state()).t
    await page.waitForTimeout(210)
    assert.equal((await state()).t, clock)
    await page.keyboard.press('Escape')
    await page.click('#plan')
    await page.waitForFunction(() => window.atlas.state().plan === 1)
    await page.reload()
    await page.waitForFunction(() => window.atlas?.state().plan === 1)
    assert.ok(!(await state()).stage)
    await page.click('#plan')
    await page.click('#search')
    await page.fill('#search', 'Crime Alley')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1300)
    await page.reload()
    await page.waitForTimeout(440)
    assert.equal(await page.evaluate(() => window.atlas.state().selected), 'alley')
    await page.click('#clock')
    await page.click('[data-do="view:rotterdam"]')
    await page.waitForTimeout(2660)
    assert.equal(await page.evaluate(() => window.atlas.state().id), 'rotterdam')
    assert.deepEqual(errors, [])
    console.log('Verified live patrol, pause, plan, search, reload and rewind', url)
    await page.close()
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
