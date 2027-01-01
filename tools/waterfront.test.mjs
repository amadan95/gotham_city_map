import test from 'node:test'
import assert from 'node:assert/strict'
import { Clay, Engine } from '../src/clay.ts'
import { PerspectiveCamera } from 'three'
import { Route } from '../src/models.ts'
import { inside } from '../src/data.ts'
import { harborBoats, waterfrontLife } from '../src/waterfront-life.ts'
import { threeIslandsLayout as layout, blocks, footprintsOverlap, footprintCorners, island } from '../src/three-islands-layout.ts'
import { places } from '../src/places.ts'
import { signFor } from '../src/landmark-signs.ts'

const gap = ([x, y], [a, b], [u, v]) => {
  const dx = u - a, dy = v - b
  const k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - a - dx * k, y - b - dy * k)
}
const samples = route => Array.from({ length: Math.ceil(route.length * 6) }, (_, i) => route.get(i / 6))

test('each vessel has sea room throughout its circuit, clear of ferry, liner, piers and neighboring lanes', () => {
  const lanes = [{ route: new Route(layout.ferry.points), radius: 15 * layout.ferry.vesselScale }]
  const fixed = [
    [[477, 610.85], [491, 610.85], 1.67], [[410, 617], [422, 617], 1.66],
    [[412, 621], [412, 632], .62], [[421, 621], [421, 632], .62],
    [[551.2, 622.47], [567, 623.30], .53],
    [[407.5, 621], [424.5, 621], .95], [[533, 598], [533, 598], 2.8],
    [[457, 601.2], [430, 632.5], 3.15], [[470, 603.75], [470, 628.53], 2.1],
    [[495.15, 605.25], [495.15, 626.65], .55]
  ]
  assert.ok(harborBoats.length >= 4)
  for (const { id, radius, route } of harborBoats) {
    assert.deepEqual(route.pts[0], route.pts.at(-1), id)
    for (const p of samples(route)) {
      const label = id + ' at ' + p.slice(0, 2)
      for (const { coast } of layout.islands) {
        assert.ok(!inside(p, coast), label)
        for (const [j, v] of coast.entries()) assert.ok(gap(p, v, coast[(j + 1) % coast.length]) > radius + .42, label)
      }
      for (const [a, b, r] of fixed) assert.ok(gap(p, a, b) > radius + r, label + ' near ' + a)
      for (const lane of lanes) {
        const path = lane.route.pts
        for (let i = 1; i < path.length; i++) assert.ok(gap(p, path[i - 1], path[i]) > radius + lane.radius + .1, label)
      }
    }
    lanes.push({ route, radius })
  }
})

test('water traffic follows the shared clock and has stable identities', () => {
  const sample = t => {
    const c = new Clay(), moving = []
    waterfrontLife(c, t, 18, moving)
    assert.ok(Object.values(c.data).every(arr => arr.every(Number.isFinite)))
    assert.deepEqual(moving.map(p => p.id), harborBoats.map(p => p.id))
    assert.equal(new Set(moving.map(p => p.id)).size, harborBoats.length)
    return moving
  }
  const routes = places('three-islands').filter(p => p.kind === 'route')
  for (const { id, name } of harborBoats) assert.equal(routes.find(p => p.id === id)?.name, name)
  const start = sample(0)
  assert.deepEqual(sample(0), start)
  sample(4).forEach((p, i) => assert.ok(Math.hypot(p.x - start[i].x, p.y - start[i].y) > 1))
})

test('a full circuit stays in view above the roofs and bridge towers on phone and desktop', () => {
  const obstacles = [
    ...layout.buildings, ...blocks, ...layout.waterfront,
    ...[
      [[470, 610], [4.1, 1.24], 6.1], [[470, 622], [4.1, 1.24], 6.1],
      [[484, 610.85], [15, 3.42], 3.1], [[416, 617], [14, 3.52], 3.1],
      [[452.1, 606.87], [6.43, 2.4], 8.48, .71], [[434.9, 626.82], [6.43, 2.4], 8.48, .71],
      [[530.84, 566], [32, 2.2], 4.54]
    ].map(([center, footprint, height, yaw = 0]) => ({ center, footprint, height, yaw, id: 'harbor works ' + center }))
  ]
  for (const { route, id, bearing, pitch } of harborBoats) {
    const sx = Math.sin(bearing), sy = Math.cos(bearing)
    const near = obstacles.filter(o => route.pts.some(p => Math.hypot(o.center[0] - p[0], o.center[1] - p[1]) < 50))
    for (const phone of [false, true]) {
      const offset = phone ? 2.96 : -.68
      const e = Object.assign(Object.create(Engine.prototype), {
        x: sx * offset, y: sy * offset, z: phone ? 18.23 : 18.7, b: bearing, pitch,
        plan: 0, w: phone ? 390 : 1440, h: phone ? 844 : 900, compact: false,
        cameraCompaction: 0, camera: new PerspectiveCamera()
      })
      e.pose()
      const [u, v] = e.project(0, 0, .7)
      assert.ok(Math.abs(u - e.w / 2) < 1 && v > 80 && v < e.h - 200, id + ' framing')
      const eye = e.camera.position
      const d = Math.hypot(eye.x, eye.z), slope = (eye.y - .25) / d
      for (const [x, y] of samples(route)) for (const o of near) {
        const [a, b] = o.center, [w, h] = o.footprint
        const along = (a - x) * sx + (b - y) * sy
        const across = Math.abs((a - x) * sy - (b - y) * sx)
        const s = Math.abs(Math.sin(bearing + o.yaw)), c = Math.abs(Math.cos(bearing + o.yaw))
        const far = (s * w + c * h) / 2
        if (across > (c * w + s * h) / 2 + .25 || along + far < 0 || along - far > d) continue
        const top = o.height + (o.island ? island(o.island).elevation : 0)
        assert.ok(.25 + Math.max(0, along - far) * slope > top, id + ' behind ' + o.id)
      }
    }
  }
})

test('the named waterfront sites have signs, map entries and reserved ground', () => {
  const catalogue = places('three-islands')
  assert.ok(layout.waterfront.length >= 8)
  for (const s of layout.waterfront) {
    assert.equal(signFor(s.id)?.text, s.name, s.id)
    assert.equal(catalogue.find(p => p.id === s.id)?.name, s.name, s.id)
    for (const b of [...layout.buildings, ...blocks]) assert.ok(!footprintsOverlap(s, b), s.id + ' / ' + b.id)
    if (!s.berth) for (const point of footprintCorners(s)) assert.ok(inside(point, island(s.island).coast), s.id)
  }
})
