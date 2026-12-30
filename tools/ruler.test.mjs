import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { Engine } from '../src/clay.ts'
import { fitCamera, Measure, RulerTrace } from '../src/geography.ts'
import { Ink } from '../src/ink.ts'
import { outline } from '../src/data.ts'
import { places } from '../src/places.ts'

test('ruler protects the handles and actual line, leaving the rest of the box available', () => {
  const dot = new RulerTrace([10, 40], [10, 40])
  assert.ok(dot.crosses(10, 40, 1, 1))
  assert.ok(!dot.crosses(30, 40, 1, 1))
  const line = new RulerTrace([50, 50], [450, 450])
  assert.ok(line.crosses(200, 200, 80, 22))
  assert.ok(!line.crosses(100, 375, 80, 22))
  assert.equal(
    line.beside(200, 200, 80, 22, () => false),
    undefined,
  )
})

// Replay the two plan-view measurements using the real camera, label layout
// and ruler with captured text widths. No WebGL context is needed.
for (const [w, h, wayneWidth, monarchWidth] of [
  [1440, 900, 87, 110],
  [390, 844, 69, 91],
]) {
  test('tower and theater labels stay readable while measuring at ' + w + 'px', (t) => {
    const world = { id: 'modern', coast: outline('modern'), sites: places('modern'), moving: [], rails: [] }
    const [x, y, z] = fitCamera(world, w, h, true)
    const e = Object.assign(Object.create(Engine.prototype), {
      x,
      y,
      z,
      w,
      h,
      pitch: 0,
      b: 0,
      plan: 1,
      compact: true,
      cameraCompaction: 1,
      camera: new PerspectiveCamera(24, w / h, 0.1, 25000),
    })
    e.pose()
    const boxes = [],
      draws = []
    const widths = { 'Wayne Tower': wayneWidth, 'Monarch Theatre': monarchWidth, '1.7 km': 49 }
    const stub = () => {}
    const g = new Proxy(
      {
        measureText: (s) => ({ width: widths[s] ?? s.length * (w < 500 ? 6.3 : 7.4) }),
        createLinearGradient: () => ({ addColorStop: stub }),
        createRadialGradient: () => ({ addColorStop: stub }),
        roundRect: (x, y, width, height) =>
          boxes.push({ x: x + width / 2, y: y + height / 2, w: width, h: height }),
        fillText: (s, x, y) => draws.push([s, x, y]),
      },
      { get: (o, k) => o[k] ?? stub },
    )
    const ink = Object.assign(Object.create(Ink.prototype), { g, e, fade: new Map() })
    const measure = Object.assign(Object.create(Measure.prototype), {
      active: true,
      points: [],
      title: {},
      bar: { style: {} },
      hint: {},
      scale: { getBoundingClientRect: () => ({ x: 0, y: 70, width: 103, height: 44 }) },
    })
    const old = globalThis.document
    t.after(() => {
      if (old) globalThis.document = old
      else delete globalThis.document
    })
    globalThis.document = { querySelectorAll: () => [] }
    const options = { plan: true, labels: true, transit: true }
    const draw = () => {
      ink.trace = measure.trace(e)
      ink.draw(world, 1, 0.25, options, 1, '', '')
      measure.update(e, ink, '')
    }
    draw()
    const before = ink.avoid.find((p) => p.id === 'wayne')
    assert.ok(before)
    draws.length = 0
    measure.click(e, ...e.project(620, 535))
    measure.click(e, ...e.project(695, 675))
    draw()
    assert.ok(ink.trace.crosses(before.x, before.y, before.w, before.h), 'original label would be covered')
    for (const id of ['wayne', 'monarch'])
      assert.ok(
        ink.avoid.some((p) => p.id === id),
        'lost ' + id,
      )
    assert.ok(measure.hint.textContent.startsWith('1.7 km'))
    assert.equal(boxes.length, 1, 'a nearby readout fits')
    const r = boxes[0]
    assert.ok(!ink.trace.crosses(r.x, r.y, r.w, r.h))
    assert.ok(draws.some(([s]) => s === '1.7 km'))
    for (const a of ink.avoid) {
      assert.ok(!ink.trace.crosses(a.x, a.y, a.w, a.h), 'line intersects ' + a.id)
      if (a.id === 'ruler') continue
      assert.ok(
        Math.abs(a.x - r.x) >= (a.w + r.w) / 2 + 4 || Math.abs(a.y - r.y) >= (a.h + r.h) / 2 + 4,
        'readout covers ' + a.id,
      )
    }
    t.diagnostic(JSON.stringify(draws.filter(([s]) => Object.hasOwn(widths, s))))
    measure.active = false
    draw()
    assert.equal(ink.trace, undefined)
    assert.deepEqual(
      ink.avoid.find((p) => p.id === 'wayne'),
      before,
    )
  })
}
