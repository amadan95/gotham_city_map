import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.ts'
import { railService, trainSchedule, railHeights, trainScale } from '../src/transit.ts'
import { compactPoint } from '../src/rebuilt-grid.ts'
import { carPitch } from '../src/models.ts'
import { dist } from '../src/clay.ts'

// A departure must never double back along an earlier piece of rail, even
// at the closing seam where distances wrap back to zero.
function checkAlignment(pts) {
  const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
  const intersect = (a, b, c, d) => {
    for (const k of [0, 1])
      if (Math.max(a[k], b[k]) < Math.min(c[k], d[k]) || Math.max(c[k], d[k]) < Math.min(a[k], b[k]))
        return false
    return side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0
  }
  assert.deepEqual(pts.at(-1), pts[0])
  for (let p = 1; p < pts.length; p++) {
    const a = pts[p - 1],
      b = pts[p],
      c = pts[p + 1] ?? pts[1]
    assert.ok((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0, 'reversing track at ' + p)
    for (let q = p + 2; q < pts.length; q++) {
      if (p === 1 && q === pts.length - 1) continue
      assert.ok(!intersect(a, b, pts[q - 1], pts[q]), 'track crosses itself at ' + p + ' and ' + q)
    }
  }
}

test('one-way trains clear each other over two complete service cycles, including stops', (t) => {
  const w = new World('begins')
  const size = trainScale
  for (const [i, r] of w.rails.entries()) {
    const legs = trainSchedule(r, i),
      duration = legs.reduce((a, l) => a + l.duration + l.wait, 0)
    assert.equal(legs.at(-1).to, r.length)
    checkAlignment(r.pts)
    let prev = railService(r, i, 0),
      gap = Infinity,
      carGap = Infinity,
      steps = 0
    for (let f = 1; f <= Math.ceil(duration * 2 * 60); f++) {
      const trains = railService(r, i, f / 60)
      for (const [k, unit] of trains.entries()) {
        const diff = unit.d - prev[k].d
        assert.ok(diff >= -1e-6 || diff < -r.length * 0.99)
        if (diff > 1e-6) steps++
        for (const other of trains.slice(k + 1)) {
          const separation = dist(r.get(unit.d), r.get(other.d))
          gap = Math.min(gap, separation)
          // Compare each car when the two whole-train bounding circles overlap.
          // A nine-unit radius encloses each carriage including its coupler.
          if (separation < 2 * size * (carPitch * 1.5 + 9)) {
            for (let a = -1.5; a <= 1.5; a++)
              for (let b = -1.5; b <= 1.5; b++) {
                const d = dist(r.get(unit.d + a * carPitch * size), r.get(other.d + b * carPitch * size))
                carGap = Math.min(d, carGap)
                assert.ok(d > 18 * size, 'near miss at ' + f / 60 + ' of ' + d)
              }
          }
        }
      }
      prev = trains
    }
    assert.ok(steps > 0)
    // The closest sampled instant is at most 1/120 s away. Each of the two
    // centers can travel at most vmax/120 in that time. The full four-car
    // train fits this radius for every orientation and zoom level.
    const vmax = Math.max(
      ...legs.map((l) => (l.to - l.from) / (l.duration * (1 - Math.min(0.22, 1.3 / l.duration)))),
    )
    const radius = size * (carPitch * 1.5 + 9)
    const clearance = gap - 2 * radius - vmax / 60
    assert.ok(clearance > 0, 'insufficient separation between samples')
    t.diagnostic(
      ['Copper', 'Jade', 'Wayne'][i] +
        ' • ' +
        prev.length +
        ' trains • ' +
        (duration * 2).toFixed(2) +
        's • ' +
        (prev.length > 1
          ? gap.toFixed(2) +
            ' closest spacing' +
            ' / ' +
            clearance.toFixed(2) +
            ' clearance bound' +
            (isFinite(carGap) ? ' / ' + carGap.toFixed(2) + ' nearest cars' : '')
          : 'single train'),
    )
    const carRoof = 0.125 + 3.3 * size
    const underside = 0.17 + 0.365 / 2
    for (const other of railHeights.slice(i + 1))
      assert.ok(
        Math.abs(railHeights[i] - other) > carRoof + underside + 0.5,
        'six metres clearance above lower train',
      )
  }
  w.dispose()
})

test('compact tracks retain the station anchors and clear a full-length train', () => {
  const world = new World('modern')
  try {
    for (const [i, route] of world.rails.entries()) {
      const physical = world.displayRails[i]
      assert.ok(physical.drawn.length < route.length)
      for (const stop of trainSchedule(route, i)) {
        const [x, y] = route.get(stop.to)
        assert.ok(dist(physical.drawn.get(physical.distance(stop.to)), compactPoint(x, y)) < 1e-8)
      }
      for (let t = 0; t < 270; t += 0.4) {
        const centers = railService(route, i, t).map((train) => physical.drawn.get(physical.distance(train.d)))
        for (const [j, center] of centers.entries())
          for (const other of centers.slice(j + 1))
            assert.ok(dist(center, other) > 2 * trainScale * (1.5 * carPitch + 9))
      }
    }
  } finally {
    world.dispose()
  }
})
