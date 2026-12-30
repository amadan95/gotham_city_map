import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ids, outline } from '../src/data.ts'
import { places } from '../src/places.ts'
import { extent, fitCamera, formatDistance, metresBetween } from '../src/geography.ts'
import { episodes, patrolTime, patrolCamera, seconds } from '../src/patrol.ts'
import { cast } from '../src/cast.ts'
import { World } from '../src/world.ts'

test('the same model scale holds on cardinal and diagonal streets', () => {
  assert.equal(metresBetween([0, 0], [0, 100]), 1200)
  assert.equal(metresBetween([100, 304], [180, 364]), 1200)
  assert.equal(formatDistance(metresBetween([620, 535], [695, 675])), '1.91 km')
  assert.equal(formatDistance(1280), '1.28 km')
})
test('every in-bounds coastline and landmark fits both projections on desktop and phone', () => {
  for (const id of ids)
    for (const [w, h] of [
      [390, 844],
      [1440, 900],
      [1024, 768],
      [844, 390],
    ])
      for (let plan of [true, false]) {
        const world = { id, coast: outline(id), sites: places(id) }
        const [x, y, z] = fitCamera(world, w, h, plan),
          span = 660 * 2 ** (13 - z),
          angle = plan ? 0 : (24 * Math.PI) / 180
        const fov = 2 * Math.tan(((plan ? 1.5 : 24) * Math.PI) / 360)
        for (const p of extent(world)) {
          const k = h / (span - (p[1] - y) * fov * Math.sin(angle)),
            px = (p[0] - x) * k + w / 2,
            py = (p[1] - y) * k * Math.cos(angle) + h / 2
          assert.ok(px > 0 && px < w && py > 0 && py < h, id + ' ' + w + ' x ' + h + ' ' + plan + ' ' + p)
        }
      }
})
test('an incident every seven seconds, with all ten figures and a complete resolution', () => {
  assert.equal(cast.length, 10)
  assert.equal(new Set(episodes.map((e) => e.hero)).size, 4)
  assert.equal(new Set(episodes.map((e) => e.thief)).size, 6)
  for (let i = 0; i < episodes.length; i++) {
    const t = i * seconds
    assert.equal(patrolTime(t + 1.4).phase, 'crime')
    assert.equal(patrolTime(t + 3.6).phase, 'pursuit')
    assert.equal(patrolTime(t + 5.4).phase, 'caught')
    assert.equal(patrolTime(t + 42).n, i)
    for (let mobile of [false, true]) {
      for (let f = 1; f < seconds * 30; f++) {
        const a = patrolCamera(t + f / 30, mobile),
          b = patrolCamera(t + (f - 1) / 30, mobile)
        assert.ok(a.every(Number.isFinite))
        assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 20)
      }
    }
  }
})
test('no screen interpretation substitutes a generic tower for the featured landmark', () => {
  const heights = new Set()
  for (const id of ['knight', 'begins', 'dark-knight', 'rises']) {
    const w = new World(id),
      site = w.sites.find((p) => p.id === 'wayne')
    const top = []
    for (const b of w.map.buckets.values()) {
      const data = b.getAttribute('loc').data.array
      for (let i = 0; i < b.instanceCount * 16; i += 16)
        if (data[i + 12] === site.x && data[i + 13] === site.y) top.push(data[i + 1] + data[i + 5] / 2)
    }
    assert.ok(top.length > 200)
    const height = Math.max(...top)
    assert.ok(Math.abs(height - site.h) < 2)
    heights.add(height)
    w.dispose()
  }
  assert.equal(heights.size, 4)
})
