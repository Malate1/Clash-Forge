import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getCatalogImageUrl,
  normalizeClashCatalog,
  toClashAssetSlug
} from './clashCatalog.js'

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

test('builds ClashKing URLs for punctuation-heavy names and item icons', () => {
  assert.equal(toClashAssetSlug('X-Bow'), 'x-bow')
  assert.equal(toClashAssetSlug("Builder's Hut"), "builder's_hut")
  assert.equal(toClashAssetSlug("B.O.B's Hut"), "bob's_hut")

  assert.equal(
    getCatalogImageUrl({ name: 'X-Bow', type: 'buildings', village: 'home' }, 14),
    'https://assets.clashk.ing/buildings/home-village/x-bow/level_14.webp'
  )
  assert.equal(
    getCatalogImageUrl({ name: 'Rage Spell', type: 'spells' }),
    'https://assets.clashk.ing/spells/rage_spell.webp'
  )
  assert.equal(
    getCatalogImageUrl({ name: 'Giant Gauntlet', type: 'equipment' }),
    'https://assets.clashk.ing/equipment/giant_gauntlet.webp'
  )
})

test('rejects invalid or empty catalogs', () => {
  assert.throws(() => normalizeClashCatalog(null), /invalid game-data catalog/)
  assert.throws(() => normalizeClashCatalog({}), /no usable game-data entries/)
})
