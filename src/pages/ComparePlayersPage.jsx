import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CocApiError, getClanMembers, getPlayer, normalizeTag } from '../api/coc.js'
import ItemIcon from '../components/ItemIcon.jsx'
import { comparePlayerItems } from '../utils/playerComparison.js'
import { formatNumber } from '../utils/format.js'
import ClashMessage from '../components/ClashMessage.jsx'

function itemIconKind(category) {
  if (category === 'Hero') return 'hero'
  if (category === 'Pet') return 'pet'
  if (category === 'Spell') return 'spell'
  if (category === 'Equipment') return 'equipment'
  return 'troop'
}

function errorMessage(error) {
  return error instanceof CocApiError ? error.message : error?.message || 'Unexpected error while loading this profile.'
}

function PlayerSummary({ player, side }) {
  return (
    <div className="rounded-xl border border-slate-700/50 bg-[#0d121d] p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{side}</p>
      <h2 className="mt-1 break-words font-clash text-xl text-slate-100">{player.name}</h2>
      <p className="font-mono text-xs text-slate-400">{player.tag}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-1">
          {player.townHallLevel != null && (
            <ItemIcon kind="townhall" level={player.townHallLevel} className="h-6 w-6" />
          )}
          <span className="text-slate-500">Town Hall</span>
          <strong className="text-slate-100">{player.townHallLevel ?? '—'}</strong>
        </div>
        <div><span className="text-slate-500">Trophies</span><strong className="ml-2 text-slate-100">{formatNumber(player.trophies)}</strong></div>
        <div className="col-span-2 flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 text-slate-500">Clan</span>
          {player.clan?.tag ? (
            <Link
              to={`/clan/${encodeURIComponent(player.clan.tag.replace(/^#/, ''))}`}
              aria-label={`Open ${player.clan.name || 'clan'} page`}
              className="inline-flex min-w-0 items-center gap-1.5 rounded-sm text-slate-100 underline decoration-transparent underline-offset-2 hover:decoration-current focus-ring"
            >
              {(player.clan.badgeUrls?.small || player.clan.badgeUrls?.medium) && (
                <img
                  src={player.clan.badgeUrls.small || player.clan.badgeUrls.medium}
                  alt=""
                  className="h-5 w-5 shrink-0 object-contain"
                />
              )}
              <strong className="truncate">{player.clan.name || 'Clan profile'}</strong>
            </Link>
          ) : (
            <>
              {(player.clan?.badgeUrls?.small || player.clan?.badgeUrls?.medium) && (
                <img
                  src={player.clan.badgeUrls.small || player.clan.badgeUrls.medium}
                  alt=""
                  className="h-5 w-5 shrink-0 object-contain"
                />
              )}
              <strong className="truncate text-slate-100">{player.clan?.name || 'No clan'}</strong>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ComparePlayersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [leftTag, setLeftTag] = useState(() => searchParams.get('a') || '')
  const [rightTag, setRightTag] = useState(() => searchParams.get('b') || '')
  const [players, setPlayers] = useState({ left: null, right: null })
  const [errors, setErrors] = useState({ left: '', right: '' })
  const [rosterMembers, setRosterMembers] = useState({ left: [], right: [] })
  const [rosterClanNames, setRosterClanNames] = useState({ left: '', right: '' })
  const [rosterLoading, setRosterLoading] = useState({ left: false, right: false })
  const [rosterErrors, setRosterErrors] = useState({ left: '', right: '' })
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState('All')
  const requestId = useRef(0)
  const rosterRequestIds = useRef({ left: 0, right: 0 })
  const rows = players.left && players.right ? comparePlayerItems(players.left, players.right) : []
  const categories = [...new Set(rows.map((row) => row.category))]
  const filteredRows = category === 'All' ? rows : rows.filter((row) => row.category === category)

  async function loadComparison(firstTag, secondTag, updateUrl = false) {
    const first = normalizeTag(firstTag)
    const second = normalizeTag(secondTag)
    if (!first || !second) {
      setErrors({ left: first ? '' : 'Enter a player tag.', right: second ? '' : 'Enter a player tag.' })
      return
    }

    setLeftTag(first)
    setRightTag(second)
    if (updateUrl) setSearchParams({ a: first, b: second })
    const currentRequestId = ++requestId.current
    setLoading(true)
    setErrors({ left: '', right: '' })
    setPlayers({ left: null, right: null })

    const results = await Promise.allSettled([getPlayer(first), getPlayer(second)])
    if (requestId.current !== currentRequestId) return
    const nextPlayers = { left: null, right: null }
    const nextErrors = { left: '', right: '' }
    results.forEach((result, index) => {
      const side = index === 0 ? 'left' : 'right'
      if (result.status === 'fulfilled') nextPlayers[side] = result.value
      else nextErrors[side] = errorMessage(result.reason)
    })
    setPlayers(nextPlayers)
    setErrors(nextErrors)
    setLoading(false)
  }

  useEffect(() => {
    const first = searchParams.get('a')
    const second = searchParams.get('b')
    if (first && second) loadComparison(first, second)
    return () => { requestId.current += 1 }
  }, [])

  function submit(event) {
    event.preventDefault()
    loadComparison(leftTag, rightTag, true)
  }

  function updateTag(side, value) {
    if (side === 'left') setLeftTag(value)
    else setRightTag(value)
    rosterRequestIds.current[side] += 1
    setRosterMembers((current) => ({ ...current, [side]: [] }))
    setRosterClanNames((current) => ({ ...current, [side]: '' }))
    setRosterLoading((current) => ({ ...current, [side]: false }))
    setRosterErrors((current) => ({ ...current, [side]: '' }))
  }

  async function loadClanRoster(side) {
    const sourceTag = normalizeTag(side === 'left' ? leftTag : rightTag)
    if (!sourceTag) {
      setRosterErrors((current) => ({
        ...current,
        [side]: 'Enter a player tag first to load their clan roster.',
      }))
      return
    }

    const currentRequestId = ++rosterRequestIds.current[side]
    setRosterLoading((current) => ({ ...current, [side]: true }))
    setRosterErrors((current) => ({ ...current, [side]: '' }))
    setRosterMembers((current) => ({ ...current, [side]: [] }))
    setRosterClanNames((current) => ({ ...current, [side]: '' }))
    try {
      const sourcePlayer = normalizeTag(players[side]?.tag) === sourceTag
        ? players[side]
        : await getPlayer(sourceTag)
      const clanTag = normalizeTag(sourcePlayer.clan?.tag)
      if (!clanTag) {
        if (rosterRequestIds.current[side] === currentRequestId) {
          setRosterErrors((current) => ({
            ...current,
            [side]: `${sourcePlayer.name || 'This player'} is not currently in a clan.`,
          }))
        }
        return
      }

      const roster = await getClanMembers(clanTag)
      const members = Array.isArray(roster.items) ? roster.items : []
      if (!members.length) {
        if (rosterRequestIds.current[side] === currentRequestId) {
          setRosterErrors((current) => ({
            ...current,
            [side]: 'No clan members were returned for this clan.',
          }))
        }
        return
      }
      if (rosterRequestIds.current[side] === currentRequestId) {
        setRosterMembers((current) => ({ ...current, [side]: members }))
        setRosterClanNames((current) => ({
          ...current,
          [side]: sourcePlayer.clan.name || 'Clan',
        }))
      }
    } catch (error) {
      if (rosterRequestIds.current[side] === currentRequestId) {
        setRosterErrors((current) => ({ ...current, [side]: errorMessage(error) }))
      }
    } finally {
      if (rosterRequestIds.current[side] === currentRequestId) {
        setRosterLoading((current) => ({ ...current, [side]: false }))
      }
    }
  }

  function selectRosterMember(side, tag) {
    if (!tag) return
    if (side === 'left') setLeftTag(tag)
    else setRightTag(tag)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="border-b border-slate-700/60 pb-4">
        <p className="font-clash text-xs uppercase tracking-[.16em] text-[#ffc800]">Public profile comparison</p>
        <h1 className="mt-1 font-clash text-3xl uppercase tracking-wide text-slate-100">Compare Players</h1>
        <p className="mt-1 text-sm text-slate-400">Compare army levels side by side. Profiles are fetched on demand and are not saved by this page.</p>
      </header>

      <form onSubmit={submit} className="rounded-2xl border border-slate-700/50 bg-[#182030] p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="compare-player-left" className="text-xs font-bold uppercase tracking-wider text-slate-400">First player tag</label>
            <input id="compare-player-left" value={leftTag} onChange={(event) => updateTag('left', event.target.value)} placeholder="#PLAYER_TAG" autoComplete="off" className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-[#ffc800]" />
            <button type="button" onClick={() => loadClanRoster('left')} disabled={rosterLoading.left || !leftTag.trim()} className="mt-2 rounded-lg border border-slate-600 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-200 hover:bg-slate-800 disabled:opacity-50">
              {rosterLoading.left ? 'Loading roster…' : "Load first player's clan"}
            </button>
            {rosterMembers.left.length > 0 && (
              <select value="" onChange={(event) => selectRosterMember('left', event.target.value)} aria-label="Choose first player from their clan roster" className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-3 py-2.5 text-xs font-semibold text-slate-200">
                <option value="">Choose a player from {rosterClanNames.left}</option>
                {rosterMembers.left.map((member) => (
                  <option key={member.tag} value={normalizeTag(member.tag)}>{member.name} · {member.tag}</option>
                ))}
              </select>
            )}
            {rosterErrors.left && <span className="mt-1 block text-xs font-normal text-rose-300" role="status">{rosterErrors.left}</span>}
            {errors.left && <span className="mt-1 block text-xs font-normal normal-case text-rose-300">{errors.left}</span>}
          </div>
          <div>
            <label htmlFor="compare-player-right" className="text-xs font-bold uppercase tracking-wider text-slate-400">Second player tag</label>
            <input id="compare-player-right" value={rightTag} onChange={(event) => updateTag('right', event.target.value)} placeholder="#PLAYER_TAG" autoComplete="off" className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-[#ffc800]" />
            <button type="button" onClick={() => loadClanRoster('right')} disabled={rosterLoading.right || !rightTag.trim()} className="mt-2 rounded-lg border border-slate-600 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-200 hover:bg-slate-800 disabled:opacity-50">
              {rosterLoading.right ? 'Loading roster…' : "Load second player's clan"}
            </button>
            {rosterMembers.right.length > 0 && (
              <select value="" onChange={(event) => selectRosterMember('right', event.target.value)} aria-label="Choose second player from their clan roster" className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-3 py-2.5 text-xs font-semibold text-slate-200">
                <option value="">Choose a player from {rosterClanNames.right}</option>
                {rosterMembers.right.map((member) => (
                  <option key={member.tag} value={normalizeTag(member.tag)}>{member.name} · {member.tag}</option>
                ))}
              </select>
            )}
            {rosterErrors.right && <span className="mt-1 block text-xs font-normal text-rose-300" role="status">{rosterErrors.right}</span>}
            {errors.right && <span className="mt-1 block text-xs font-normal normal-case text-rose-300">{errors.right}</span>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-500">Shareable URL contains only the two public player tags.</p>
            <button type="submit" disabled={loading} className="rounded-lg bg-[#ffc800] px-5 py-2.5 text-xs font-black uppercase tracking-wide text-slate-950 disabled:opacity-50">
              {loading ? 'Comparing…' : 'Compare profiles'}
            </button>
          </div>
        </div>
      </form>

      <ClashMessage
        hero={{ name: 'Battle Machine', assetName: 'battle_machine' }}
        message="Every matchup has a story. Compare the army levels to spot the differences."
      />

      {loading && <p className="rounded-xl border border-slate-700/40 bg-[#182030] p-5 text-center text-sm text-slate-400" role="status">Loading both public profiles…</p>}
      {!loading && (errors.left || errors.right) && (
        <div className="grid gap-3 md:grid-cols-2">
          {errors.left && <p className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-200"><strong>First player:</strong> {errors.left}</p>}
          {errors.right && <p className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-200"><strong>Second player:</strong> {errors.right}</p>}
        </div>
      )}

      {players.left && players.right && (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            <PlayerSummary player={players.left} side="First player" />
            <PlayerSummary player={players.right} side="Second player" />
          </div>
          <section className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#182030]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/50 p-4">
              <div>
                <h2 className="font-clash text-xl uppercase tracking-wide text-slate-100">Army & Equipment Levels</h2>
                <p className="mt-1 text-xs text-slate-400">Positive difference favors the first player; negative favors the second.</p>
              </div>
              <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter comparison category" className="rounded-lg border border-slate-700 bg-[#0f141e] px-3 py-2 text-xs text-slate-100">
                <option value="All">All categories</option>
                {categories.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </div>
            {filteredRows.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[38rem] text-left text-sm">
                  <thead className="bg-slate-900/50 text-[10px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3">{players.left.name}</th>
                      <th className="px-4 py-3">{players.right.name}</th>
                      <th className="px-4 py-3">Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => {
                      const difference = row.difference
                      const leftLevel = row.left ? `${row.left.level}${row.left.maxLevel ? ` / ${row.left.maxLevel}` : ''}` : '—'
                      const rightLevel = row.right ? `${row.right.level}${row.right.maxLevel ? ` / ${row.right.maxLevel}` : ''}` : '—'
                      const label = difference === null
                        ? row.left ? 'Not in second profile' : 'Not in first profile'
                        : difference === 0 ? 'Equal' : `${difference > 0 ? players.left.name : players.right.name} +${Math.abs(difference)}`
                      return (
                        <tr key={row.id} className="border-t border-slate-700/30 text-slate-300">
                          <td className="px-4 py-2.5">
                            <span className="flex min-w-0 items-center gap-2.5">
                              <ItemIcon
                                kind={itemIconKind(row.category)}
                                name={row.name}
                                village={row.village}
                                className="h-9 w-9"
                              />
                              <span className="min-w-0">
                                <span className="block text-xs font-semibold text-slate-100">{row.name}</span>
                                <span className="text-[10px] text-slate-500">{row.category} · {row.village === 'builderBase' ? 'Builder Base' : 'Home Village'}</span>
                              </span>
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-clash">{leftLevel}</td>
                          <td className="px-4 py-2.5 font-clash">{rightLevel}</td>
                          <td className={`px-4 py-2.5 text-xs font-semibold ${difference > 0 ? 'text-emerald-300' : difference < 0 ? 'text-amber-300' : 'text-slate-400'}`}>{label}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : <p className="p-5 text-sm text-slate-400">No comparable items were returned for these profiles.</p>}
          </section>
        </>
      )}
    </div>
  )
}
