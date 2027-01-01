import test from 'node:test'
import assert from 'node:assert/strict'
import { districtDressing, districtLife, districtScenes } from '../src/district-routines.ts'
import { coasts } from '../src/gotham-map.ts'
import { inside } from '../src/data.ts'

const shapes = new Set(['box', 'rect', 'rod', 'put', 'ball', 'cyl'])
function recorder() {
  const rows = []
  const clay = new Proxy({}, {
    get(_obj, key) {
      return (...args) => {
        if (shapes.has(key)) {
          assert.ok(args.flat().every((arg) => typeof arg !== 'number' || Number.isFinite(arg)))
          rows.push([key, ...args])
        }
      }
    },
  })
  return { rows, clay }
}

test('nine unique neighborhood layouts have detail and stay on land', () => {
  assert.equal(new Set(districtScenes.map(({ kind }) => kind)).size, 9)
  for (const scene of districtScenes) {
    if (scene.kind !== 'harbor')
      assert.ok(Object.values(coasts).some((poly) => inside([scene.x, scene.y], poly)), scene.kind)
    const { rows, clay } = recorder()
    districtLife(clay, 14, 18, scene.x, scene.y)
    assert.ok(rows.length > 2, scene.kind)
  }
  const { rows, clay } = recorder()
  districtDressing(clay)
  assert.ok(rows.length > 200)
})

test('local street routines change with time and cull at atlas scale', () => {
  const first = recorder(), second = recorder(), wide = recorder()
  districtLife(first.clay, 1, 18, 459, 793)
  districtLife(second.clay, 3, 18, 459, 793)
  districtLife(wide.clay, 3, 12, 459, 793)
  assert.notDeepEqual(first.rows, second.rows)
  assert.deepEqual(wide.rows, [])
})
