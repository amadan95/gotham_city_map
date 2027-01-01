import test from 'node:test'
import assert from 'node:assert/strict'
import { threeIslandsLayout as layout, blocks, walkDistance } from '../src/three-islands-layout.ts'
import { inside } from '../src/data.ts'
import { harborBridgeAlignment } from '../src/grand-waterfront.ts'
import { places } from '../src/places.ts'

const formerArea = { midtown: 29059.5, 'old-gotham': 12979.15, arkham: 13269.5 }
const area = pts => Math.abs(pts.reduce((sum, [x, y], i) => {
  const [u, v] = pts[(i + 1) % pts.length]
  return sum + x * v - y * u
}, 0)) / 2

test('modest real growth on each island, with a continuous inhabited edge', () => {
  for (const {id, coast} of layout.islands) {
    const growth = area(coast) / formerArea[id]
    assert.ok(growth > 1.04 && growth < 1.23, id + ' area ratio ' + growth)
    const local = [...layout.buildings, ...blocks].filter(b => b.island === id)
    assert.ok(local.length >= (id === 'arkham' ? 10 : 100), id)
    if (id === 'arkham') continue // the woodland reserve is intentionally unbuilt
    for (const [x, y] of coast) {
      assert.ok(local.some(b => Math.hypot(b.center[0] - x, b.center[1] - y) < 36),
        id + ' unused edge near ' + [x, y])
    }
  }
})

test('wide water remains open between both pairs of quays', () => {
  const inWater = p => layout.islands.every(i => !inside(p, i.coast))
  for (let y = 606; y < 626; y += 0.5) assert.ok(inWater([495.15, y]))
  for (let x = 519; x < 540; x += 0.5) assert.ok(inWater([x, 581]))
  const [a, b] = layout.crossings[0].points
  const route = places('three-islands').find(p => p.id === layout.walk.id)
  assert.equal(route.x, (a[0] + b[0]) / 2)
  assert.equal(route.y, (a[1] + b[1]) / 2)
  assert.ok(route.note.includes(Math.round(walkDistance()) + ' m'))
})

test('landings reach dry ground while cargo slips open onto the water', () => {
  const [north, south, east] = layout.islands
  for (const { landfalls: [[x, y], [a, b]] } of [layout.suspensionBridge, harborBridgeAlignment]) {
    assert.ok(inside([x, y - 0.1], north.coast))
    assert.ok(inside([a, b + 0.1], south.coast))
  }
  assert.ok(inside([517.5, 566], north.coast))
  assert.ok(inside([545.65, 566], east.coast))
  for (const x of [550, 556, 562]) {
    assert.ok(inside([x, 658], south.coast))
    assert.ok(!inside([x, 664], south.coast))
  }
})
