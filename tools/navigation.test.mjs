import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.ts'
import { flight, streetHits, describeStreet } from '../src/navigation.ts'
import { compactPoint } from '../src/rebuilt-grid.ts'
import { metresBetween } from '../src/geography.ts'
test('long flights pull back over intervening blocks and land on the requested camera', () => {
  for (const aspect of [1440 / 900, 390 / 844]) {
    const a = [695, 675, 19.3, -0.7, 13]
    const b = [95, 235, 17.7, 0.4, 0]
    const trip = flight(a, b, aspect, 1.06)
    assert.deepEqual(trip.at(0), a)
    assert.deepEqual(trip.at(1), b)
    assert.ok(trip.duration > 1.37 && trip.duration <= 2.1)
    let last = a
    let minimum = 21
    for (let i = 1; i <= 120; i++) {
      const cur = trip.at(i / 120)
      assert.ok(cur[0] <= last[0] && cur[1] <= last[1])
      const span = 660 * 2 ** (13 - cur[2])
      assert.ok(Math.hypot(cur[0] - last[0], cur[1] - last[1]) < span * 0.045)
      assert.ok(Math.abs(cur[2] - last[2]) < 0.14)
      minimum = Math.min(minimum, cur[2])
      last = cur
    }
    assert.ok(minimum < 13)
    const local = flight(a, [695.1, 675, 19.5, 0, 0], aspect, 0.32)
    assert.equal(local.duration, 0.32)
    assert.equal(local.at(0.5)[2], 19.4)
  }
})
test('street index identifies a measured block near the search and disambiguates district names', (t) => {
  const w = new World('modern')
  try {
    const names = new Set(w.streets.names.map((q) => q.name))
    t.diagnostic(names.size + ' distinct street names and ' + w.streets.names.length + ' named stretches')
    assert.ok(names.size > 200)
    const [theatre, ...others] = streetHits(w, 'monarch street', [695, 675])
    assert.equal(theatre.area, 'Park Row')
    const info = describeStreet(w, theatre.index)
    assert.equal(info.name, 'Monarch Street')
    assert.ok(metresBetween(info.mid, [695, 675]) < 400)
    assert.ok(others.length > 0 && others.every((q) => q.area !== theatre.area))
    assert.match(info.note, /25 m wide/)
    assert.equal(streetHits(w, 'not in this atlas', [100, 100]).length, 0)
    assert.equal(describeStreet(w, Number.NaN), undefined)
  } finally {
    w.dispose()
  }
})
test('static tile bounds contain the farthest overhang even at street zoom', () => {
  const w = new World('modern')
  try {
    for (const [key, g] of w.map.buckets) {
      if (!key.includes('@')) continue
      const s = g.boundingSphere,
        b = g.getAttribute('loc').data.array
      for (let i = 0; i < g.instanceCount * 16; i += 16) {
        const radius = 0.5 * Math.hypot(b[i + 4], b[i + 5], b[i + 6])
        for (const dx of [-radius, radius])
          for (const dy of [-radius, radius])
            for (const dz of [-radius, radius]) {
              const [x, y] = compactPoint(b[i] + dx, b[i + 2] + dy)
              const d = Math.hypot(s.center.x - x, s.center.z - y, s.center.y - b[i + 1] - dz)
              assert.ok(d < s.radius + 0.01, key)
            }
      }
    }
  } finally {
    w.dispose()
  }
})
