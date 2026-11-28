import { isHeroPet, isSquad, isSuperTroop } from './troops.js'

function collectItems(player) {
  const items = []
  function add(collection, category, fallbackVillage) {
    for (const item of collection || []) {
      if (!item?.name || item.level === null || item.level === undefined || !Number.isFinite(Number(item.level))) continue
      const village = item.village || fallbackVillage
      const name = String(item.name).trim()
      items.push({
        id: `${village}:${category}:${name.toLowerCase()}`,
        name,
        category,
        village,
        level: Number(item.level),
        maxLevel: item.maxLevel != null && Number.isFinite(Number(item.maxLevel)) ? Number(item.maxLevel) : null,
      })
    }
  }

  add(player.heroes, 'Hero', 'home')
  for (const troop of player.troops || []) {
    if (isSuperTroop(troop)) continue
    const category = isHeroPet(troop.name) ? 'Pet' : isSquad(troop.name) ? 'Squad' : 'Troop'
    add([troop], category, 'home')
  }
  add(player.spells, 'Spell', 'home')
  add(player.heroEquipment, 'Equipment', 'home')
  return items
}

export function comparePlayerItems(leftPlayer, rightPlayer) {
  const leftItems = new Map(collectItems(leftPlayer).map((item) => [item.id, item]))
  const rightItems = new Map(collectItems(rightPlayer).map((item) => [item.id, item]))
  const ids = new Set([...leftItems.keys(), ...rightItems.keys()])
  return [...ids].map((id) => {
    const left = leftItems.get(id) || null
    const right = rightItems.get(id) || null
    const leftLevel = left?.level ?? null
    const rightLevel = right?.level ?? null
    return {
      id,
      name: left?.name || right?.name || 'Unknown',
      category: left?.category || right?.category || 'Other',
      village: left?.village || right?.village || 'home',
      left,
      right,
      difference: leftLevel !== null && rightLevel !== null ? leftLevel - rightLevel : null,
    }
  }).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
}
