import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import { episodes, seconds } from '../src/patrol.ts'
const server = await createServer({ server: { host: '127.0.0.1', port: 5265 }, logLevel: 'error' })
await server.listen()
const b = await openBrowser()
const root = server.resolvedUrls.local[0],
  errors = []
const scenes = [
  'asylum:arkham',
  'asylum:glass',
  'asylum:gate',
  'city:wonder',
  'city:museum',
  'city:mill',
  'knight:wayne',
  'knight:gcpd',
  'knight:panessa',
  'knight:ace',
  'knight:clock',
  'begins:wayne',
  'begins:arkham',
  'begins:manor',
  'dark-knight:wayne',
  'dark-knight:bank',
  'dark-knight:marina',
  'rises:wayne',
  'rises:stadium',
  'rises:manor',
]
await mkdir('shots/landmarks', { recursive: true })
try {
  for (const phone of [false, true]) {
    const page = await b.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1120, height: 780 },
      deviceScaleFactor: phone ? 2 : 1,
      isMobile: phone,
      hasTouch: phone,
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.setDefaultTimeout(5500)
    const load = async (s) => {
      await page.goto(root + '?capture=1&' + s)
      await page.waitForFunction(() => window.atlas)
      await page.evaluate(() => document.fonts.ready)
    }
    const step = async (n) =>
      page.evaluate((n) => {
        window.atlas.step(n)
        return window.atlas.state()
      }, n)
    const screen = async (name) => page.screenshot({ path: 'shots/' + name + '.jpg', quality: 93 })
    if (!phone)
      for (const item of scenes) {
        const [id, place] = item.split(':')
        await load('view=' + id + '&place=' + place)
        const state = await step(50)
        assert.equal(state.selected, place)
        assert.ok(!state.stage)
        await screen('landmarks/' + id + '-' + place)
      }
    await load('view=modern')
    let state = await step(47)
    assert.ok(state.stage)
    assert.ok(!state.hits.some((p) => p.id.startsWith('event:')))
    await page.mouse.click(state.stage.x, state.stage.y)
    state = await step(3)
    assert.equal(state.tour, 'patrol')
    for (let i = 0; i < episodes.length; i++) {
      const tick = i * seconds * 30
      for (const [n, phase] of [
        [48, 'crime'],
        [82, 'pursuit'],
        [113, 'pursuit'],
        [171, 'caught'],
      ]) {
        state = await step(tick + n)
        assert.equal(state.episode, phase)
        assert.ok(state.stage)
        if (n === 82 && !phone) await screen('landmarks/arrival-' + i)
        if (n === 113 && phone) await screen('landmarks/mobile-scene-' + i)
      }
    }
    assert.ok(!(await step(episodes.length * seconds * 30)).tour)
    await page.click('#tour')
    assert.equal((await step(9)).tour, 'rewind')
    await page.keyboard.press('Escape')
    // Capture mode advances only on an explicit render. Redraw after stopping.
    await step(10)
    await page.click('#patrol')
    assert.equal((await step(91)).tour, 'patrol')
    await page.keyboard.press('Escape')
    assert.equal((await step(94)).tour, '')
    assert.equal(await page.locator('#case').isVisible(), false)
    await page.click('#settings')
    await page.click('[data-do="opt:incidents"]')
    await page.keyboard.press('Escape')
    assert.ok(!(await step(118)).stage)
    await load('view=rotterdam')
    assert.ok(!(await step(58)).stage)
    console.log(
      phone ? 'Phone' : 'Desktop',
      'patrol tap, all ' + episodes.length + ' episodes, exit, playback, settings and historical exclusions passed',
    )
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('Verified ' + scenes.length + ' landmarks')
} finally {
  await b.close()
  await server.close()
}
