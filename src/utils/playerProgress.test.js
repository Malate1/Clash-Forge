import assert from 'node:assert/strict'
import test from 'node:test'
import { getPlayerProgress } from './playerProgress.js'

test('summarizes current levels by progression category and ignores super troops', () => {
  const progress = getPlayerProgress({
    townHallLevel: 0,
    builderHallLevel: 0,
    heroes: [{ name: 'Barbarian King', level: 5, maxLevel: 10 }],
    troops: [
      { name: 'Giant', level: 2, maxLevel: 5 },
      { name: 'L.A.S.S.I', level: 1, maxLevel: 10 },
      { name: 'Wall Wrecker', level: 1, maxLevel: 3 },
      { name: 'Super Barbarian', level: 10, maxLevel: 10 },
    ],
    spells: [{ name: 'Rage Spell', level: 1, maxLevel: 5 }],
    heroEquipment: [{ name: 'Rage Vial', level: 3, maxLevel: 18 }],
  })

  assert.equal(progress.itemCount, 6)
  assert.equal(progress.overallPercentage, 25)
  assert.equal(progress.remainingLevels, 38)
  assert.deepEqual(progress.categories.map(({ name }) => name), [
    'Heroes',
    'Troops',
    'Spells',
    'Siege Machines',
    'Pets',
    'Equipment',
  ])
  assert.equal(progress.categories.find(({ name }) => name === 'Pets').itemCount, 1)
  assert.equal(progress.heroes[0].name, 'Barbarian King')
})

test('returns no invented completion percentage for profiles without tracked levels', () => {
  const progress = getPlayerProgress({})

  assert.equal(progress.overallPercentage, null)
  assert.equal(progress.remainingLevels, 0)
  assert.deepEqual(progress.categories, [])
})
