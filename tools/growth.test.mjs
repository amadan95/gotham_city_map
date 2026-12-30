import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inside, park, crossings, ids } from '../src/data.ts'
import { dist } from '../src/clay.ts'
import { World } from '../src/world.ts'
import { metresPerUnit, sculpt } from '../src/scale.ts'
import { districtAt, touches, reserves, wallPath } from '../src/districts.ts'
import { laneHeight, trainSchedule, trainScale } from '../src/transit.ts'
import { metresBetween } from '../src/geography.ts'

function countFabric(world) {
  const f = world.fabric,
    blocks = new Set(),
    districts = new Map()
  const lengths = world.streets.names.reduce((s, { a, b }) => s + metresBetween(a, b, world.id === 'modern'), 0) / 1000
  for (const p of f.parcels) {
    districts.set(p.district, (districts.get(p.district) ?? 0) + 1)
    blocks.add(p.block)
  }
  return { districts, blocks: blocks.size, km: lengths, buildings: f.parcels.length }
}
function separated(p, q) {
  const u = q.x - p.x,
    v = q.y - p.y,
    cs = Math.cos(p.angle),
    sn = Math.sin(p.angle)
  const ca = Math.abs(Math.cos(q.angle - p.angle)),
    sa = Math.abs(Math.sin(q.angle - p.angle))
  return (
    2 * Math.abs(u * cs + v * sn) > p.w + q.w * ca + q.d * sa - 1e-6 ||
    2 * Math.abs(v * cs - u * sn) > p.d + q.d * ca + q.w * sa - 1e-6
  )
}
function inspect(world) {
  const seen = new Map(),
    cells = new Map()
  const id = world.id
  for (const p of world.fabric.parcels) {
    const { x, y, w, d, angle } = p,
      key = Math.floor(x / 10) + Math.floor(y / 10) * 1000
    if (!cells.has(key)) cells.set(key, [])
    const ok = ([x, y]) =>
      world.coast.some((poly) => inside([x, y], poly)) && (id === 'city' || !inside([x, y], park))
    const cs = Math.cos(angle),
      sn = Math.sin(angle)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const corner = [x + i * w * cs * 0.5 - j * d * sn * 0.5, y + i * w * sn * 0.5 + j * d * cs * 0.5]
        assert.ok(ok(corner), id + ' footprint cuts through water or park at ' + corner)
      }
    assert.equal(districtAt(id, x, y, world.coast), p.district, id + ' at ' + x + ',' + y)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const q of cells.get(key + i + 1000 * j) ?? []) {
          if (Math.abs(q.x - x) > 8 || Math.abs(q.y - y) > 8) continue
          assert.ok(separated(p, q) || separated(q, p), id + ' overlap ' + p.block + ' with ' + q.block)
        }
    cells.get(key).push(p)
    const k = p.block + '/' + p.seed
    assert.ok(!seen.has(k), 'duplicate plot ' + k)
    seen.set(k, [p.x, p.y])
  }
  return seen
}
test('regional spacing preserves the physical size of a block, vehicle and landmark', (t) => {
  const w = new World('modern')
  try {
    const { km, buildings, blocks, districts } = countFabric(w)
    assert.ok(km > 1100 && buildings > 29000 && blocks > 3500)
    assert.equal(blocks, w.fabric.blocks)
    assert.ok(districts.size >= 23)
    assert.ok(Math.min(...districts.values()) >= 225)
    assert.equal(sculpt * metresPerUnit, 3)
    assert.equal(metresBetween([0, 0], [1000, 0]), 12000)
    assert.equal(metresBetween([0, 0], [0, 1200]), 14400)
    const wayne = w.sites.find((p) => p.id === 'wayne')
    const monarch = w.sites.find((p) => p.id === 'monarch')
    const segment = [[wayne.x, wayne.y], [monarch.x, monarch.y], 0.05]
    assert.ok(Math.abs(metresBetween(segment[0], segment[1], true) - 1701.64) < 0.1)
    const crossed = w.fabric.parcels.filter((p) =>
      touches(p.x, p.y, Math.cos(p.angle), Math.sin(p.angle), p.w / 2, p.d / 2, segment),
    )
    const neighborhoods = new Set(crossed.map((p) => p.district)),
      blockCount = new Set(crossed.map((p) => p.block)).size
    assert.ok(crossed.length > 25 && blockCount >= 11)
    assert.ok(neighborhoods.has('Diamond District') && neighborhoods.has('Park Row'))
    const box = [...w.map.buckets]
      .filter(([k]) => k.startsWith('b'))
      .some(([, g]) => {
        const a = g.getAttribute('loc').data.array
        for (let i = 0; i < g.instanceCount * 16; i += 16)
          if (
            a[i] === 695 &&
            a[i + 2] === 675 &&
            a[i + 4] * metresPerUnit === 66 &&
            a[i + 6] * metresPerUnit === 57
          )
            return true
        return false
      })
    assert.ok(box, 'theater shell remains 66 by 57 metres')
    assert.ok(Math.abs(14.1 * trainScale * metresPerUnit - 20.812) < 0.02)
    t.diagnostic(
      JSON.stringify({
        buildings,
        blocks,
        districts: districts.size,
        namedStreetKm: +km.toFixed(2),
        theaterToTowerLots: crossed.length,
        theaterToTowerBlocks: blockCount,
      }),
    )
  } finally {
    w.dispose()
  }
})
test('each bridge meets a street and the road deck meets grade at its ends', () => {
  const w = new World('modern')
  try {
    for (const [a, b] of crossings)
      for (const p of [a, b])
        assert.ok(
          w.streets.strokes.some((s) => touches(...p, 1, 0, 0.05, 0.05, s)),
          'missing street at ' + p,
        )
    for (const lane of w.lanes.filter((l) => l.bridge)) {
      for (const p of [lane.bridge.pts[0], lane.bridge.pts.at(-1)]) assert.ok(laneHeight(lane, ...p) < 0.13)
      assert.ok(laneHeight(lane, ...lane.bridge.get(lane.bridge.length / 2)) > 1)
    }
    const [x, y] = w.rails[0].get(trainSchedule(w.rails[0], 0)[1].to)
    const terminal = w.sites.find((p) => p.id === 'station')
    assert.ok(metresBetween([x, y], [terminal.x, terminal.y]) < 90)
  } finally {
    w.dispose()
  }
})
for (const id of ['modern', 'bridges', 'begins', 'city', 'knight']) {
  test(id + ' districts have a unique street frontage and disjoint dry parcels', () => {
    const w = new World(id)
    try {
      inspect(w)
      const corridor = w.rails.map((r) => r.pts)
      if (id === 'city') corridor.push(wallPath(w.coast[2]))
      for (const pts of corridor)
        for (let k = 1; k < pts.length; k++) {
          const stroke = [pts[k - 1], pts[k], id === 'city' ? 2.75 : 2.8]
          const lo = Math.min(pts[k - 1][0], pts[k][0]) - 6,
            hi = Math.max(pts[k - 1][0], pts[k][0]) + 6
          for (const p of w.fabric.parcels)
            if (p.x > lo && p.x < hi) {
              assert.ok(
                !touches(p.x, p.y, Math.cos(p.angle), Math.sin(p.angle), p.w / 2, p.d / 2, stroke),
                'corridor on ' + p.block,
              )
            }
        }
    } finally {
      w.dispose()
    }
  })
}
