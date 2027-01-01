import test from 'node:test'
import assert from 'node:assert/strict'
import { clues, clueCalls, visibleClues } from '../src/clues.ts'
import { addressOf } from '../src/gotham-sites.ts'

test('ten clues have distinct addresses in Greater Gotham', () => {
  assert.equal(new Set(clues.map(clue => clue.id)).size,10)
  for (const clue of clues) assert.ok(addressOf.has(clue.site), clue.site)
})

test('temporary traces last through aftermath and clear after repairs', () => {
  const [report] = clueCalls(100,0)
  assert.equal(visibleClues([report],report.startsAt-1).length,2)
  assert.equal(visibleClues([report],report.endsAt+1).length,3)
  assert.equal(visibleClues([report],report.repairedAt).length,2)
  assert.equal(clueCalls(100,0)[0].id,report.id)
  assert.ok(clueCalls(1e9,0).length<=11)
})
