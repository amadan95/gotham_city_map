import test from 'node:test'
import assert from 'node:assert/strict'
import { bankCalls, incidentStage, recordBankCalls } from '../src/incident-scenes.ts'
import { CityHistory } from '../src/city-history.ts'

test('bank calls have bounded deterministic timing across an hour', () => {
  const calls = bankCalls(3600, 567)
  assert.ok(calls.length >= 7)
  for (let i = 1; i < calls.length; i++) {
    const gap = calls[i].startsAt - calls[i - 1].startsAt
    assert.ok(gap >= 300 && gap <= 600)
  }
  assert.deepEqual(bankCalls(3600, 567), calls)
  assert.ok(bankCalls(1e9, 567).length <= 8)
})

test('the bank progresses from arrival to response and through repairs', () => {
  const [call] = bankCalls(250, 567)
  assert.deepEqual(
    [-1, 0, 9, 16, 30, 47, 65, 290, 315].map((t) => incidentStage(call, call.startsAt + t)),
    ['pending','arrival','alarm','dispatch','rescue','cleanup','boarded','repair','repaired']
  )
  const city = new CityHistory(undefined, 1000, 567)
  city.tick(call.startsAt + 315)
  recordBankCalls(city)
  recordBankCalls(city)
  assert.deepEqual(city.events, [call])
  assert.match(city.events[0].headline, /Gotham Gazette/)
})
