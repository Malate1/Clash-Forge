const AIR_TROOP_NAMES = new Set([
  'Balloon',
  'Healer',
  'Dragon',
  'Minion',
  'Lava Hound',
  'Baby Dragon',
  'Electro Dragon',
  'Skeleton Barrel',
  'Rocket Balloon',
  'Inferno Dragon',
  'Dragon Rider',
  'Ice Hound',
  'Super Dragon',
  'Super Minion',
  'Lavaloon',
  'Azure Dragon',
  'Broom Witch',
  'Ice Minion',
  'Snake Barrel',
  'Sky Wagon',
])

export function isAirTroop(name) {
  return AIR_TROOP_NAMES.has(name)
}

export function summarizeTroopProgress(troops, townHallLevel, armyMaxLevels) {
  const villageMaxLevels = armyMaxLevels?.home || {}
  const hallLevel = Number(townHallLevel)
  let maxLevels = 0
  let completedLevels = 0
  let itemCount = 0
  let maxedCount = 0

  for (const troop of troops || []) {
    const level = Number(troop?.level)
    if (!troop?.name || !Number.isFinite(level)) continue
    const townHallMax = villageMaxLevels[troop.name]?.[hallLevel - 1]
    const maxLevel = Number(townHallMax) || Number(troop.maxLevel) || 0
    if (maxLevel <= 0) continue

    maxLevels += maxLevel
    completedLevels += Math.min(Math.max(0, level), maxLevel)
    itemCount += 1
    if (level >= maxLevel) maxedCount += 1
  }

  return {
    percentage: maxLevels ? Math.round((completedLevels / maxLevels) * 100) : null,
    remainingLevels: maxLevels - completedLevels,
    itemCount,
    maxedCount,
  }
}
