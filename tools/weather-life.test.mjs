import test from 'node:test'
import assert from 'node:assert/strict'
import { U } from '../src/clay.ts'
import { lightning, weatherLife } from '../src/weather-life.ts'

test('lightning is infrequent and disabled with reduced motion or gentle rain', () => {
  assert.equal(lightning(17, .4, true), 0)
  assert.equal(lightning(17, 1, false), 0)
  assert.ok(lightning(17, 1, true) > lightning(17.3, 1, true))
  assert.equal(lightning(18, 1, true), 0)
  assert.equal(lightning(114, 1, true), lightning(17, 1, true))
})

test('local vapor moves with the shared clock and harbor fog responds to weather', () => {
  function sample(t, zoom) {
    const mist = []
    const clay = { at() {}, mist(...args) { mist.push(args) }, rod() {}, box() {} }
    weatherLife(clay,t,zoom,506,617,false)
    return mist
  }
  assert.deepEqual(sample(10, 12), [])
  assert.notDeepEqual(sample(10, 16), sample(11, 16))
  assert.deepEqual(sample(10, 16), sample(10, 16))
  try {
    U.fog.value = .8
    assert.ok(sample(10,16).some((row) => row[3] === 23))
  } finally {
    U.fog.value = 0
  }
})
