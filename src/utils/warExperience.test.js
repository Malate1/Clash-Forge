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

test('matches the 35-base TH8-19 war XP maximum breakdown', () => {
  const townHallCounts = {
    19: 2,
    18: 2,
    17: 3,
    16: 5,
    15: 2,
    14: 4,
    13: 6,
    12: 2,
    11: 4,
    10: 2,
    9: 2,
    8: 1,
  }
  const defenders = Object.entries(townHallCounts).flatMap(
    ([townhallLevel, count], groupIndex) =>
      Array.from({ length: count }, (_, index) => ({
        tag: `#DEF${groupIndex}-${index}`,
        townhallLevel: Number(townhallLevel),
      })),
  )
  const attackingSide = {
    members: [
      {
        attacks: defenders.map((defender) => ({
          defenderTag: defender.tag,
          stars: 1,
        })),
      },
    ],
  }
  const defendingSide = { members: defenders }

  const win = calculateWarExperience({
    attackingSide,
    defendingSide,
    stars: 63,
    isWarEnded: true,
    won: true,
  })
  const lossOrDraw = calculateWarExperience({
    attackingSide,
    defendingSide,
    stars: 63,
    isWarEnded: true,
    won: false,
  })

  assert.equal(defenders.length, 35)
  assert.equal(win.baseXpUpperBound, 399)
  assert.deepEqual(
    win.baseXpByTownHall.map(({ townHallLevel, bases, xpUpperBound }) => [
      townHallLevel,
      bases,
      xpUpperBound,
    ]),
    [
      [19, 2, 30],
      [18, 2, 30],
      [17, 3, 45],
      [16, 5, 70],
      [15, 2, 26],
      [14, 4, 48],
      [13, 6, 66],
      [12, 2, 20],
      [11, 4, 36],
      [10, 2, 14],
      [9, 2, 10],
      [8, 1, 4],
    ],
  )
  assert.equal(win.starBonusXp, 35)
  assert.equal(win.winBonusXp, 50)
  assert.equal(win.estimatedTotalXp, 484)
  assert.equal(lossOrDraw.estimatedTotalXp, 434)
})

test('reports unknown base caps without inventing XP', () => {
  const estimate = calculateWarExperience({
    attackingSide: { members: [{ attacks: [{ defenderTag: '#NEW', stars: 1 }] }] },
    defendingSide: { members: [{ tag: '#NEW', townhallLevel: 20 }] },
    stars: 1,
  })

  assert.equal(estimate.firstStarredBases, 1)
  assert.equal(estimate.baseXpUpperBound, 0)
  assert.equal(estimate.basesWithoutKnownCap, 1)
  assert.deepEqual(estimate.baseXpByTownHall, [
    { townHallLevel: null, bases: 1, xpPerBase: null, xpUpperBound: 0 },
  ])
})
