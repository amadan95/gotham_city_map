import test from 'node:test'
import assert from 'node:assert/strict'
import { Clay } from '../src/clay.ts'
import { cityLife } from '../src/city-life.ts'
import { inside } from '../src/data.ts'
import { threeIslandsLayout as layout, blocks } from '../src/three-islands-layout.ts'
import { circuits, along, nearRoad, roadHeight, crossings, traffic } from '../src/city-routes.ts'

test('traffic and pavement fit the three occupied islands and bridge approaches', () => {
  assert.ok(circuits.length >= 8)
  for (const lane of circuits) {
    for (const site of [...blocks, ...layout.buildings, ...layout.waterfront]) {
      assert.equal(nearRoad(site, lane, 0.79), false, lane.id + ' / ' + site.id)
    }
    for (let d = 0; d < lane.length; d += 0.2) {
      const p = along(lane, d)
      assert.ok(p.every(Number.isFinite))
      assert.ok(layout.islands.some((i) => inside(p, i.coast)) || roadHeight(...p) > 1, lane.id + ' ' + p)
    }
  }
})

test('both walking and driving use the atlas clock and leave the transform clean', () => {
  function frame(t) {
    const c = new Clay()
    const n = cityLife(c, t, 18, 491, 596)
    assert.ok(n.cars > 80 && n.people > 300)
    assert.equal(c.baseHeight, 0)
    assert.deepEqual(c.origin, [0, 0])
    const geometry = Object.values(c.data).flat()
    assert.ok(geometry.every(Number.isFinite))
    return geometry
  }
  assert.deepEqual(frame(3), frame(3))
  assert.notDeepEqual(frame(3), frame(4))
})

test('traffic stops at signals, clears crossings and keeps its spacing', () => {
  let fleet = 0
  for (const lane of circuits) {
    fleet += lane.count
    for (let t = 0; t < lane.headway; t += 0.1) {
      const cars = Array.from({ length: lane.count }, (_, i) => traffic(lane, i, t))
      for (let j = 0; j < cars.length; j++) {
        const p = cars[j],
          q = cars[(j + 1) % cars.length]
        assert.ok((q.d - p.d + lane.length) % lane.length > 1.21, lane.id)
        if (crossings(lane, t).walk) assert.ok(Math.abs(p.d - lane.cross) > 0.72)
      }
    }
  }
  assert.ok(fleet > 50)
})
