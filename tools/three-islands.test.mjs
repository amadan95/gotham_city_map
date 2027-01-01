import test from 'node:test'
import { harborAddition } from '../src/harbor-additions.ts'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { Clay, Engine } from '../src/clay.ts'
import { buildBlocks } from '../src/blocks.ts'
import { inside } from '../src/data.ts'
import { fitCamera, harborPose, overheadPose } from '../src/geography.ts'
import { World } from '../src/world.ts'
import { trainScale, islandRun } from '../src/transit.ts'
import { carPitch } from '../src/models.ts'
import { model } from '../src/islands.ts'
import {
  threeIslandsLayout as layout,
  islandBounds,
  blocks,
  footprintsOverlap,
  footprintCorners,
  islandBuilding,
  island,
  walkDistance,
} from '../src/three-islands-layout.ts'

const restored = ['manor','stadium','arena','clock','museum','bank','iceberg','opera','uni','ace','blackgate','mill', 'royal', 'shreck', 'exchange', 'panessa', 'mercy', 'elliot', 'wonder-spire', 'armory', 'court', 'power', 'park-court', 'commerce']
const world = new World('three-islands')
const { buildings, islands, walk, rail, ferry } = layout
test('Midtown landmarks have distinct models within their reserved sites', () => {
  const signatures = []
  for (const id of ['wayne', 'gazette', 'gothcorp', 'stagg', 'station']) {
    const site = islandBuilding(id), shapes = []
    const fixture = {
      baseHeight: 0,
      at(x = 0, y = 0, yaw = 0, scale = 1) { this.pose = [x, y, yaw, scale]; return this },
      put(kind, x, y, z, w, d, h) {
        const [ox, oy, yaw, scale] = this.pose
        const px = ox + scale * (x * Math.cos(yaw) - y * Math.sin(yaw))
        const py = oy + scale * (x * Math.sin(yaw) + y * Math.cos(yaw))
        shapes.push({ kind, x: px, y: py, z: z * scale, w: w * scale, d: d * scale, h: h * scale })
      },
      box(...args) { this.put('box', ...args) },
      rect(...args) { this.put('rect', ...args) },
      ball(...args) { this.put('ball', ...args) },
      cyl(x, y, z, r, h) { this.put('cyl', x, y, z, 2 * r, 2 * r, h) },
      rod() {},
    }
    model(fixture, site, 0)
    assert.ok(shapes.length > 10, id)
    for (const s of shapes) {
      assert.ok(Math.abs(s.x - site.center[0]) + s.w / 2 <= site.footprint[0] / 2 + 0.2, `${id} width`)
      assert.ok(Math.abs(s.y - site.center[1]) + s.d / 2 <= site.footprint[1] / 2 + 0.2, `${id} depth`)
      assert.ok(s.z + s.h / 2 <= site.height + 0.2, `${id} height`)
    }
    signatures.push(shapes.map((s) => s.kind).join(','))
  }
  assert.equal(new Set(signatures).size, 5)
})
test('station approach has a clear central train corridor', () => {
  assert.ok(rail.width > 2 * 0.84 * rail.width / 4.7)
  assert.ok(rail.clearLength > 3 * carPitch * trainScale)
  assert.deepEqual(rail.points[0], rail.stop)
  assert.deepEqual(rail.points.at(-1), rail.stop)
})
test('authored dry sites and three separate shores', () => {
  const [left, top, right, bottom] = islandBounds
  assert.ok(right - left > 350 && right - left < 430)
  assert.ok(bottom - top > 266 && bottom - top < 322)
  assert.equal(islands.length, 3)
  assert.deepEqual(
    islands.map(i => buildings.filter(b => b.island === i.id && !restored.includes(b.id)).length),
    [14, 12, 4],
  )
  assert.equal(new Set(buildings.map((b) => b.id)).size, 30 + restored.length)
  for (const id of restored) {
    const site = islandBuilding(id)
    assert.ok(world.sites.some(p => p.id === id && p.x === site.center[0] && p.y === site.center[1]), id)
    for (const other of buildings) if (other !== site) assert.ok(!footprintsOverlap(site, other), id + ' / ' + other.id)
  }
  for (const b of buildings) {
    for (const p of footprintCorners(b)) assert.ok(inside(p, island(b.island).coast), b.id)
    assert.ok(world.sites.some((p) => p.id === b.id))
  }
  assert.deepEqual(
    islandBuilding('monarch').footprint.map((n) => n * 12),
    [66, 57],
  )
  for (const region of islands)
    for (const other of islands)
      if (region !== other) assert.ok(region.coast.every((p) => !inside(p, other.coast)))
})
test('shores do not intersect and the western bridge remains separate', () => {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  const intersects = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0
  for (let i = 0; i < islands.length; i++) {
    const coast = islands[i].coast
    for (let j = 0; j < coast.length; j++) {
      const a = coast[j], b = coast[(j + 1) % coast.length]
      for (let k = i; k < islands.length; k++) {
        const other = islands[k].coast
        for (let n = 0; n < other.length; n++) {
          if (i === k && (j === n || (j + 1) % coast.length === n || (n + 1) % coast.length === j)) continue
          assert.ok(!intersects(a, b, other[n], other[(n + 1) % other.length]), `${i}:${j} / ${k}:${n}`)
        }
      }
    }
  }
  const bridge = layout.suspensionBridge
  assert.ok(bridge.landfalls[0][0] < layout.crossings[0].points[0][0])
  assert.ok(bridge.piers.every((p) => islands.every((region) => !inside(p, region.coast))))
})
test('continuous walk including ramps and both quay landings', () => {
  assert.deepEqual(walk.points[0].slice(0, 2), islandBuilding('monarch').entrance)
  assert.deepEqual(walk.points.at(-1).slice(0, 2), islandBuilding('station').entrance)
  const lengths = walk.beats.map((b) => walkDistance(walk.points.slice(b.start, b.end + 1)))
  for (const [i, [min, max]] of [
    [40, 55],
    [95, 120],
    [250, 265],
    [120, 140],
  ].entries())
    assert.ok(lengths[i] >= min && lengths[i] <= max)
  assert.ok(Math.abs(lengths.reduce((a, b) => a + b) - walkDistance()) < 1e-6)
  assert.equal(Math.round(walkDistance()), 553)
  for (const [i, p] of walk.points.entries()) {
    if (i)
      assert.ok(
        world.streets.strokes.some(
          ([a, b]) =>
            a[0] === walk.points[i - 1][0] &&
            a[1] === walk.points[i - 1][1] &&
            b[0] === p[0] &&
            b[1] === p[1],
        ),
      )
    assert.ok(
      inside([p[0], p[1] + (i === 8 ? 0.001 : -0.001)], island(i <= 8 ? 'old-gotham' : 'midtown').coast),
    )
  }
})
test('car body envelope, platform stop, and ferry clearance', () => {
  const line = world.rails[0]
  assert.ok(4 * carPitch * trainScale < rail.clearLength)
  assert.equal(islandRun(line, 30).door, 1)
  for (let d = 0; d < line.length; d += 0.05) {
    const [x, y, yaw] = line.get(d)
    for (const u of [-7.4, 0, 7.4])
      for (const v of [-1.5, 1.5]) {
        const px = x + trainScale * (u * Math.cos(yaw) - v * Math.sin(yaw))
        const py = y + trainScale * (u * Math.sin(yaw) + v * Math.cos(yaw))
        for (const b of buildings) {
          if (b.id === 'station') {
            if (Math.abs(px - rail.stop[0]) < rail.clearLength / 2)
              assert.ok(Math.abs(py - rail.stop[1]) < 0.65 || py < 580)
          } else assert.ok(!inside([px, py], footprintCorners(b)), b.id)
        }
      }
  }
  for (const p of world.islandFerry.pts) {
    for (const coast of world.coast) assert.ok(!inside(p, coast))
    for (const q of [...line.pts, ...walk.points])
      assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 15 * ferry.vesselScale + 1)
  }
  ferry.landings.forEach((p, i) => assert.ok(inside(p, world.coast[i + 1])))
})
for (const [w, h] of [
  [1440, 900],
  [390, 844],
])
  test('projected Fit silhouettes ' + w, () => {
    for (const [x, y, z, pitch, plan] of [
      [...fitCamera(world, w, h, false), 0, 0],
      [...fitCamera(world, w, h, true), 0, 1],
    ]) {
      const e = Object.assign(Object.create(Engine.prototype), {
        x,
        y,
        z,
        pitch,
        plan,
        b: 0,
        w,
        h,
        compact: false,
        cameraCompaction: 0,
        camera: new PerspectiveCamera(24, w / h, 0.1, 25000),
      })
      e.pose()
      const vertices = world.coast.flat().map(([x, y]) => [x, y, 0])
      for (const b of [...buildings, ...blocks])
        for (const p of footprintCorners(b)) vertices.push([...p, b.height + island(b.island).elevation])
      for (const point of vertices) {
        const [u, v] = e.project(...point)
        assert.ok(u > 0 && u < w && v > 0 && v < h, point + ' projects to ' + [u, v])
      }
    }
  })

