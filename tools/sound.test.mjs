import test from 'node:test'
import assert from 'node:assert/strict'
import { mixSound } from '../src/sound.ts'

const frame = {
  t: 10, x: 321, y: 467, z: 18, bearing: 0, weather: 0, regional: true, paused: false,
  moving: [{id:'copper',x:329,y:467}], dispatch: true, siren: {x:327,y:468},
}

test('sound falls off with distance and follows camera bearing', () => {
  const local = mixSound(frame)
  const far = mixSound({...frame,x:603})
  assert.ok(local.jazz.gain > far.jazz.gain)
  assert.ok(local.rail.gain > far.rail.gain)
  assert.ok(local.siren.pan > 0)
  assert.ok(mixSound({...frame,bearing:Math.PI}).siren.pan < 0)
})

test('pause mutes each source and rain responds to the weather', () => {
  assert.ok(Object.values(mixSound({...frame,paused:true})).every((cue) => cue.gain === 0))
  assert.equal(mixSound(frame).rain.gain, 0)
  assert.ok(mixSound({...frame,weather:1}).rain.gain > 0)
})
