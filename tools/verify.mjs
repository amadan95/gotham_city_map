import {verifyGreaterGotham} from './gotham-browser.mjs'
import {verifyIslands} from './island-browser.mjs'
import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { ids } from '../src/data.ts'
import { mkdir } from 'node:fs/promises'
const server = await createServer({ server: { host: '127.0.0.1', port: 5280 }, logLevel: 'error' })
await server.listen()
const root = server.resolvedUrls.local[0],
  b = await openBrowser(),
  errors = []
await mkdir('shots', { recursive: true })
try {
  for (let mobile of [false, true]) {
    await verifyGreaterGotham(b,mobile)
    let p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
    })
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.on('pageerror', (err) => errors.push(err.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    p.setDefaultTimeout(8000)
    const get = () => p.evaluate(() => window.atlas.state())
    const wait = (n) => p.waitForTimeout(n)
    const screen = async (n) =>
      p.screenshot({ path: 'shots/' + (mobile ? 'phone' : 'desktop') + '-' + n + '.jpg', quality: 94 })
    const click = (s) => (mobile ? p.tap(s) : p.click(s))
    const load = async (q) => {
      await p.goto(root + q)
      await p.waitForFunction(() => window.atlas)
      await p.evaluate(() => document.fonts.ready)
      await wait(450)
    }
    const find = async (q) => {
      await click('#search')
      await p.fill('#search', q)
      await p.keyboard.press('Enter')
      await wait(1220)
    }
    const drag = async () => {
      await p.mouse.move(167, 290)
      await p.mouse.down()
      await p.mouse.move(100, 377, { steps: 9 })
      await p.mouse.up()
      await wait(100)
    }
    await load('')
    assert.equal((await get()).id, 'greater-gotham')
    await load('?view=three-islands&place=monarch')
    assert.equal((await get()).selected, 'monarch')
    await click('#search')
    await p.fill('#search', 'Wayne Manor')
    assert.match(await p.innerText('#panel'), /In Rebuilt Gotham/)
    await load('?place=monarch')
    assert.equal((await get()).id, 'modern')
    await load('?view=modern')
    await screen('opening')
    assert.ok(!(await get()).hits.some((a) => a.id.startsWith('event:')))
    await click('#search')
    await p.fill('#search', 'Midnight screening')
    await p.keyboard.press('Enter')
    await click('[data-do="watch:monarch"]')
    assert.equal((await get()).watch, 'monarch')
    await wait(1300)
    await screen('neighborhood')
    await find('crime alley')
    assert.equal((await get()).selected, 'alley')
    await click('#close')
    await load('?view=modern&x=695&y=676.75&z=' + (mobile ? 18.87 : 19.55) + '&time=day&bearing=-0.16')
    await screen('street')
    await load('?x=593&y=605&z=14.2&pitch=0')
    const ride = (await get()).hits.find(
      (h) =>
        h.id.startsWith('move:copper') && h.x > 40 && h.y > 80 && h.x < (mobile ? 355 : 1370) && h.y < 760,
    )
    assert.ok(ride, 'train tap target')
    await p.mouse.click(ride.x, ride.y)
    await wait(320)
    assert.ok((await get()).follow, 'train follow')
    await drag()
    assert.equal((await get()).follow, '')
    console.log('Event, search, follow, release', mobile ? 'phone' : 'desktop')
    assert.ok(await p.locator('#clock').isHidden())
    await find('Park Row Workshops')
    assert.equal((await get()).selected, 'works')
    assert.ok(await p.locator('[data-do="compare"]').count() === 0)
    await find('Intensive Treatment')
    assert.equal((await get()).selected, 'intensive')
    await load('?view=bridges')
    await load('?view=rotterdam')
    assert.equal((await get()).moving.length, 0)
    await p.goBack()
    await p.waitForFunction(() => window.atlas.state().id === 'bridges')
    await p.goForward()
    await p.waitForFunction(() => window.atlas.state().id === 'rotterdam')
    await load('?view=begins&place=arkham')
    assert.equal((await get()).selected, 'arkham')
    await load('?view=asylum&place=arkham')
    await p.reload()
    await p.waitForFunction(() => window.atlas.state().selected === 'arkham')
    await click('#card [data-do="view:modern"]')
    await p.waitForFunction(() => window.atlas.state().id === 'modern')
    await click('#tour')
    await wait(520)
    assert.ok(await p.locator('#clock').isVisible())
    await drag()
    assert.ok(!(await get()).tour)
    await click('#settings')
    await click('[data-do="alt"]')
    await wait(310)
    await p.keyboard.press('Escape')
    assert.ok(!(await get()).tour)
    let x = (await get()).camera[0]
    await p.keyboard.press('ArrowRight')
    await wait(380)
    assert.ok((await get()).camera[0] > x)
    await click('#weather')
    await click('[data-do="sky:3"]')
    await click('[data-do="air:3"]')
    await p.keyboard.press('Escape')
    await p.reload()
    await wait(520)
    assert.deepEqual([(await get()).sky, (await get()).air], [3, 3])
    console.log('Consolidated search, legacy URLs, tour clock, reload, interruption, keyboard, weather pass')
    if (!mobile) {
      await load('?view=three-islands')
      // The opening crops out several outlying tiles. Warm the same frustum
      // before both samples so the first upload of those meshes isn't a leak.
      async function surveyedGeometry() {
        await click('#fit')
        await p.waitForFunction(() => !atlas.state().flying && !atlas.state().next)
        await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        return (await get()).geometries
      }
      const base = await surveyedGeometry()
      await p.evaluate(() =>
        [
          '1961',
          'year-one',
          'btas',
          'gaslight',
          'before',
          'asylum',
          'knight',
          'beyond',
          'city',
          'rotterdam',
        ].forEach((id) => window.atlas.change(id)),
      )
      await wait(3180)
      assert.equal((await get()).id, 'rotterdam')
      await click('#active')
      await p.waitForFunction(() => window.atlas.state().id === 'three-islands')
      const returned = await surveyedGeometry()
      assert.ok(returned <= base + 2, 'Retained geometry ' + base + ' → ' + returned)
      console.log('Rapid changes, geometry count', base, returned)
      await mkdir('/tmp/gotham-views', { recursive: true })
      for (let id of ids) {
        await load('?view=' + id)
        let s = await get()
        assert.equal(s.id, id)
        assert.ok(s.camera.every(Number.isFinite))
        if (['rises', 'nml', 'before', 'rotterdam', 'asylum', 'city'].includes(id))
          assert.ok(!s.moving.some((m) => m.id.includes('copper')))
        await p.screenshot({ path: '/tmp/gotham-views/' + id + '.jpg', quality: 85 })
      }
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await load('')
      let old = (await get()).t
      await wait(180)
      assert.equal((await get()).t, old)
      await load('?view=before')
      assert.equal((await get()).id, 'before')
      console.log('All 18 views loaded and reduced motion tested')
    }
    await p.close()
    await verifyIslands(b,mobile)
  }
  assert.deepEqual(errors, [])
  console.log('All browser checks passed')
} finally {
  if (errors.length) console.log(errors)
  await b.close()
  await server.close()
}