for (const [w, h] of [[1440, 900], [390, 844]])
  test('harbor arrival and ground projection ' + w, () => {
    const [x, y, z, b, pitch] = harborPose(w, h)
    const e = Object.assign(Object.create(Engine.prototype), {
      x, y, z, b, pitch, plan: 0, w, h, compact: false, cameraCompaction: 0,
      camera: new PerspectiveCamera(24, w / h, 0.1, 25000),
    })
    e.pose()
    const xs = footprintCorners(islandBuilding("station")).map(p => e.project(...p, 2)[0])
    assert.ok(Math.max(...xs) - Math.min(...xs) >= w * 0.12)
    for (const point of [[485, 578, 26.56], [495, 591.5, 3.34], [495.15, 615.95, 0.48]]) {
      const [u, v] = e.project(...point)
      assert.ok(u > 0 && u < w && v > 0 && v < h, point + ' projects to ' + [u, v])
    }
    assert.ok(world.coast.flat().some((p) => {
      const [u, v] = e.project(...p)
      return u < 0 || u > w || v < 0 || v > h
    }))
    for (const [u, v] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) {
      const point = e.ground(u, v)
      const projected = e.project(...point)
      assert.ok(Math.hypot(projected[0] - u, projected[1] - v) < 1e-6)
    }
  })

