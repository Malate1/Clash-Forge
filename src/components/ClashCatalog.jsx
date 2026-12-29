import { useEffect, useMemo, useState } from 'react'
import ItemIcon from './ItemIcon.jsx'
import {
  CATALOG_TYPES,
  fetchClashCatalog,
  getCatalogImageUrl,
  getMaxLevel
} from '../utils/clashCatalog.js'

const VILLAGES = [
  { key: 'home', label: 'Home Village' },
  { key: 'builder', label: 'Builder Base' },
  { key: 'all', label: 'All villages' }
]

const CATALOG_TYPES_WITH_ALL = [
  { key: 'all', label: 'All items' },
  ...CATALOG_TYPES
]

function formatNumber(value) {
  if (value === undefined || value === null || value === '') return '—'
  if (typeof value !== 'number') return String(value)
  return new Intl.NumberFormat('en-US').format(value)
}

function formatDuration(seconds) {
  const totalSeconds = Number(seconds)
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '—'

  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  return [
    days ? `${days}d` : '',
    hours ? `${hours}h` : '',
    minutes ? `${minutes}m` : ''
  ].filter(Boolean).join(' ') || '<1m'
}

function formatUpgradeCost(value) {
  if (value === undefined || value === null || value === '') return '—'
  if (typeof value === 'number') return formatNumber(value)

  if (typeof value === 'object') {
    const labels = {
      shiny_ore: 'Shiny',
      glowy_ore: 'Glowy',
      starry_ore: 'Starry'
    }
    return Object.entries(value)
      .filter(([, amount]) => Number(amount) > 0)
      .map(([resource, amount]) => `${formatNumber(Number(amount))} ${labels[resource] || resource}`)
      .join(' + ') || '—'
  }

  return String(value)
}

function formatTownHall(value) {
  if (value === undefined || value === null || value === '') return '—'
  return Number(value) === 0 ? 'Starting village' : `TH ${value}`
}

function CatalogImage({ item, level, className }) {
  const [unavailable, setUnavailable] = useState(false)
  const url = getCatalogImageUrl(item, level)

  useEffect(() => setUnavailable(false), [url])

  if (unavailable || !url) {
    const kind = {
      troops: 'troop',
      heroes: 'hero',
      pets: 'pet',
      spells: 'spell',
      equipment: 'equipment'
    }[item.type]

    if (kind) return <ItemIcon kind={kind} name={item.name} className={className} />
    return (
      <span
        aria-hidden="true"
        className={`${className} inline-flex items-center justify-center rounded-lg bg-slate-800 font-clash text-xl text-[#ffc800]`}
      >
        {item.name.slice(0, 1)}
      </span>
    )
  }

  return (
    <img
      src={url}
      alt={item.name}
      className={`${className} object-contain`}
      loading="lazy"
      onError={() => setUnavailable(true)}
    />
  )
}

