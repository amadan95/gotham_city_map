import test from 'node:test'
import assert from 'node:assert/strict'
import { CityHistory } from '../src/city-history.ts'

function memory() {
  const records = new Map()
  return {
    getItem: (key) => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
  }
}

const incident = {
  id: 'bank-1', site: 'bank', startsAt: 5, endsAt: 65,
  repairedAt: 3600, headline: 'Police reopen the bank after a robbery',
}

test('an unfinished robbery and its schedule survive a browser restart', () => {
  const storage = memory()
  const city = new CityHistory(storage, 1000, 27)
  city.tick(28)
  city.add(incident)
  city.add(incident)
  city.suspend(29000)
  const reopened = new CityHistory(storage, 89000, 19)
  assert.equal(reopened.elapsed, 88)
  assert.equal(reopened.seed, 27)
  assert.deepEqual(reopened.events, [incident])
  assert.ok(reopened.elapsed > incident.endsAt && reopened.elapsed < incident.repairedAt)
})

test('long absences age out old history without replaying it', () => {
  const storage = memory()
  const city = new CityHistory(storage, 1000, 27)
  city.add(incident)
  city.save(1000)
  const reopened = new CityHistory(storage, 1000 + 8 * 86400000, 27)
  assert.equal(reopened.elapsed, 8 * 86400)
  assert.deepEqual(reopened.events, [])
})

test('backward clocks and unavailable storage leave the live city usable', () => {
  const storage = memory()
  const city = new CityHistory(storage, 10000, 27)
  city.tick(5)
  city.suspend(15000)
  city.resume(13000)
  assert.equal(city.elapsed, 5)
  assert.equal(new CityHistory(storage, 10000, 3).elapsed, 5)
  const fallback = new CityHistory({
    getItem: () => { throw Error('blocked') },
    setItem: () => { throw Error('blocked') },
  }, 1000, 27)
  fallback.tick(10)
  fallback.save(11000)
  assert.ok(fallback.storageFailed)
  assert.equal(fallback.elapsed, 10)
})
