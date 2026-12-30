import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compactPoint, originalPoint } from '../src/rebuilt-grid.ts'
import { Clay, Engine } from '../src/clay.ts'
import { places } from '../src/places.ts'


test('Rebuilt closes regional gaps and preserves the Park Row sidewalk', () => {
  const [wayne, monarch] = [compactPoint(620, 535), compactPoint(695, 675)]
  assert.ok(Math.hypot(monarch[0] - wayne[0], monarch[1] - wayne[1]) < Math.hypot(75, 140))
  const alley = compactPoint(699, 675.25)
  assert.deepEqual(alley.map((v, i) => v - monarch[i]), [4, 0.25])
  assert.ok(compactPoint(600, 800)[1] - compactPoint(600, 720)[1] < 50)
})

test('picking can recover stable authored addresses across each axis', () => {
  for (let n = -100; n <= 1200; n += 0.75) {
    const p = originalPoint(...compactPoint(n, 1060 - n))
    assert.ok(Math.abs(p[0] - n) < 1e-8 && Math.abs(p[1] - (1060 - n)) < 1e-8)
  }
})

test('local land and landmark models share the same translated platform', () => {
  const clay = new Clay()
  try {
    const origin = [349, 185]
    clay.mat.uniforms.compact.value = 1
    clay.at(...origin, 0.29, 0.25)
    clay.land([[-6, -7], [6, -7], [6, 7], [-6, 7]], 1.2, '777777', '', 0.03)
    assert.deepEqual(clay.origin, origin)
    assert.equal(clay.scale, 0.25)
    clay.flush()
    const [, land] = [...clay.buckets].find(([key]) => key.startsWith('land'))
    land.computeBoundingBox()
    const [x, y] = compactPoint(...origin)
    const { min, max } = land.boundingBox
    assert.ok(Math.abs((min.x + max.x) / 2 - x) < 0.001)
    assert.ok(Math.abs((min.z + max.z) / 2 - y) < 0.001)
    assert.ok(Math.abs(max.y + land.getAttribute('loc').getY(0) - 0.3) < 0.001)
  } finally {
    clay.dispose()
  }
})


test('consolidated sites keep distinct addresses and retain their source editions', () => {
  const modern = places('modern')
  const modernPlaces = new Map(modern.map((p) => [p.id, p]))
  assert.equal(modernPlaces.size, modern.length)
  for (const id of ['works', 'commerce', 'landing', 'gasworks', 'gate', 'intensive', 'medical',
    'prison', 'glass', 'arkham-mansion', 'park-court', 'bowery-museum', 'flooded-mile', 'wayne-powers', 'metro'])
    assert.ok(modernPlaces.get(id)?.sources.length, id)
  assert.equal(modernPlaces.get('court').name, 'County Courthouse')
  assert.equal(modernPlaces.get('exchange').name, 'Stock Exchange')
  assert.equal(places('asylum').find((p) => p.id === 'glass').name, 'Botanical Gardens')
  assert.equal(places('begins').find((p) => p.id === 'metro').kind, 'route')
})


test('panning keeps the cursor on the same physical point across a compacted channel', () => {
  const engine = Object.assign(Object.create(Engine.prototype), { compact: true, x: 601, y: 705 })
  const a = [601, 694], b = [601, 727]
  const before = compactPoint(engine.x, engine.y)
  const expected = compactPoint(...a)[1] - compactPoint(...b)[1]
  engine.shiftGround(a, b)
  assert.ok(Math.abs(compactPoint(engine.x, engine.y)[1] - before[1] - expected) < 1e-8)
})
