import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateWarExperience } from './warExperience.js'

test('estimates first-time base XP and star bonuses against total possible stars', () => {
  const estimate = calculateWarExperience({
    attackingSide: {
      members: [
        { attacks: [{ defenderTag: '#DEF1', stars: 2 }, { defenderTag: '#DEF1', stars: 3 }] },
        { attacks: [{ defenderTag: '#DEF2', stars: 1 }] },
      ],
    },
    defendingSide: {
      members: [
        { tag: '#DEF1', townhallLevel: 10 },
        { tag: '#DEF2', townhallLevel: 12 },
      ],
    },
    stars: 3,
  })

  assert.equal(estimate.firstStarredBases, 2)
  assert.equal(estimate.totalBases, 2)
  assert.equal(estimate.maximumStars, 6)
  assert.equal(estimate.starBonusXp, 10)
  assert.equal(estimate.baseXpUpperBound, 17)
  assert.equal(estimate.estimatedTotalXp, 27)
})

test('adds the 60 percent star milestone and finished-war win bonus', () => {
  const estimate = calculateWarExperience({
    attackingSide: { members: [], expEarned: 96 },
    defendingSide: { members: Array.from({ length: 5 }, (_, index) => ({ tag: `#${index}` })) },
    stars: 9,
    isWarEnded: true,
    won: true,
  })

  assert.equal(estimate.starBonusXp, 35)
  assert.equal(estimate.winBonusXp, 50)
  assert.equal(estimate.estimatedTotalXp, 85)
  assert.equal(estimate.reportedXp, 96)
})

test('reports unknown base caps without inventing XP', () => {
  const estimate = calculateWarExperience({
    attackingSide: { members: [{ attacks: [{ defenderTag: '#NEW', stars: 1 }] }] },
    defendingSide: { members: [{ tag: '#NEW', townhallLevel: 18 }] },
    stars: 1,
  })

  assert.equal(estimate.firstStarredBases, 1)
  assert.equal(estimate.baseXpUpperBound, 0)
  assert.equal(estimate.basesWithoutKnownCap, 1)
})