test('camera passes through every route node in either direction', async () => {
  const { walkingCamera } = await import('../src/navigation.ts')
  for (const reverse of [true, false]) {
    const points = reverse ? [...walk.points].reverse() : walk.points
    const pose = walkingCamera(walk.points, reverse, false)
    for (const [i, point] of points.entries()) {
      const [x, y] = pose(walkDistance(points.slice(0, i + 1)) / walkDistance(points))
      assert.ok(Math.hypot(x - point[0], y - point[1]) < 1e-8)
    }
  }
})

test('district blocks sit on dry land without covering other buildings', () => {
  assert.ok(blocks.length > 300)
  const placed = [...buildings]
  for (const block of blocks) {
    for (const p of footprintCorners(block)) assert.ok(inside(p, island(block.island).coast), block.id)
    for (const other of placed) assert.ok(!footprintsOverlap(block, other), block.id + ' / ' + other.id)
    placed.push(block)
  }
})


test('street walls have varied, address-stable architectural signatures', () => {
  const streets = new Map()
  for (const block of blocks) {
    assert.ok(block.street && block.id.includes(block.street))
    assert.ok(block.rhythm >= 2 && block.rhythm <= 5)
    const row = streets.get(block.street) ?? []
    row.push(block)
    streets.set(block.street, row)
  }
  const runs = new Set()
  for (const row of streets.values()) {
    row.sort((a, b) => a.order - b.order)
    const signatures = row.map(({ plan, roof, rhythm, setback }) => `${plan}/${roof}/${rhythm}/${setback}`)
    for (let i = 1; i < signatures.length; i++) assert.notEqual(signatures[i], signatures[i - 1])
    for (let i = 0; i + 6 <= row.length; i++) {
      const run = signatures.slice(i, i + 6)
      assert.ok(new Set(run).size >= 4)
      const key = run.join('|')
      assert.ok(!runs.has(key), `Repeated street wall: ${key}`)
      runs.add(key)
    }
  }
  for (const style of ['deco', 'brick', 'works', 'ward']) assert.ok(blocks.some((block) => block.style === style))
})


test('footprint collision respects angled lots and touching edges', () => {
  const a = { center: [0, 0], footprint: [4, 1], yaw: Math.PI / 4 }
  const b = { center: [0, 2], footprint: [4, 1], yaw: Math.PI / 4 }
  const c = { center: [0, 0.5], footprint: [4, 1], yaw: -Math.PI / 4 }
  assert.equal(footprintsOverlap(a, b), false)
  assert.equal(footprintsOverlap(a, c), true)
  assert.equal(footprintsOverlap({ ...a, yaw: 0 }, { ...a, center: [4, 0], yaw: 0 }), false)
})

