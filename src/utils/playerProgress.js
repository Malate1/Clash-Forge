import { isHeroPet, isSiegeMachine, isSuperTroop } from './troops.js'

const CATEGORY_ORDER = ['Heroes', 'Troops', 'Spells', 'Siege Machines', 'Pets', 'Equipment']

function currentTownHallMax(item, player, armyMaxLevels) {
  const village = item.village || 'home'
  const hallLevel = Number(village === 'builderBase' ? player.builderHallLevel : player.townHallLevel)
  const villageKey = village === 'builderBase' ? 'builder' : 'home'
  const hallMax = armyMaxLevels[villageKey]?.[item.name]?.[hallLevel - 1]
  return Number(hallMax) || Number(item.maxLevel) || 0
}

export function getPlayerProgress(player, armyMaxLevels = {}) {
  const items = []

  function add(collection, category, kind) {
    for (const item of collection || []) {
      if (!item?.name || !Number.isFinite(Number(item.level))) continue
      const maxLevel = currentTownHallMax(item, player, armyMaxLevels)
      if (maxLevel <= 0) continue

      const village = item.village || 'home'
      const level = Math.max(0, Number(item.level))
      items.push({
        id: `${village}:${category}:${item.name.toLowerCase()}`,
        name: item.name,
        category,
        kind,
        village,
        level,
        maxLevel,
        completedLevels: Math.min(level, maxLevel),
        remainingLevels: Math.max(0, maxLevel - level),
      })
    }
  }

  add(player.heroes, 'Heroes', 'hero')
  for (const troop of player.troops || []) {
    if (isSuperTroop(troop)) continue
    if (isHeroPet(troop.name)) add([troop], 'Pets', 'pet')
    else if (isSiegeMachine(troop.name)) add([troop], 'Siege Machines', 'troop')
    else add([troop], 'Troops', 'troop')
  }
  add(player.spells, 'Spells', 'spell')
  add(player.heroEquipment, 'Equipment', 'equipment')

  const totalMaxLevels = items.reduce((sum, item) => sum + item.maxLevel, 0)
  const completedLevels = items.reduce((sum, item) => sum + item.completedLevels, 0)
  const categories = CATEGORY_ORDER.flatMap((name) => {
    const categoryItems = items.filter((item) => item.category === name)
    if (!categoryItems.length) return []

    const maxLevels = categoryItems.reduce((sum, item) => sum + item.maxLevel, 0)
    const completed = categoryItems.reduce((sum, item) => sum + item.completedLevels, 0)
    return [{
      name,
      itemCount: categoryItems.length,
      items: categoryItems,
      percentage: Math.round((completed / maxLevels) * 100),
      remainingLevels: categoryItems.reduce((sum, item) => sum + item.remainingLevels, 0),
    }]
  })

  return {
    items,
    heroes: items.filter((item) => item.category === 'Heroes'),
    categories,
    overallPercentage: totalMaxLevels ? Math.round((completedLevels / totalMaxLevels) * 100) : null,
    remainingLevels: items.reduce((sum, item) => sum + item.remainingLevels, 0),
    maxedCount: items.filter((item) => item.remainingLevels === 0).length,
    itemCount: items.length,
  }
}