function ItemAttributes({ item }) {
  const attributes = [
    item.subcategory && ['Category', item.subcategory],
    item.duration > 0 && ['Effect duration', formatDuration(item.duration)],
    item.boost_multiplier > 0 && ['Boost multiplier', `${item.boost_multiplier}×`],
    item.battle_uses > 0 && ['Battle uses', item.battle_uses],
    item.activation_expiry > 0 && ['Activation window', formatDuration(item.activation_expiry)],
    item.upgrade_resource && ['Upgrade resource', item.upgrade_resource],
    item.housing_space !== undefined && ['Housing space', item.housing_space],
    item.production_building && [
      item.production_building,
      item.production_building_level ? `Level ${item.production_building_level}` : 'Required'
    ],
    item.hero && ['Hero', item.hero],
    item.rarity && ['Rarity', item.rarity],
    item.max_inventory !== undefined && ['Inventory limit', item.max_inventory],
    item.gem_value !== undefined && ['Gem value', item.gem_value]
  ].filter(Boolean)

  if (!attributes.length) return null

  return (
    <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {attributes.map(([label, value]) => (
        <div key={label} className="rounded-lg border border-slate-700/50 bg-[#0f141e] px-3 py-2">
          <dt className="text-[9px] font-bold uppercase tracking-wide text-slate-500">{label}</dt>
          <dd className="mt-0.5 text-xs font-semibold text-slate-200">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const RESOURCE_GUIDES = {
  Gems: 'Premium currency used for purchases and to speed up game actions. Earn it through gameplay rewards, achievements, and obstacle clearing.',
  Gold: 'Home Village building resource collected by Gold Mines and stored in Gold Storages. Used for many building and wall upgrades.',
  Elixir: 'Home Village resource collected by Elixir Collectors and stored in Elixir Storages. Used for army training, research, and selected upgrades.',
  'Dark Elixir': 'Home Village resource gathered from Dark Elixir Drills and stored in Dark Elixir Storages. Used for Dark Elixir troops, heroes, and related upgrades.',
  'Builder Gold': 'Builder Base resource produced by Gold Mines and held in Builder Gold Storages. Spent on Builder Base construction and upgrades.',
  'Builder Elixir': 'Builder Base resource produced by Elixir Collectors and held in Builder Elixir Storages. Spent on Builder Base army research and upgrades.',
  'League Medals': 'Clan War League reward currency. Spend it in the League Shop on items and resources.',
  'Capital Gold': 'Clan Capital currency used to contribute to district and Capital Hall upgrades. Earned through Capital gameplay and other in-game sources.',
  'Raid Medals': 'Clan Capital Raid Weekend reward currency. Spend it at the Trader or for Clan Castle reinforcements.',
  'Shiny Ore': 'Common ore used to upgrade Hero Equipment at the Blacksmith.',
  'Glowy Ore': 'Rare ore used to upgrade Hero Equipment at the Blacksmith.',
  'Starry Ore': 'Epic ore used for selected Hero Equipment upgrades at the Blacksmith.',
  'Medal Event Soft Currency': 'Limited-time event currency used for rewards in its associated event. Availability and shop offers depend on the active event.',
  'Medal Event Hard Currency': 'Limited-time event currency used for rewards in its associated event. Availability and shop offers depend on the active event.',
  'Clan Event Currency': 'Currency associated with clan events. Check the current event for its earning rules and available rewards.',
  'Ranked Medals': 'Currency earned through Ranked play and used for Ranked rewards. The current season determines the available rewards.',
  'Sparky Stones': 'Special progression currency. Check its current in-game source and shop uses, as these can change with game updates.'
}

const MAGIC_ITEM_GUIDES = {
  'Book of Fighting': 'Finishes one troop upgrade immediately, in either village.',
  'Book of Building': 'Finishes one building upgrade immediately, in either village.',
  'Book of Spells': 'Finishes one Home Village spell upgrade immediately.',
  'Book of Heroes': 'Finishes one Hero or Pet upgrade immediately, in either village.',
  'Book of Everything': 'Finishes one eligible upgrade immediately, in either village.',
  'Power Potion': 'Raises Troops, Spells, and Siege Machines to the maximum levels allowed by your Town Hall for one hour.',
  'Resource Potion': 'Doubles Home Village resource collector production for one day.',
  'Training Potion': 'Temporarily speeds up Home Village army production and Hero regeneration.',
  'Rune of Gold': 'Fills Home Village Gold Storages.',
  'Rune of Elixir': 'Fills Home Village Elixir Storages.',
  'Rune of Dark Elixir': 'Fills Home Village Dark Elixir Storages.',
  'Rune of Builder Gold': 'Fills Builder Base Gold Storages.',
  'Rune of Builder Elixir': 'Fills Builder Base Elixir Storages.',
  'Wall Ring': 'Pays part or all of a wall upgrade cost; higher-level walls may need multiple rings.',
  'Builder Potion': 'Makes Home Village Builders work ten times faster for one hour. It does not boost the Builder’s Apprentice.',
  'Hammer of Fighting': 'Upgrades one Troop by one level immediately and covers its resource cost.',
  'Hammer of Building': 'Upgrades one Building by one level immediately and covers its resource cost; a Builder must be free.',
  'Hammer of Spells': 'Upgrades one Home Village Spell by one level immediately and covers its resource cost.',
  'Hammer of Heroes': 'Upgrades one Hero or Pet by one level immediately and covers its resource cost.',
  'Clock Tower Potion': 'Activates the Builder Base Clock Tower boost for 30 minutes.',
  'Shovel of Obstacles': 'Makes one obstacle permanently movable so it can be repositioned.',
  'Hero Potion': 'Raises Heroes and Pets to the maximum levels allowed by your Town Hall for one hour.',
  'Research Potion': 'Makes Home Village Laboratory research 24 times faster for one hour. It does not boost the Lab Assistant.',
  'Super Potion': 'Turns one eligible Troop into its Super Troop form for three days.',
  'Pet Potion': 'Makes Pet House upgrades 24 times faster for one hour.',
  'Builder Star Jar': 'Immediately makes the Builder Base Star Bonus available.'
}

const MAGIC_SNACK_GUIDES = {
  'Builder Bite': 'Doubles Builder speed in the Home Village for one hour. The Builder’s Apprentice is not affected.',
  'Study Soup': 'Makes Laboratory research and Pet House upgrades four times faster in the Home Village for one hour.',
  'Mighty Morsel': 'Raises Heroes, Pets, and Equipment to your Town Hall’s maximum level for three battles.',
  'Power Pancakes': 'Raises Troops, Spells, and Siege Machines to your Town Hall’s maximum level for three battles.',
  'Training Treat': 'Instantly trains the army; its effect lasts up to 20 minutes or 10 battles.',
  'Clan Castle Cake': 'Allows free Clan Castle reinforcements for 12 hours. Join a clan and request troops while it is active.',
  '4x Battle Bake': 'Quadruples Gold, Elixir, and Dark Elixir loot from your next Home Village battle.',
  '3x Battle Bake': 'Triples Gold, Elixir, and Dark Elixir loot from your next Home Village battle.',
  '2x Battle Bake': 'Doubles Gold, Elixir, and Dark Elixir loot from your next Home Village battle.',
  'Clan Castle Slice': 'Automatically fills the Clan Castle with reinforcements for its next eligible battle.',
  'Star Bonus Snack': 'Refreshes the Home Village Star Bonus, immediately or when the current bonus ends.',
  'Loot Cart Lolly': 'ClashKing’s published game data does not yet include this snack’s effect details. Check its in-game description for the exact effect, duration, and limits.'
}

const GUIDE_SOURCES = {
  resources: {
    label: 'Resource Buildings wiki',
    url: 'https://clashofclans.fandom.com/wiki/Resource_Buildings'
  },
  magic_items: {
    label: 'Magic Items wiki',
    url: 'https://clashofclans.fandom.com/wiki/Magic_Items'
  },
  magic_snacks: {
    label: 'Magic Snacks wiki',
    url: 'https://clashofclans.fandom.com/wiki/Magic_Snacks'
  }
}

function itemGuide(item) {
  if (item.type === 'resources') {
    return RESOURCE_GUIDES[item.name] ||
      'A special event or progression currency. Check the current in-game event for how to earn and spend it.'
  }
  if (item.type === 'magic_items') {
    return MAGIC_ITEM_GUIDES[item.name] ||
      `A ${item.subcategory || 'magic item'} used to speed up or support progression. Check its in-game description for eligibility and limits.`
  }
  if (item.type === 'magic_snacks') {
    return MAGIC_SNACK_GUIDES[item.name] ||
      'A consumable that grants a temporary gameplay effect. Check its in-game description for duration and eligible battles.'
  }
  return ''
}

function columnsFor(item) {
  const columns = [
    { key: 'level', label: 'Level', render: (level) => level.level },
    {
      key: 'icon',
      label: 'Icon',
      render: (level) => <CatalogImage item={item} level={level.level} className="h-8 w-8" />
    }
  ]

  if (item.type === 'buildings' || item.type === 'traps') {
    columns.push(
      { key: 'required_townhall', label: 'TH required', render: (level) => formatTownHall(level.required_townhall) },
      {
        key: 'build_cost',
        label: `Build cost${item.upgrade_resource ? ` · ${item.upgrade_resource}` : ''}`,
        render: (level) => formatNumber(level.build_cost)
      },
      { key: 'build_time', label: 'Build time', render: (level) => formatDuration(level.build_time) },
      { key: 'hitpoints', label: 'Hitpoints', render: (level) => formatNumber(level.hitpoints) }
    )
    if (item.type === 'traps') {
      columns.push({ key: 'damage', label: 'Damage', render: (level) => formatNumber(level.damage) })
    } else {
      columns.push({ key: 'dps', label: 'DPS', render: (level) => formatNumber(level.dps) })
    }
  } else if (item.type === 'troops') {
    columns.push(
      { key: 'required_townhall', label: 'TH required', render: (level) => formatTownHall(level.required_townhall) },
      {
        key: 'upgrade_cost',
        label: `Research cost${item.upgrade_resource ? ` · ${item.upgrade_resource}` : ''}`,
        render: (level) => formatUpgradeCost(level.upgrade_cost)
      },
      { key: 'upgrade_time', label: 'Research time', render: (level) => formatDuration(level.upgrade_time) },
      { key: 'required_lab_level', label: 'Lab level', render: (level) => level.required_lab_level },
      { key: 'hitpoints', label: 'Hitpoints', render: (level) => formatNumber(level.hitpoints) },
      { key: 'dps', label: 'DPS', render: (level) => formatNumber(level.dps) }
    )
  } else if (item.type === 'spells') {
    columns.push(
      { key: 'required_townhall', label: 'TH required', render: (level) => formatTownHall(level.required_townhall) },
      {
        key: 'upgrade_cost',
        label: `Research cost${item.upgrade_resource ? ` · ${item.upgrade_resource}` : ''}`,
        render: (level) => formatUpgradeCost(level.upgrade_cost)
      },
      { key: 'upgrade_time', label: 'Research time', render: (level) => formatDuration(level.upgrade_time) },
      { key: 'required_lab_level', label: 'Lab level', render: (level) => level.required_lab_level },
      { key: 'damage', label: 'Damage / effect', render: (level) => formatNumber(level.damage) },
      { key: 'duration', label: 'Duration', render: (level) => level.duration ? `${level.duration}s` : '—' }
    )
  } else if (item.type === 'heroes') {
    columns.push(
      { key: 'required_townhall', label: 'TH required', render: (level) => formatTownHall(level.required_townhall) },
      {
        key: 'upgrade_cost',
        label: `Upgrade cost · ${item.upgrade_resource || 'resource'}`,
        render: (level) => formatUpgradeCost(level.upgrade_cost)
      },
      { key: 'upgrade_time', label: 'Upgrade time', render: (level) => formatDuration(level.upgrade_time) },
      { key: 'required_hero_tavern_level', label: 'Hero Hall', render: (level) => level.required_hero_tavern_level },
      { key: 'hitpoints', label: 'Hitpoints', render: (level) => formatNumber(level.hitpoints) },
      { key: 'dps', label: 'DPS', render: (level) => formatNumber(level.dps) }
    )
  } else if (item.type === 'pets') {
    columns.push(
      { key: 'required_townhall', label: 'TH required', render: (level) => formatTownHall(level.required_townhall) },
      {
        key: 'upgrade_cost',
        label: `Upgrade cost · ${item.upgrade_resource || 'resource'}`,
        render: (level) => formatUpgradeCost(level.upgrade_cost)
      },
      { key: 'upgrade_time', label: 'Upgrade time', render: (level) => formatDuration(level.upgrade_time) },
      { key: 'required_pet_house_level', label: 'Pet House', render: (level) => level.required_pet_house_level },
      { key: 'hitpoints', label: 'Hitpoints', render: (level) => formatNumber(level.hitpoints) },
      { key: 'dps', label: 'DPS', render: (level) => formatNumber(level.dps) }
    )
  } else if (item.type === 'equipment') {
    columns.push(
      { key: 'required_townhall', label: 'TH required', render: (level) => level.required_townhall },
      { key: 'required_blacksmith_level', label: 'Blacksmith', render: (level) => level.required_blacksmith_level },
      { key: 'upgrade_cost', label: 'Ore cost', render: (level) => formatUpgradeCost(level.upgrade_cost) },
      { key: 'hitpoints', label: 'Hitpoints', render: (level) => formatNumber(level.hitpoints) },
      { key: 'dps', label: 'DPS', render: (level) => formatNumber(level.dps) },
      { key: 'heal_on_activation', label: 'Heal on activation', render: (level) => formatNumber(level.heal_on_activation) }
    )
  }

  return columns.filter((column) =>
    column.key === 'level' ||
    column.key === 'icon' ||
    item.levels.some((level) =>
      level[column.key] !== undefined &&
      (column.key !== 'dps' || Number(level.dps) > 0)
    )
  )
}

function LevelTable({ item, townHallLimit }) {
  if (!item.levels.length) return null

  const levels = item.levels.filter((level) => {
    const requiredTownHall = Number(level.required_townhall)
    return !townHallLimit || !requiredTownHall || requiredTownHall <= townHallLimit
  })
  const columns = columnsFor(item)

  if (!levels.length) {
    return (
      <p className="mt-4 rounded-lg border border-slate-700/50 bg-[#0f141e] p-3 text-sm text-slate-400">
        No levels for this item are available by Town Hall {townHallLimit}.
      </p>
    )
  }

  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-700/50">
      <table className="w-full min-w-[760px] border-collapse text-left text-xs">
        <thead className="bg-[#0f141e] text-[10px] uppercase tracking-wide text-slate-400">
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className="whitespace-nowrap px-3 py-2.5 font-bold">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700/40">
          {levels.map((level) => (
            <tr
              key={level.level}
              className="text-[var(--text)] odd:bg-[var(--surface)] even:bg-[var(--surface-muted)]"
            >
              {columns.map((column) => (
                <td key={column.key} className="whitespace-nowrap px-3 py-2.5">
                  {column.render(level) ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ItemDetails({ item, townHallLimit, setTownHallLimit, maxTownHall }) {
  const maxLevel = getMaxLevel(item) || 1
  const imageLevel = item.type === 'buildings' || item.type === 'traps' ? maxLevel : 1
  const guide = itemGuide(item)
  const guideSource = GUIDE_SOURCES[item.type]
  const isNonLevelled = !item.levels.length

  return (
    <section
      aria-labelledby="catalog-item-title"
      className="min-w-0 rounded-2xl border border-slate-700/50 bg-[#182030] p-4 shadow-md sm:p-5"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-700/50 bg-[#0f141e] p-2 sm:h-24 sm:w-24">
          <CatalogImage item={item} level={imageLevel} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-clash text-[10px] uppercase tracking-[0.14em] text-[#ffc800]">
            {CATALOG_TYPES.find((type) => type.key === item.type)?.label || item.type}
            {item.village !== 'shared' && item.village !== 'capital'
              ? ` · ${item.village === 'builder' ? 'Builder Base' : 'Home Village'}`
              : ''}
          </p>
          <h2 id="catalog-item-title" className="mt-1 font-clash text-xl uppercase tracking-wide text-white sm:text-2xl">
            {item.name}
          </h2>
          {item.levels.length > 0 && (
            <p className="mt-1 text-xs text-slate-400">
              {item.levels.length} levels · max level {maxLevel}
            </p>
          )}
        </div>
      </div>

      <ItemAttributes item={item} />

      {guide && (
        <div className="mt-4 rounded-lg border border-slate-700/50 bg-[#0f141e] p-3">
          <p className="text-[9px] font-bold uppercase tracking-wide text-[#ffc800]">
            {item.type === 'resources' ? 'How it is used' : 'Effect'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{guide}</p>
          {item.type === 'resources' && (
            <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
              Collector production and storage capacity depend on building level; see the matching buildings in the Buildings category.
            </p>
          )}
          {guideSource && (
            <a
              href={guideSource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex text-[10px] font-semibold text-slate-400 underline underline-offset-2 hover:text-slate-200"
            >
              Read more: {guideSource.label}
            </a>
          )}
        </div>
      )}
      {isNonLevelled && !guide && (
        <p className="mt-4 rounded-lg border border-slate-700/50 bg-[#0f141e] p-3 text-xs leading-relaxed text-slate-300">
          This catalog entry has no level progression in the published data. The available
          reference fields are shown above.
        </p>
      )}

      {item.levels.length > 0 && (
        <>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-clash text-lg uppercase tracking-wide text-white">Level stats</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Costs and upgrade times are shown on the levels supplied in the published data.
              </p>
            </div>
            {maxTownHall > 0 && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                Show through TH
                <select
                  value={townHallLimit}
                  onChange={(event) => setTownHallLimit(Number(event.target.value))}
                  className="rounded-lg border border-slate-700 bg-[#0f141e] px-2.5 py-2 text-xs text-white"
                >
                  <option value={0}>All</option>
                  {Array.from({ length: maxTownHall }, (_, index) => index + 1).map((level) => (
                    <option key={level} value={level}>TH {level}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <LevelTable item={item} townHallLimit={townHallLimit} />
        </>
      )}
    </section>
  )
}

export default function ClashCatalog() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('buildings')
  const [villageFilter, setVillageFilter] = useState('home')
  const [selectedId, setSelectedId] = useState('')
  const [townHallLimit, setTownHallLimit] = useState(0)
  const [visibleCount, setVisibleCount] = useState(48)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    fetchClashCatalog(controller.signal)
      .then(setItems)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') {
          setError(loadError.message || 'Could not load ClashKing game data.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [retry])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesType = typeFilter === 'all' || item.type === typeFilter
      const matchesVillage =
        villageFilter === 'all' ||
        item.village === villageFilter ||
        item.village === 'shared' ||
        (villageFilter === 'home' && item.village === 'capital')
      const matchesQuery = !normalizedQuery || item.name.toLowerCase().includes(normalizedQuery)
      return matchesType && matchesVillage && matchesQuery
    })
  }, [items, query, typeFilter, villageFilter])

  const selectedItem =
    filteredItems.find((item) => item.id === selectedId) ||
    filteredItems.find((item) => item.name === 'Town Hall' && item.type === 'buildings') ||
    filteredItems[0]
  const townHall = items.find((item) => item.type === 'buildings' && item.name === 'Town Hall')
  const maxTownHall = Math.max(
    getMaxLevel(townHall || { levels: [] }),
    ...items.flatMap((item) =>
      item.levels.map((level) => Number(level.required_townhall) || 0)
    )
  )
  const visibleItems = filteredItems.slice(0, visibleCount)

  useEffect(() => {
    setVisibleCount(48)
    setTownHallLimit(0)
  }, [query, typeFilter, villageFilter])

  return (
    <section aria-label="Clash game data catalog" className="space-y-4">
      <div className="rounded-2xl border border-slate-700/50 bg-[#182030] p-4 shadow-md sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-clash text-xl uppercase tracking-wide text-white">Game data catalog</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Item stats and level tables from ClashKing&apos;s published static game data. This
              loads no player or clan profiles and does not use Fixie.
            </p>
          </div>
          {!loading && !error && (
            <span className="inline-flex w-fit rounded-full border border-slate-700/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-300">
              {items.length.toLocaleString('en-US')} entries
            </span>
          )}
        </div>

        <label htmlFor="catalog-search" className="sr-only">Search game items</label>
        <input
          id="catalog-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setSelectedId('')
          }}
          placeholder="Search buildings, troops, spells, equipment..."
          className="mt-4 w-full rounded-xl border border-slate-700/60 bg-[#0f141e] px-4 py-3 text-sm text-white shadow-sm outline-none placeholder:text-slate-500 focus:border-[#ffc800]"
        />

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by village">
          {VILLAGES.map((village) => (
            <button
              key={village.key}
              type="button"
              aria-pressed={villageFilter === village.key}
              onClick={() => {
                setVillageFilter(village.key)
                setSelectedId('')
              }}
              className={`min-h-10 rounded-full border px-3 py-2 text-xs font-bold transition-colors focus-ring ${
                villageFilter === village.key
                  ? 'border-[#ffc800] bg-[#ffc800] text-slate-950'
                  : 'border-slate-700/60 bg-[#0f141e] text-slate-300 hover:border-slate-500'
              }`}
            >
              {village.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by item type">
          {CATALOG_TYPES_WITH_ALL.map((type) => (
            <button
              key={type.key}
              type="button"
              aria-pressed={typeFilter === type.key}
              onClick={() => {
                setTypeFilter(type.key)
                setSelectedId('')
              }}
              className={`catalog-type-filter min-h-9 shrink-0 rounded-lg border px-3 py-2 text-[10px] font-bold transition-colors focus-ring ${
                typeFilter === type.key
                  ? 'border-slate-500 bg-slate-700 text-white'
                  : 'border-slate-700/50 bg-[#0f141e] text-slate-400 hover:text-white'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <p role="status" className="rounded-xl border border-slate-700/50 bg-[#182030] p-5 text-sm text-slate-300">
          Loading ClashKing game data…
        </p>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-[#182030] p-5">
          <p className="text-sm font-bold text-rose-300">Could not load the game catalog</p>
          <p className="mt-1 text-sm text-slate-300">{error}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-3 rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-slate-200 hover:border-slate-500 focus-ring"
          >
            Try again
          </button>
        </div>
      )}
      {!loading && !error && (
        <>
          <p className="text-xs font-medium text-slate-400" aria-live="polite">
            {filteredItems.length.toLocaleString('en-US')} items
          </p>

          <div className="grid gap-4 lg:grid-cols-[minmax(15rem,0.9fr)_minmax(0,2fr)] lg:items-start">
            {filteredItems.length > 0 && (
              <aside
                aria-label="Catalog item list"
                className="min-w-0 rounded-2xl border border-slate-700/50 bg-[#182030] p-3 shadow-md lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
              >
                <h3 className="font-clash text-lg uppercase tracking-wide text-white">
                  Browse items
                </h3>
                <div className="mt-3 grid max-h-[35vh] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:max-h-none lg:grid-cols-1">
                  {visibleItems.map((item) => {
                    const active = selectedItem?.id === item.id
                    const iconLevel = getMaxLevel(item) || 1
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedId(item.id)}
                        className={`flex min-w-0 items-center gap-2 rounded-xl border p-2.5 text-left transition-colors focus-ring ${
                          active
                            ? 'border-[#ffc800]/70 bg-[#182030]'
                            : 'border-slate-700/50 bg-[#182030] hover:border-slate-500'
                        }`}
                      >
                        <CatalogImage item={item} level={iconLevel} className="h-9 w-9 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-slate-100">{item.name}</span>
                          <span className="mt-0.5 block truncate text-[10px] text-slate-400">
                            {item.levels.length
                              ? `${item.levels.length} levels`
                              : CATALOG_TYPES.find((type) => type.key === item.type)?.label}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {visibleCount < filteredItems.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + 48)}
                    className="mt-2 w-full rounded-xl border border-slate-700/50 bg-[#182030] px-4 py-3 text-xs font-bold text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-ring"
                  >
                    Show {Math.min(48, filteredItems.length - visibleCount)} more
                  </button>
                )}
              </aside>
            )}

            <div className="min-w-0">
              {selectedItem ? (
                <ItemDetails
                  item={selectedItem}
                  townHallLimit={townHallLimit}
                  setTownHallLimit={setTownHallLimit}
                  maxTownHall={maxTownHall}
                />
              ) : (
                <div className="rounded-2xl border border-slate-700/50 bg-[#182030] p-6 text-center">
                  <p className="font-clash text-lg uppercase text-white">No matching items</p>
                  <p className="mt-1 text-sm text-slate-400">Try another search or choose a different filter.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
      <p className="text-xs leading-relaxed text-slate-500">
        Stats and balance can change with game updates. Verify current costs and requirements
        in-game. Data: <a href="https://assets.clashk.ing/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-slate-300">ClashKing</a>.
        Clash of Clans and its game artwork belong to Supercell; Clash Forge is an independent fan project.
      </p>
    </section>
  )
}
