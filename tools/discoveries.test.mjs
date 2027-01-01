import test from 'node:test'
import assert from 'node:assert/strict'
import { discoveries, discoverySite, discoveryVisible } from '../src/discoveries.ts'
import { citySigns } from '../src/gotham-sites.ts'

test('the ten discoveries can be reached at authored landmarks', () => {
  assert.equal(new Set(discoveries.map(({id})=>id)).size,10)
  for (const item of discoveries) {
    for (const regional of [false,true]) {
      const pose=discoverySite(item,regional)
      assert.ok(pose,item.id)
      assert.ok([pose.x,pose.y,pose.floor,pose.yaw].every(Number.isFinite))
    }
  }
  assert.ok(citySigns.some(({text})=>text.includes('JASON TODD')))
  assert.ok(citySigns.some(({text})=>text.includes('HARVEY DENT')))
})

test('late-night finds and the penny transport obey their schedules', () => {
  for (const item of discoveries) {
    assert.ok(Array.from({length:280},(_,t)=>t).some(t=>discoveryVisible(item,t,true)),item.id)
  }
  assert.equal(discoveryVisible(discoveries.find(({id})=>id==='janitor'),80,false),false)
  assert.equal(discoveryVisible(discoveries.find(({id})=>id==='penny'),44,true),false)
})
