import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeClashCatalog } from './clashCatalog.js'

test('normalizes village values and deduplicates resources', () => {
  const items = normalizeClashCatalog({
    troops: [
      { name: 'Barbarian', type: 'Ground', village: 'builderBase', levels: [] }
    ],
    resources: [
      { name: 'Gold', village: 'home' },
      { name: 'Gold', village: 'builderBase' }
    ]
  })

  const barbarian = items.find((item) => item.name === 'Barbarian')
  assert.equal(barbarian.village, 'builder')
  assert.equal(barbarian.type, 'troops')
  assert.equal(barbarian.subcategory, 'Ground')
  assert.equal(items.filter((item) => item.name === 'Gold').length, 1)
})

test('preserves troop research cost and time on their published levels', () => {
  const [barbarian] = normalizeClashCatalog({
    troops: [{
      name: 'Barbarian',
      levels: [
        { level: 1, upgrade_cost: 100, upgrade_time: 60 },
        { level: 2, upgrade_cost: 200, upgrade_time: 120 }
      ]
    }]
  })

  assert.equal(barbarian.levels[0].upgrade_cost, 100)
  assert.equal(barbarian.levels[0].upgrade_time, 60)
  assert.equal(barbarian.levels[1].upgrade_cost, 200)
  assert.equal(barbarian.levels[1].upgrade_time, 120)
})

test('rejects invalid or empty catalogs', () => {
  assert.throws(() => normalizeClashCatalog(null), /invalid game-data catalog/)
  assert.throws(() => normalizeClashCatalog({}), /no usable game-data entries/)
})
