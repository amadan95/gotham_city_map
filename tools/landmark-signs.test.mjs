import test from 'node:test'
import assert from 'node:assert/strict'
import { Clay, Engine } from '../src/clay.ts'
import { PerspectiveCamera } from 'three'
import { threeIslandsLayout as layout, island } from '../src/three-islands-layout.ts'
import { blocks, forecourts, footprintsOverlap } from '../src/three-islands-layout.ts'
import { places } from '../src/places.ts'
import { landmarkSigns, installLandmarkSigns, entrancePose } from '../src/landmark-signs.ts'

test('each named building has a permanent, searchable name on its entrance side', () => {
  const catalogue = places('three-islands')
  const clay = new Clay()
  installLandmarkSigns(clay)
  assert.equal(new Set(landmarkSigns.map(s => s.id)).size, landmarkSigns.length)
  assert.equal(clay.data.sign.length / 16, landmarkSigns.length)
  for (const b of layout.buildings) {
    const s = landmarkSigns.find(s => s.id === b.id)
    assert.ok(s, b.id)
    assert.equal(s.text, catalogue.find(p => p.id === b.id).name)
    assert.ok(s.z > island(b.island).elevation && s.z < island(b.island).elevation + b.height, s.id)
    assert.ok(s.width < b.footprint[0] && s.width >= 1.4 && s.height >= .23, s.id)
    const front = (s.y - b.center[1]) * Math.cos(s.yaw) - (s.x - b.center[0]) * Math.sin(s.yaw)
    assert.ok(front > b.footprint[1] * .28 && front <= b.footprint[1] / 2 + (s.id === 'monarch' ? 1.8 : .65), s.id)
  }
  for (const id of ['park', 'alley', 'cemetery', 'arkham-landing', 'ferry', 'copper']) {
    assert.ok(landmarkSigns.some(s => s.id === id), id)
  }
})

test('the approach to every entrance stays open', () => {
  for (const f of forecourts) {
    for (const b of blocks) assert.ok(!footprintsOverlap(f, b), f.id + ' blocked by ' + b.id)
  }
})

for (const [w, h] of [[1440, 900], [390, 844]]) {
  test('entrance camera fits every sign at ' + w, () => {
    for (const s of landmarkSigns) {
      const [x, y, z, b, pitch] = entrancePose(s, w, h)
      const e = Object.assign(Object.create(Engine.prototype), {
        x, y, z, b, pitch, w, h, plan: 0, compact: false, cameraCompaction: 0,
        streetHeight: s.z, streetFloor: s.floor,
        camera: new PerspectiveCamera(24, w / h, .1, 25000)
      })
      e.pose()
      const edge = dx => e.project(s.x + Math.cos(s.yaw) * dx, s.y + Math.sin(s.yaw) * dx, s.z)
      const [left, right] = [-1, 1].map(i => edge(i * s.width * .5))
      assert.ok(left[0] > w * .035 && right[0] < w * .965 && right[0] - left[0] > w * .21, s.id + ' ' + [left, right])
      assert.ok(left[1] > h * .19 && left[1] < h * .63, s.id)
      for (const u of [0, w * .5, w]) for (const v of [0, h * .5, h]) assert.ok(e.ground(u, v).every(Number.isFinite))
    }
  })
}
