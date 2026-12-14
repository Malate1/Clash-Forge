import { useEffect, useMemo, useState } from 'react'
import { formatNumber } from '../utils/format.js'
import { isHeroPet, isSquad, isSuperTroop } from '../utils/troops.js'
import { toastError } from '../utils/notifications.js'
import ItemIcon from './ItemIcon.jsx'

const KEY_PREFIX = 'clash-forge:player-progress:v1:'

function readSnapshots(tag) {
  const raw = localStorage.getItem(`${KEY_PREFIX}${tag.replace(/^#/, '')}`)
  const value = JSON.parse(raw || '[]')
  if (!Array.isArray(value)) throw new Error('Stored progress history is not a list.')
  return value
}

function makeItemHistory(player) {
  const items = []
  function add(collection, category, fallbackVillage = 'home') {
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

  add(player.heroes, 'Hero')
  for (const troop of player.troops || []) {
    if (isSuperTroop(troop)) continue
    const category = isHeroPet(troop.name) ? 'Pet' : isSquad(troop.name) ? 'Squad' : 'Troop'
    add([troop], category)
  }
  add(player.spells, 'Spell')
  add(player.heroEquipment, 'Equipment')
  return items.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
}

function playerMetrics(player, items) {
  const achievements = player.achievements || []
  return {
    trophies: Number(player.trophies || 0),
    townHall: Number(player.townHallLevel || 0),
    warStars: Number(player.warStars || 0),
    donations: Number(player.donations || 0),
    donationsReceived: Number(player.donationsReceived || 0),
    capitalGold: Number(player.clanCapitalContributions || 0),
    itemLevels: items.reduce((sum, item) => sum + item.level, 0),
    achievementProgress: achievements.reduce((sum, item) => sum + (Number(item.target) > 0 ? Math.min(1, Number(item.value || 0) / Number(item.target)) : 0), 0),
  }
}

function saveSnapshot(tag, metrics, items, existing) {
  const snapshot = { capturedAt: Date.now(), metrics, items }
  const next = [...existing, snapshot].slice(-40)
  try {
    localStorage.setItem(`${KEY_PREFIX}${tag.replace(/^#/, '')}`, JSON.stringify(next))
    return next
  } catch (error) {
    toastError(error.message || 'Could not save progress history in this browser. Free some browser storage and try again.', 'History save failed')
    return existing
  }
}

function itemLevelsChanged(previousItems, currentItems) {
  if (!Array.isArray(previousItems)) return true
  if (previousItems.length !== currentItems.length) return true
  const previous = new Map(previousItems.map((item) => [item.id, item.level]))
  return currentItems.some((item) => previous.get(item.id) !== item.level)
}

function findItemLevelChanges(previousItems, currentItems) {
  if (!Array.isArray(previousItems)) return []
  const previous = new Map(previousItems.map((item) => [item.id, item]))
  return currentItems.flatMap((item) => {
    const old = previous.get(item.id)
    if (!old || item.level <= old.level) return []
    return [{ ...item, previousLevel: old.level }]
  })
}

const METRICS = [
  ['trophies', 'Trophies'], ['townHall', 'Town Hall'], ['warStars', 'War stars'],
  ['donations', 'Donations'], ['donationsReceived', 'Donations received'], ['capitalGold', 'Capital gold'],
  ['itemLevels', 'Combined item levels'], ['achievementProgress', 'Achievement progress'],
]

export default function PlayerProgressHistory({ player }) {
  const tag = player.tag || ''
  const currentItems = useMemo(() => makeItemHistory(player), [player])
  const currentMetrics = useMemo(() => playerMetrics(player, currentItems), [player, currentItems])
  const [history, setHistory] = useState({ tag: '', snapshots: [] })
  const snapshots = history.tag === tag ? history.snapshots : []

  useEffect(() => {
    if (!tag) return
    try {
      const saved = readSnapshots(tag)
      const latest = saved[saved.length - 1]
      const changed = !latest || METRICS.some(([key]) => latest.metrics?.[key] !== currentMetrics[key])
        || itemLevelsChanged(latest?.items, currentItems)
      const oldEnough = !latest || Date.now() - latest.capturedAt >= 12 * 60 * 60 * 1000
      const next = changed && oldEnough ? saveSnapshot(tag, currentMetrics, currentItems, saved) : saved
      setHistory({ tag, snapshots: next })
    } catch (error) {
      setHistory({ tag, snapshots: [] })
      toastError(error.message || 'Could not read saved progress history from this browser.', 'History unavailable')
    }
  }, [tag, currentMetrics, currentItems])

  const baseline = snapshots[0]?.metrics
  const previousSnapshot = snapshots[snapshots.length - 2]
  const latestSnapshot = snapshots[snapshots.length - 1]
  const itemChanges = findItemLevelChanges(previousSnapshot?.items, latestSnapshot?.items || [])
  const captureNow = () => {
    try {
      const next = saveSnapshot(tag, currentMetrics, currentItems, readSnapshots(tag))
      setHistory({ tag, snapshots: next })
    } catch (error) {
      toastError(error.message || 'Could not read saved progress history from this browser.', 'History unavailable')
    }
  }

  return <section className="rounded-2xl border border-slate-700/50 bg-[#182030] p-5 sm:p-6 shadow-md">
    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
      <div><h2 className="font-clash text-2xl text-white uppercase tracking-wide">Progress history</h2>
        <p className="mt-1 text-xs text-slate-400">Check-ins and item-level changes are stored only in this browser, at most every 12 hours.</p></div>
      <button type="button" onClick={captureNow} disabled={!tag} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold uppercase tracking-wide text-[#ffc800] hover:bg-slate-800 disabled:opacity-50">Save check-in</button>
    </div>
    {baseline ? <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {METRICS.map(([key, label]) => {
          const delta = currentMetrics[key] - Number(baseline[key] || 0)
          const formatted = key === 'achievementProgress' ? `${(currentMetrics[key] * 100).toFixed(0)}%` : formatNumber(currentMetrics[key])
          const difference = key === 'achievementProgress' ? `${delta >= 0 ? '+' : ''}${(delta * 100).toFixed(0)}%` : `${delta >= 0 ? '+' : ''}${formatNumber(delta)}`
          return <div key={key} className="rounded-xl border border-slate-700/40 bg-slate-900/30 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-1 font-clash text-lg text-slate-100">{formatted}</p>
            <p className={`text-xs font-semibold ${delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-rose-400' : 'text-slate-500'}`}>{difference} since first check-in</p>
          </div>
        })}
      </div>
      <p className="text-xs text-slate-500">{snapshots.length} check-in{snapshots.length === 1 ? '' : 's'} · First saved {new Date(snapshots[0].capturedAt).toLocaleDateString()}</p>
      <div className="mt-4 border-t border-slate-700/40 pt-4">
        <h3 className="font-clash text-lg uppercase tracking-wide text-slate-100">Item level changes</h3>
        {snapshots.length < 2 || !Array.isArray(previousSnapshot?.items)
          ? <p className="mt-2 text-sm text-slate-400">Save another check-in to compare individual item levels. Older check-ins contain only summary metrics.</p>
          : itemChanges.length
            ? <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {itemChanges.slice(0, 12).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-700/40 bg-slate-900/30 px-3 py-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <ItemIcon
                      kind={{
                        Hero: 'hero',
                        Pet: 'pet',
                        Spell: 'spell',
                        Equipment: 'equipment'
                      }[item.category] || 'troop'}
                      name={item.name}
                      village={item.village === 'builderBase' ? 'builderBase' : 'home'}
                      className="h-8 w-8 shrink-0 object-contain"
                    />
                    <span className="min-w-0">
                      <strong className="block truncate text-xs text-slate-100">{item.name}</strong>
                      <small className="text-[10px] text-slate-500">{item.category} · {item.village === 'builderBase' ? 'Builder Base' : 'Home Village'}</small>
                    </span>
                  </span>
                  <span className="shrink-0 font-clash text-sm text-emerald-300">{item.previousLevel} → {item.level}{item.maxLevel ? ` / ${item.maxLevel}` : ''}</span>
                </div>
              ))}
            </div>
            : <p className="mt-2 text-sm text-slate-400">No item level increases were detected between the two latest check-ins.</p>}
      </div>
    </> : <p className="rounded-xl border border-dashed border-slate-700 p-5 text-sm text-slate-400">This is the first saved check-in. Return later or save another check-in to see progress over time.</p>}
  </section>
}
