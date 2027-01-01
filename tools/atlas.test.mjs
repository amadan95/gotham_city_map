import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  ids,
  metadata,
  view,
  opening,
  events,
  rail,
  railStops,
  outline,
  inside,
  crossings,
  wild,
} from '../src/data.ts'
import { places } from '../src/places.ts'
import { sculpt } from '../src/scale.ts'
import { trip } from '../src/transit.ts'
test('eighteen unique interpretations with dates and separate chronologies', () => {
  assert.equal(new Set(ids).size, 18)
  assert.equal(metadata.find((v) => v.id === '1961').storyDate, '1961')
  assert.equal(metadata.find((v) => v.id === 'year-one').released, 1987)
  for (let v of metadata) {
    assert.ok(!v.parent || ids.includes(v.parent))
    assert.ok(opening(v.id).every(Number.isFinite))
    assert.ok(view(v.id)[3].length)
  }
})
for (let id of ids)
  test(id + ' search and route integrity', () => {
    const rows = places(id),
      keys = new Set(rows.map((p) => p.id))
    assert.equal(rows.length, keys.size)
    assert.ok(rows.length > 1)
    for (const p of rows) {
      assert.ok(p.note.length >= 36 && p.name && p.area && p.source, p.id)
      assert.ok(p.x > 0 && p.x <= 1000 && p.y >= 0 && p.y <= 1200)
    }
    if (id === 'greater-gotham') {
      for (const k of ['copper','jade','harbor-rail','ferry']) assert.ok(keys.has(k))
    } else if (rail(id) && id !== 'three-islands')
      for (let [k, stops] of Object.entries(railStops)) {
        assert.ok(keys.has(k))
        for (let s of stops) assert.ok(keys.has(s), s)
      }
    if (wild(id)) {
      for (let k of ['monarch', 'station', 'gcpd', 'jade', 'copper', 'ferry']) assert.ok(!keys.has(k))
    }
    if (id === 'modern') for (let e of events) assert.ok(keys.has(e.id))
    for (let p of outline(id).filter((poly) => poly.length)) {
      assert.ok(p.length >= 3 && p.every((q) => q.every(Number.isFinite)))
    }
  })
test('crossings touch land at both ends', () => {
  for (const [a, b] of crossings)
    for (let p of [a, b])
      assert.ok(
        outline('modern').some((poly) => inside(p, poly)),
        String(p),
      )
})
test('local history stays distinct from alternate settings', () => {
  const arkham = ['modern', 'begins', 'asylum'].map((v) => places(v).find((p) => p.id === 'arkham').x)
  assert.equal(new Set(arkham).size, 3)
  assert.equal(
    places('bridges').find((p) => p.id === 'works').x,
    places('modern').find((p) => p.id === 'monarch').x,
  )
})
test('stops dwell and depart smoothly', () => {
  const a = [
    { from: 0, to: 100, duration: 9, wait: 2 },
    { from: 100, to: 220, duration: 9, wait: 2 },
  ]
  assert.equal(trip(10, a).d, 100)
  assert.equal(trip(10, a).door, 1)
  assert.equal(trip(9, a).speed, 0)
  assert.ok(trip(11.2, a).d > 100)
  assert.ok(trip(11.2, a).d < 101)
  assert.equal(trip(22, a).d, 0)
})
import { World, leaf } from '../src/world.ts'
import { poseAt, worlds } from '../src/tour.ts'
import { dist } from '../src/clay.ts'
test('camera remains locked in each inward wave and returns to the start', () => {
  for (const phone of [true, false]) {
    for (const [start, end] of [
      [15.8, 18.1],
      [28.8, 31.1],
    ])
      assert.deepEqual(poseAt(start, phone, false), poseAt(end, phone, false))
    assert.deepEqual(poseAt(0, phone, false), poseAt(38.3, phone, false))
  }
  assert.equal(worlds.length, 8)
  for (let i = 1; i < 8; i++)
    assert.ok(dist(poseAt(i * 6 - 0.001, false, true), poseAt(i * 6, false, true)) < 0.1)
})
test('every interpretation produces finite geometry and valid moving objects', () => {
  for (const id of ids) {
    const w = new World(id)
    assert.ok(w.map.buckets.size > 0)
    for (const b of w.map.buckets.values())
      assert.ok(b.getAttribute('loc').data.array.every(Number.isFinite), id)
    for (let t of [0, 4.7, 10, 22, 38, 56]) {
      w.update(t, 13, '', t)
      for (let p of w.moving) assert.ok(Number.isFinite(p.x + p.y + p.h))
      if (['before', 'rotterdam', 'rises', 'nml'].includes(id)) {
        assert.equal(w.rails.length, 0)
        assert.equal(w.moving.length, 0)
      }
    }
    w.dispose()
  }
})
test('bridge lifts before tall vessel arrives and lanes form closed circuits', () => {
  assert.equal(leaf(12.5), 1)
  assert.equal(leaf(20), 0)
  const w = new World('modern')
  assert.ok(w.lanes.some((l) => l.edges.length > 6))
  for (const l of w.lanes) {
    assert.ok(dist(l.route.pts[0], l.route.pts.at(-1)) < 0.001)
    assert.ok(l.legs.every((j) => j.duration > 0))
  }
  w.dispose()
})
test('two air lanes clear all tower tips', () => {
  const w = new World('beyond')
  w.update(8, 13, '', 8)
  const a = w.motion.buckets.get('b').getAttribute('loc').data
  let heights = new Set()
  for (let i = 0; i < a.array.length; i += 16)
    if (a.array[i + 4] === 10 * sculpt && a.array[i + 5] === 3 * sculpt && a.array[i + 6] === 4 * sculpt)
      heights.add(a.array[i + 1])
  assert.deepEqual([...heights].sort(), [172 * sculpt, 214 * sculpt])
  assert.ok(Math.min(...heights) > Math.max(...w.sites.map((s) => s.h)))
  for (const { h } of w.fabric.parcels) assert.ok(h * 1.1 + 1.2 < Math.min(...heights) - 0.5)
  w.dispose()
})
