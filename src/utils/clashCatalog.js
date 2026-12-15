export const CLASH_DATA_URL = 'https://assets.clashk.ing/static_data.json'
export const CLASH_ASSET_BASE = 'https://assets.clashk.ing'

export const CATALOG_TYPES = [
  { key: 'buildings', label: 'Buildings' },
  { key: 'traps', label: 'Traps' },
  { key: 'troops', label: 'Troops' },
  { key: 'spells', label: 'Spells' },
  { key: 'heroes', label: 'Heroes' },
  { key: 'pets', label: 'Pets' },
  { key: 'equipment', label: 'Equipment' },
  { key: 'resources', label: 'Resources' },
  { key: 'magic_items', label: 'Magic Items' },
  { key: 'magic_snacks', label: 'Magic Snacks' }
]

const LEVEL_FIELDS = [
  'level',
  'build_cost',
  'build_time',
  'required_townhall',
  'hitpoints',
  'dps',
  'damage',
  'duration',
  'radius',
  'upgrade_time',
  'upgrade_cost',
  'required_lab_level',
  'required_hero_tavern_level',
  'required_pet_house_level',
  'required_blacksmith_level',
  'strength_weight'
]

const ITEM_FIELDS = [
  'name',
  'subcategory',
  'upgrade_resource',
  'production_building',
  'production_building_level',
  'is_flying',
  'is_air_targeting',
  'is_ground_targeting',
  'movement_speed',
  'attack_speed',
  'attack_range',
  'housing_space',
  'rarity',
  'hero',
  'max_inventory',
  'gem_value',
  'duration',
  'boost_multiplier',
  'battle_uses',
  'activation_expiry'
]

const SUPPLEMENTAL_ITEMS = [
  {
    type: 'magic_snacks',
    item: { name: 'Loot Cart Lolly' },
    assetUnavailable: true
  }
]

function isDisplayableValue(value) {
  return value !== undefined && value !== null && value !== ''
}

function inferVillage(type, item) {
  if (item.village === 'home') return 'home'
  if (item.village === 'builderBase') return 'builder'
  if (type === 'magic_snacks' && item.name === 'Builder Bite') return 'home'
  if (type === 'magic_items' && item.name === 'Builder Potion') return 'home'
  if (type === 'resources') {
    if (/^builder /i.test(item.name)) return 'builder'
    if (/capital|raid medal/i.test(item.name)) return 'capital'
    return 'home'
  }
  if (['magic_items', 'magic_snacks'].includes(type)) {
    if (/builder|clock tower/i.test(item.name)) return 'builder'
    return 'shared'
  }
  return 'home'
}

function pickLevelFields(level) {
  const result = {}

  for (const field of LEVEL_FIELDS) {
    const value = level[field]
    if (isDisplayableValue(value)) result[field] = value
  }

  return result
}

function cleanItem(type, item) {
  const sourceFields = { ...item, subcategory: item.type }
  const fields = Object.fromEntries(
    ITEM_FIELDS
      .filter((field) => isDisplayableValue(sourceFields[field]))
      .map((field) => [field, sourceFields[field]])
  )
  const village = inferVillage(type, item)
  const levels = Array.isArray(item.levels)
    ? item.levels.map(pickLevelFields)
    : []

  return {
    id: `${type}:${village}:${String(item.name).toLowerCase()}`,
    name: item.name,
    type,
    village,
    ...fields,
    levels
  }
}

function progressionScore(item) {
  return item.levels.reduce((score, level) =>
    score + Number(Number(level.upgrade_cost) > 0) + Number(Number(level.upgrade_time) > 0), 0)
}

export function normalizeClashCatalog(rawData) {
  if (!rawData || typeof rawData !== 'object') {
    throw new Error('ClashKing returned an invalid game-data catalog.')
  }

  const items = CATALOG_TYPES.flatMap(({ key }) => {
    const sourceItems = rawData[key]
    if (sourceItems !== undefined && !Array.isArray(sourceItems)) {
      throw new Error(`ClashKing catalog data for ${key} is not a list.`)
    }

    return (sourceItems || [])
      .filter((item) => typeof item.name === 'string' && item.name.trim())
      .map((item) => cleanItem(key, item))
  })

  if (items.length === 0) {
    throw new Error('ClashKing returned no usable game-data entries.')
  }

  for (const { type, item, assetUnavailable } of SUPPLEMENTAL_ITEMS) {
    if (!items.some((entry) =>
      entry.type === type && entry.name.toLowerCase() === item.name.toLowerCase()
    )) {
      const supplementalItem = cleanItem(type, item)
      if (assetUnavailable) supplementalItem.assetUnavailable = true
      items.push(supplementalItem)
    }
  }

  const uniqueItems = []
  const seen = new Map()
  for (const item of items) {
    const key = item.type === 'resources'
      ? `${item.type}:${item.name.toLowerCase()}`
      : item.id
    const previousIndex = seen.get(key)
    if (previousIndex !== undefined) {
      if (progressionScore(item) > progressionScore(uniqueItems[previousIndex])) {
        uniqueItems[previousIndex] = item
      }
      continue
    }
    seen.set(key, uniqueItems.length)
    uniqueItems.push(item)
  }

  if (uniqueItems.length === 0) {
    throw new Error('ClashKing returned no usable game-data entries.')
  }

  return uniqueItems
}

export async function fetchClashCatalog(signal) {
  const response = await fetch(CLASH_DATA_URL, {
    cache: 'no-cache',
    signal
  })

  if (!response.ok) {
    throw new Error(`Could not load ClashKing game data (HTTP ${response.status}).`)
  }

  return normalizeClashCatalog(await response.json())
}

export function toClashAssetSlug(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[.]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_'’-]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
}

export function getCatalogImageUrl(item, level = 1) {
  if (item.assetUnavailable) return ''

  const slug = toClashAssetSlug(item.name)
  const villagePath = item.village === 'builder' ? 'builder-base' : 'home-village'
  let path

  if (item.type === 'buildings') {
    path = `buildings/${villagePath}/${slug}/level_${level}.webp`
  } else if (item.type === 'traps') {
    path = `traps/${villagePath}/${slug}/level_${level}.webp`
  } else if (item.type === 'troops') {
    path = `troops/${slug}/icon.webp`
  } else if (item.type === 'heroes') {
    path = `heroes/${slug}/icon.webp`
  } else if (item.type === 'pets') {
    path = `pets/${slug}/icon.webp`
  } else if (item.type === 'spells') {
    path = `spells/${slug}.webp`
  } else if (item.type === 'equipment') {
    path = `equipment/${slug}.webp`
  } else if (item.type === 'resources') {
    path = `resources/${slug}.webp`
  } else if (item.type === 'magic_items') {
    path = `magic_items/${slug}.webp`
  } else if (item.type === 'magic_snacks') {
    path = `magic_snacks/${slug}.webp`
  } else {
    return ''
  }

  return `${CLASH_ASSET_BASE}/${path}`
}

export function getMaxLevel(item) {
  return Math.max(0, ...item.levels.map((level) => Number(level.level) || 0))
}
