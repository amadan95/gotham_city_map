import test from 'node:test'
import assert from 'node:assert/strict'
import { parkRowSchedule, pigeonLift } from '../src/routines.ts'

test('the passenger hails a cab, waits for it, and reaches its door before departure', () => {
  assert.equal(parkRowSchedule(14).passenger.moving, false)
  assert.equal(parkRowSchedule(20).cab.moving, true)
  const boarding = parkRowSchedule(29.999)
  assert.equal(boarding.cab.moving, false)
  assert.equal(boarding.passenger.x, boarding.cab.x)
  assert.ok(Math.abs(boarding.passenger.y - boarding.cab.y) < .33)
  assert.equal(parkRowSchedule(30).passenger, undefined)
  assert.equal(parkRowSchedule(35).cab.moving, true)
})

test('routines repeat independently of camera and the service vehicles take turns', () => {
  for (let second = 0; second < 300; second += .25) {
    const pose = parkRowSchedule(second)
    assert.deepEqual(parkRowSchedule(second - 360), pose)
    assert.ok([pose.cab, pose.van, pose.patrol].filter(Boolean).length < 2)
    if (pose.courier) assert.equal(pose.van.moving, false)
  }
})

test('the station flock scatters smoothly as Copper approaches', () => {
  assert.equal(pigeonLift(14), 0)
  assert.ok(pigeonLift(5) > pigeonLift(8))
  assert.equal(pigeonLift(2), 1)
})
