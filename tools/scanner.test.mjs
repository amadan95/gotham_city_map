import test from 'node:test'
import assert from 'node:assert/strict'
import { scannerStatus } from '../src/scanner.ts'

const call = { startsAt: 100, endsAt: 163, repairedAt: 410 }

test('scanner lists active dispatch and clears after cleanup', () => {
  assert.equal(scannerStatus(undefined, 110), undefined)
  assert.equal(scannerStatus(call, 107), undefined)
  assert.match(scannerStatus(call, 110), /Alarm/)
  assert.match(scannerStatus(call, 120), /responding/)
  assert.match(scannerStatus(call, 135), /on scene/)
  assert.match(scannerStatus(call, 160), /secured/)
  assert.equal(scannerStatus(call, 164), undefined)
  assert.equal(scannerStatus(call, 300), undefined)
})