test('ferry hull remains clear throughout the sound and bluff levels agree', () => {
  const distanceToSegment = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
  }
  const radius = 15 * ferry.vesselScale
  for (let i = 1; i < ferry.points.length; i++) {
    const a = ferry.points[i - 1], b = ferry.points[i]
    for (let j = 0; j <= 100; j++) {
      const p = [a[0] + (b[0] - a[0]) * j / 100, a[1] + (b[1] - a[1]) * j / 100]
      for (const region of islands) {
        assert.ok(!inside(p, region.coast))
        for (let k = 0; k < region.coast.length; k++)
          assert.ok(distanceToSegment(p, region.coast[k], region.coast[(k + 1) % region.coast.length]) > radius)
      }
      for (const pier of [[550, 658, 8], [556, 658, 11], [562, 658, 7]]) {
        const nearest = [Math.max(pier[0] - 1.3, Math.min(pier[0] + 1.3, p[0])), Math.max(pier[1], Math.min(pier[1] + pier[2], p[1]))]
        assert.ok(Math.hypot(p[0] - nearest[0], p[1] - nearest[1]) > radius)
      }
    }
  }
  ferry.paths.forEach((path, i) => {
    assert.deepEqual(path.at(-1), ferry.landings[i])
    assert.ok(inside(path[0], island(i ? 'arkham' : 'old-gotham').coast))
    assert.ok(inside(path.at(-1), island(i ? 'arkham' : 'old-gotham').coast))
  })
  assert.equal(layout.bluff.ground, island('arkham').elevation)
  assert.ok(layout.bluff.terraces.every((terrace) => terrace[4] >= layout.bluff.ground))
  for (const id of ['gate', 'glass', 'arkham']) {
    const site = islandBuilding(id)
    assert.equal(world.sites.find((place) => place.id === id).h, site.height + layout.bluff.ground)
  }
})


test('block detail preserves each lot footprint and crown through zoom levels', () => {
  const clay = new Clay()
  buildBlocks(clay)
  const instances = Object.values(clay.data).flatMap((values) => {
    const rows = []
    for (let i = 0; i < values.length; i += 16) rows.push(values.slice(i, i + 16))
    return rows
  })
  const sites = new Map(blocks.map((b) => [b.center.join(','), b]))
  const grouped = new Map()
  for (const row of instances) {
    const key = row.slice(12, 14).join(',')
    assert.ok(sites.has(key), `Unknown lot origin ${key}`)
    const group = grouped.get(key) ?? []
    group.push(row)
    grouped.set(key, group)
  }
  assert.equal(grouped.size, blocks.length)
  for (const [key, rows] of grouped) {
    const lot = sites.get(key)
    const extents = (visible) => {
      const corners = visible.flatMap((r) => {
        const [x, y, z, angle, w, h, d] = r
        return [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => [
          x + a * w / 2 * Math.cos(angle) - b * d / 2 * Math.sin(angle),
          z + a * w / 2 * Math.sin(angle) + b * d / 2 * Math.cos(angle),
          y + h / 2,
        ])
      })
      return [Math.min(...corners.map((p) => p[0])), Math.max(...corners.map((p) => p[0])),
        Math.min(...corners.map((p) => p[1])), Math.max(...corners.map((p) => p[1])),
        Math.max(...corners.map((p) => p[2]))]
    }
    const far = rows.filter((r) => r[14] === 0)
    const middle = rows.filter((r) => r[14] <= 16)
    const near = rows.filter((r) => r[14] <= 16.7)
    assert.ok(near.length > far.length, lot.id)
    assert.deepEqual(extents(middle), extents(far), lot.id)
    assert.deepEqual(extents(near), extents(far), lot.id)
  }
})

test('the twelve additional destinations each dispatch to dedicated architecture', () => {
  const signatures = new Set()
  for (const id of restored.slice(12)) {
    const parts = []
    const clay = new Proxy({}, {
      get: (_, kind) => (...args) => {
        for (const value of args.flat()) if (typeof value === 'number') assert.ok(Number.isFinite(value), id)
        parts.push(kind)
      }
    })
    assert.equal(harborAddition(clay, islandBuilding(id)), true, id)
    assert.ok(parts.length >= 5, id)
    signatures.add(parts.join(','))
  }
  assert.equal(signatures.size, 12)
})

for (const [w, h] of [[1440, 900], [390, 844], [844, 390], [640, 800]]) {
  test('overhead city keeps all landmarks clear of controls ' + w, () => {
    const [x, y, z, b, pitch] = overheadPose(w, h)
    const e = Object.assign(Object.create(Engine.prototype), {
      x, y, z, b, pitch, plan: 1, w, h, compact: false, cameraCompaction: 0,
      camera: new PerspectiveCamera(24, w / h, 0.1, 25000)
    })
    e.pose()
    for (const site of buildings) {
      for (const point of footprintCorners(site)) {
        const [u, v] = e.project(...point, site.height + island(site.island).elevation)
        assert.ok(u > 44 && u < w - 44 && v > 60 && v < h - 60, site.id)
      }
    }
  })
}
