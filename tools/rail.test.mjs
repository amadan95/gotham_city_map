import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.ts'
import { railService, trainSchedule, railHeights, trainScale } from '../src/transit.ts'
import { compactPoint } from '../src/rebuilt-grid.ts'
import { carPitch, compactRailRoute, copper } from '../src/models.ts'
import { Clay, dist } from '../src/clay.ts'
import { places } from '../src/places.ts'
import { reserves } from '../src/districts.ts'
import { centralTrainShed } from '../src/midtown.ts'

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

test('Gotham Central reserves its train shed and keeps the historic concourse address', () => {
  const terminal = places('modern').find((place) => place.id === 'station')
  assert.deepEqual([terminal.x, terminal.y], [593, 605])
  const reservations = reserves([terminal], 'modern')
  for (const [x, y] of [
    [593, 605],
    [600, 605],
    [601.9, 611],
    [597.9, 599],
  ]) {
    assert.ok(
      reservations.some(
        ([west, north, east, south]) =>
          x >= west && x <= east && y >= north && y <= south,
      ),
      'station footprint must reserve ' + [x, y],
    )
  }
})

test('a Copper carriage clears Gotham Central from approach to departure', () => {
  const clay = new Clay()
  try {
    centralTrainShed(clay)
    const rail = compactRailRoute(copper)
    const track = rail.drawn
    const stop = rail.distance(trainSchedule(copper, 0)[1].to)
    const floor = railHeights[0] + 0.125
    const roof = floor + 3.3 * trainScale
    const makeBounds = (x, y, angle, w, d) => {
      const halfX =
        (w * Math.abs(Math.cos(angle)) + d * Math.abs(Math.sin(angle))) / 2
      const halfY =
        (w * Math.abs(Math.sin(angle)) + d * Math.abs(Math.cos(angle))) / 2
      return [x - halfX, x + halfX, y - halfY, y + halfY]
    }
    const station = []
    for (const [key, instances] of Object.entries(clay.data)) {
      for (let i = 0; i < instances.length; i += 16) {
        const [x, z, y, angle, w, h, d] = instances.slice(i, i + 7)
        const bottom = key === 'v' ? z : z - h / 2
        if (bottom < roof && z + h / 2 > floor)
          station.push(makeBounds(...compactPoint(x, y), angle, w, d))
      }
    }
    assert.ok(station.length > 10, 'sample both platform edges and shed walls')
    for (let offset = -9; offset <= 9; offset += 0.05) {
      const [x, y] = track.get(stop + offset)
      const [ax, ay] = track.get(stop + offset - 5 * trainScale)
      const [bx, by] = track.get(stop + offset + 5 * trainScale)
      const [west, east, north, south] = makeBounds(
        x,
        y,
        Math.atan2(by - ay, bx - ax),
        16.5 * trainScale,
        3 * trainScale,
      )
      assert.ok(
        station.every(
          ([x0, x1, y0, y1]) =>
            east < x0 || west > x1 || south < y0 || north > y1,
        ),
        'carriage overlaps station geometry ' +
          offset.toFixed(2) +
          ' units from the stop',
      )
    }
  } finally {
    clay.dispose()
  }
})
