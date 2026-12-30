const MAX_BASE_XP_BY_TOWN_HALL = {
  1: 1,
  2: 1,
  3: 1,
  4: 2,
  5: 2,
  6: 2,
  7: 3,
  8: 4,
  9: 5,
  10: 7,
  11: 9,
  12: 10,
  13: 11,
  14: 12,
  15: 13,
  16: 14,
  17: 15,
  18: 15,
  19: 15,
}

function normalizeTag(tag) {
  return String(tag || '').replace(/^#/, '').toUpperCase()
}

export function calculateWarExperience({
  attackingSide,
  defendingSide,
  stars = 0,
  isWarEnded = false,
  won = false,
}) {
  const defenders = defendingSide?.members || []
  const maximumStars = defenders.length * 3
  const firstStarredTags = new Set()

  for (const member of attackingSide?.members || []) {
    for (const attack of member.attacks || []) {
      if (Number(attack.stars) < 1) continue
      const defenderTag = normalizeTag(attack.defenderTag)
      if (defenderTag) firstStarredTags.add(defenderTag)
    }
  }

  const defenderByTag = new Map(
    defenders.map((member) => [normalizeTag(member.tag), member]),
  )
  let baseXpUpperBound = 0
  let basesWithoutKnownCap = 0
  const baseXpByTownHall = new Map()

  for (const tag of firstStarredTags) {
    const defender = defenderByTag.get(tag)
    const townHallLevel = Number(defender?.townhallLevel)
    const baseXpCap = MAX_BASE_XP_BY_TOWN_HALL[townHallLevel]
    const groupKey = baseXpCap === undefined ? 'unknown' : townHallLevel
    const group = baseXpByTownHall.get(groupKey) || {
      townHallLevel: baseXpCap === undefined ? null : townHallLevel,
      bases: 0,
      xpPerBase: baseXpCap === undefined ? null : baseXpCap,
      xpUpperBound: 0,
    }
    group.bases += 1
    if (baseXpCap === undefined) {
      basesWithoutKnownCap += 1
    } else {
      group.xpUpperBound += baseXpCap
      baseXpUpperBound += baseXpCap
    }
    baseXpByTownHall.set(groupKey, group)
  }

  const starBonusXp =
    (maximumStars > 0 && stars >= maximumStars * 0.6 ? 35 : 0) ||
    (maximumStars > 0 && stars >= maximumStars * 0.4 ? 10 : 0)
  const winBonusXp = isWarEnded && won ? 50 : 0
  const reportedXp = attackingSide?.expEarned == null
    ? null
    : Number(attackingSide.expEarned)

  return {
    stars: Number(stars) || 0,
    maximumStars,
    firstStarredBases: firstStarredTags.size,
    totalBases: defenders.length,
    starBonusXp,
    baseXpUpperBound,
    baseXpByTownHall: [...baseXpByTownHall.values()].sort(
      (a, b) => (b.townHallLevel ?? 0) - (a.townHallLevel ?? 0),
    ),
    basesWithoutKnownCap,
    winBonusXp,
    estimatedTotalXp: baseXpUpperBound + starBonusXp + winBonusXp,
    reportedXp: Number.isFinite(reportedXp) ? reportedXp : null,
  }
}
