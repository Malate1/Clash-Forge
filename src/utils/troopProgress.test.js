import test from 'node:test'
import assert from 'node:assert/strict'
import { isAirTroop, summarizeTroopProgress } from './troopProgress.js'

test('uses published flight classification for air and ground troops', () => {
  assert.equal(isAirTroop('Balloon'), true)
  assert.equal(isAirTroop('Sky Wagon'), true)
  assert.equal(isAirTroop('Dragon'), true)
  assert.equal(isAirTroop('Root Rider'), false)
  assert.equal(isAirTroop('Golem'), false)
})

test('summarizes troop levels against current Town Hall caps', () => {
  const result = summarizeTroopProgress(
    [
      { name: 'Balloon', level: 4, maxLevel: 10 },
      { name: 'Archer', level: 2, maxLevel: 10 },
    ],
    2,
    { home: { Balloon: [2, 3], Archer: [1, 3] } },
  )

  assert.deepEqual(result, {
    percentage: 83,
    remainingLevels: 1,
    itemCount: 2,
    maxedCount: 1,
  })
})

test('returns no percentage when no eligible troop levels are available', () => {
  assert.deepEqual(summarizeTroopProgress([], 1, {}), {
    percentage: null,
    remainingLevels: 0,
    itemCount: 0,
    maxedCount: 0,
  })
})
