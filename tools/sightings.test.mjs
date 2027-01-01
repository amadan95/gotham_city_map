import test from 'node:test'
import assert from 'node:assert/strict'
import { patrolSighting, sightingPose } from '../src/sightings.ts'

test('unprompted sightings are brief, exclusive and repeatable across cameras', () => {
  let visible = 0
  const kinds = new Set()
  for (let t = 0; t < 3650; ++t) {
    const sighting = patrolSighting(t, 3)
    assert.deepEqual(patrolSighting(t, 3), sighting)
    if (!sighting) continue
    assert.ok(sighting.seconds >= 0 && sighting.seconds < 15)
    kinds.add(sighting.kind)
    visible++
  }
  assert.equal(kinds.size, 10)
  assert.ok(visible <= 150)
})

test('rooftop glide follows a track instead of the current view', () => {
  const a = sightingPose({ kind: 'glide', seconds: 2 }, true)
  const b = sightingPose({ kind: 'glide', seconds: 8 }, true)
  assert.ok(b.x > a.x && b.h > a.h)
  assert.equal(sightingPose({ kind: 'watch', seconds: 15 }, false).alpha, 0)
  assert.equal(sightingPose({ kind: 'signal', seconds: 6 }, true).actor, 3)
})
