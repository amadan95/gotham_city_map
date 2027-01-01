import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { blocks, threeIslandsLayout as layout } from '../src/three-islands-layout.ts'

export async function verifyIslands(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  const context = await browser.newContext({ viewport, hasTouch: mobile, isMobile: mobile, offline: true })
  const p = await context.newPage()
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  const url = new URL('../Gotham City in Clay.html', import.meta.url).href
  const folder = 'shots/three-islands/' + (mobile ? 'phone' : 'desktop')
  await mkdir(folder, { recursive: true })
  const shot = async (name) => p.screenshot({ path: folder + '/' + name + '.jpg', quality: 91 })
  const state = () => p.evaluate(() => atlas.state())
  const load = async (hash = '') => {
    await p.goto('about:blank')
    await p.goto(url + hash)
    await p.waitForFunction(() => window.atlas)
    await p.evaluate(() => document.fonts.ready)
  }
  const settle = () => p.waitForFunction(() => !atlas.state().flying && !atlas.state().next)
  const click = (selector) => (mobile ? p.tap(selector) : p.click(selector))
  try {
    for (const edition of ['modern', 'three-islands']) {
      const isNew = edition === 'three-islands'
      await load(isNew ? '#?view=three-islands' : '#?view=modern')
      const initial = await state()
      assert.equal(initial.id, edition)
      assert.equal(initial.buildings, isNew ? layout.buildings.length + layout.waterfront.length + blocks.length : 29810)
      const loadMs = await p.evaluate(() => performance.getEntriesByType('navigation')[0].loadEventEnd)
      await p.waitForTimeout(350)
      await shot(edition + '-opening')
      await p.evaluate(() => {
        atlas.options.labels = false
        atlas.options.incidents = false
        atlas.options.transit = false
      })
      await click('#fit')
      await settle()
      await shot(edition + '-fit')
      await p.evaluate(() => {
        const frames = []
        let prev = performance.now()
        function sample(t) {
          frames.push(t - prev)
          prev = t
          window.sampleId = requestAnimationFrame(sample)
        }
        window.framesSample = frames
        window.sampleId = requestAnimationFrame(sample)
        atlas.visit('monarch')
      })
      await settle()
      const street = await state()
      await click('#fit')
      await settle()
      const p95 = await p.evaluate(() => {
        cancelAnimationFrame(window.sampleId)
        const frames = window.framesSample.sort((a, b) => a - b)
        return Math.round(frames[Math.floor(0.95 * frames.length)])
      })
      const final = await state()
      console.log(folder, edition, {
        loadMs: Math.round(loadMs),
        p95,
        triangles: [initial.triangles, street.triangles, final.triangles],
        geometries: [initial.geometries, street.geometries, final.geometries],
      })
      if (!isNew) {
        await p.evaluate(() => {
          atlas.options.motion = false
        })
        for (const id of ['monarch', 'park', 'pioneers', 'station', 'arkham']) {
          await p.evaluate((id) => atlas.visit(id), id)
          await p.waitForTimeout(150)
          await shot('modern-' + id)
        }
        continue
      }
      await p.evaluate(() => {
        atlas.options.transit = true
        atlas.options.labels = true
      })
      const retained = []
      for (let i = 0; i < 3; i++) {
        await p.evaluate(() => atlas.visit('monarch'))
        await settle()
        await click('#fit')
        await settle()
        retained.push((await state()).geometries)
      }
      assert.ok(retained[2] <= retained[0] + 2, 'retained geometry ' + retained)
      for (const id of ['copper', 'ferry', 'harbor-tug', 'sound-barge']) {
        await p.evaluate((id) => atlas.visit(id), id)
        assert.equal((await state()).follow, id)
        await click('[data-do="release"]')
        assert.equal((await state()).follow, '')
      }
      await click('#search')
      await p.fill('#search', 'Monarch Theatre')
      await p.keyboard.press('Enter')
      await settle()
      assert.equal((await state()).selected, 'monarch')
      await click('[data-do="place:three-islands:park-row-spine"]')
      await settle()
      assert.match(await p.innerText('#card'), /553 m/)
      assert.ok(p.url().includes('view=three-islands'))
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await load('#?view=three-islands&place=park-row-spine')
      for (const direction of ['forward', 'reverse']) {
        await click('[data-do="walk:' + direction + '"]')
        const end = layout.walk.points.at(direction === 'reverse' ? 0 : -1)
        const camera = (await state()).camera
        assert.equal(camera[0], end[0])
        assert.equal(camera[1], end[1] + (mobile ? (direction === 'reverse' ? -3 : 3) : 0))
      }
      await p.evaluate(() => atlas.visit('station'))
      assert.equal((await state()).selected, 'station')
      const center = (await state()).camera.slice(0, 2)
      await click('#plan')
      await p.waitForFunction(() => atlas.state().plan === 1)
      await settle()
      const top = await state()
      assert.deepEqual(top.camera.slice(3), [mobile ? Math.PI / 2 : 0, 0])
      assert.ok(top.camera[2] < 15)
      for (const site of [...layout.buildings, ...layout.waterfront]) {
        assert.ok(top.hits.some(hit => hit.id === site.id && hit.x > 0 && hit.x < viewport.width &&
          hit.y > 60 && hit.y < viewport.height - 60), site.id)
      }
      await p.waitForTimeout(350)
      await shot('top')
      await click('#plan')
      await settle()
      assert.deepEqual((await state()).camera.slice(0, 2), center)
      await click('[data-do="place:three-islands:park-row-spine"]')
      await p.evaluate(() => {
        atlas.options.labels = false
        atlas.options.incidents = false
      })
      for (const [i, beat] of layout.walk.beats.entries()) {
        await click('[data-do="beat:' + i + '"]')
        await shot('beat-' + i)
      }
      await p.evaluate(() => atlas.visit('arkham-landing'))
      await shot('landing')
      for (const [i, beat] of layout.walk.beats.entries()) {
        const [x, y] = layout.walk.points[beat.camera]
        const bearing = i === 0 ? 0 : Math.PI
        await load(
          '#?view=three-islands&x=' +
            x +
            '&y=' +
            y +
            '&z=' +
            (mobile ? 18 : 18.65) +
            '&bearing=' +
            bearing +
            '&pitch=16',
        )
        await p.evaluate(() => {
          atlas.options.labels = false
        })
        await p.waitForTimeout(100)
        await shot('reverse-' + i)
      }
      for (const [name, x, y, z, bearing, pitch = 36] of [
        ['channel', 465, 613, 16.43, -1.44],
        ['outer', 391, 500, 16.65, -0.41],
        ['harbor', 474, 568, 16.32, -0.33],
        ['midtown', 483, 575, 17.6, 0.57, 41],
        ['park-row', 503, 645, 18.9, 3.97, 44],
        ['sound', 554, 572, 16.86, -.09, 39],
      ]) {
        for (const time of ['blue+hour', 'day']) {
          const zoom = mobile ? z - 1 : z
          await load(`#?view=three-islands&x=${x}&y=${y}&z=${zoom}&bearing=${bearing}&pitch=${pitch}&time=${time}`)
          await p.evaluate(() => { atlas.options.labels = false })
          await p.waitForTimeout(220)
          assert.equal((await state()).id, 'three-islands')
          await shot(name + '-' + time)
        }
      }
      for (const id of ['manor', 'blackgate', 'iceberg', 'clock', 'museum', 'bank', 'arena', 'uni', 'opera', 'ace', 'mill', 'stadium', 'royal', 'shreck', 'exchange', 'panessa', 'mercy', 'elliot', 'wonder-spire', 'armory', 'court', 'power', 'park-court', 'commerce']) {
        await p.evaluate(id => atlas.visit(id), id)
        assert.equal((await state()).selected, id)
        assert.equal((await state()).id, 'three-islands')
      }
      for (const id of ['station', 'gcpd', 'row-tailor', 'bank', 'gate', 'wayne', 'ironworks', 'ward-boathouse']) {
        await p.evaluate(id => atlas.visit(id), id)
        await click('[data-do="entrance:' + id + '"]')
        await settle()
        assert.equal((await state()).camera[4], 64)
        await p.reload()
        await p.waitForFunction(() => window.atlas)
        assert.equal((await state()).selected, id)
        assert.equal((await state()).camera[4], 64)
        await click('[data-do="place:three-islands:' + id + '"]')
        await settle()
        assert.ok((await state()).camera[4] <= 46)
      }
      await click('#search')
      await p.fill('#search', 'Iceberg Lounge')
      await p.keyboard.press('Enter')
      await settle()
      assert.equal((await state()).selected, 'iceberg')
      assert.equal((await state()).id, 'three-islands')
      await load('#?place=monarch')
      assert.equal((await state()).id, 'modern')
      await load('#?x=695&y=675')
      assert.equal((await state()).id, 'modern')
    }
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
}
