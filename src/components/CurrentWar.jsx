import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDateTime, warStateLabel } from '../utils/format.js'
import { archiveRegularWar } from '../utils/warArchive.js'
import WarAttackDetails from './WarAttackDetails.jsx'

function SideCard({ side, accent = false, attacksPerMember }) {
  const [expanded, setExpanded] = useState(false)
  if (!side) return null

  const members = side.members || []
  const attacksUsed = members.reduce(
    (total, member) => total + (member.attacks?.length || 0),
    0,
  )
  const attacksAvailable = members.length * attacksPerMember
  const townHallMembers = members.filter(
    (member) =>
      member.townhallLevel != null &&
      Number.isFinite(Number(member.townhallLevel)),
  )
  const averageTownHall = townHallMembers.length
    ? (
        townHallMembers.reduce(
          (total, member) => total + Number(member.townhallLevel),
          0,
        ) / townHallMembers.length
      ).toFixed(1)
    : '—'
  const detailsId = `war-clan-details-${side.tag?.replace(/[^a-zA-Z0-9]/g, '') || (accent ? 'our-team' : 'opponent')}`

  return (
    <div className={`min-w-0 rounded-xl border-2 bg-[#0d121d] shadow-inner transition-colors ${
      accent
        ? 'border-[#ffc800]/80 shadow-[0_0_15px_rgba(255,200,0,0.15)]'
        : 'border-slate-700/60'
    }`}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded((value) => !value)}
        className="block w-full rounded-[10px] p-3 text-left transition-colors hover:bg-slate-800/30 focus-ring sm:p-4"
      >
        <div className="flex min-w-0 items-center gap-2.5 border-b border-slate-800 pb-3 sm:gap-3">
          {side.badgeUrls?.small ? (
            <img
              src={side.badgeUrls.small}
              alt=""
              className="h-9 w-9 shrink-0 object-contain drop-shadow sm:h-10 sm:w-10"
            />
          ) : (
            <div className="h-9 w-9 shrink-0 rounded-lg border border-slate-700 bg-slate-800 sm:h-10 sm:w-10" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-100 sm:text-base">
              {side.name || 'Unknown'}
            </p>
            <p className="truncate text-[10px] font-mono text-slate-400 sm:text-xs">
              {side.tag || 'Clan'} · Level {side.clanLevel ?? 0}
            </p>
          </div>
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-cyan-300 sm:text-xs">
            {expanded ? 'Hide' : 'Details'}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1 text-center divide-x divide-slate-800/60 sm:gap-2">
          <div className="min-w-0">
            <p className="truncate font-clash text-xl font-extrabold leading-none text-[#ffc800] drop-shadow-sm sm:text-2xl">
              {side.stars ?? 0}
            </p>
            <p className="mt-1.5 text-[9px] font-clash font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
              Stars
            </p>
          </div>
          <div className="min-w-0 px-1">
            <p className="truncate font-clash text-xl font-bold leading-none text-slate-100 sm:text-2xl">
              {side.destructionPercentage?.toFixed?.(1) ?? 0}%
            </p>
            <p className="mt-1.5 text-[9px] font-clash font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
              Destruction
            </p>
          </div>
          <div className="min-w-0 pl-1">
            <p className="truncate font-clash text-xl font-bold leading-none text-slate-100 sm:text-2xl">
              {side.attacks ?? attacksUsed}
            </p>
            <p className="mt-1.5 text-[9px] font-clash font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
              Attacks
            </p>
          </div>
        </div>
      </button>

      <div
        id={detailsId}
        hidden={!expanded}
        className="border-t border-slate-800 px-3 py-3 sm:px-4"
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <WarProgressStat label="War roster" value={members.length} />
          <WarProgressStat
            label="Attacks used"
            value={`${attacksUsed}/${attacksAvailable}`}
          />
          <WarProgressStat
            label="Attacks remaining"
            value={Math.max(0, attacksAvailable - attacksUsed)}
          />
          <WarProgressStat label="Average TH" value={averageTownHall} />
        </div>
        {side.tag && (
          <Link
            to={`/clan/${encodeURIComponent(side.tag.replace(/^#/, ''))}`}
            className="mt-3 inline-flex rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-[#ffc800] transition-colors hover:bg-slate-800 focus-ring"
          >
            Open clan profile
          </Link>
        )}
      </div>
    </div>
  )
}

function MatchupMember({ member, attacksPerMember, isOurClan }) {
  if (!member) {
    return (
      <div className="min-w-0 rounded-lg border border-dashed border-slate-800 px-2 py-2.5 text-center text-xs text-slate-600 sm:px-3">
        No member
      </div>
    )
  }

  const attacks = member.attacks || []
  const bestAttack = attacks.reduce(
    (best, attack) =>
      !best ||
      (attack.stars ?? 0) > (best.stars ?? 0) ||
      ((attack.stars ?? 0) === (best.stars ?? 0) &&
        (attack.destructionPercentage ?? 0) >
          (best.destructionPercentage ?? 0))
        ? attack
        : best,
    null,
  )

  return (
    <div className={`min-w-0 rounded-lg border px-2 py-2 sm:px-3 ${
      isOurClan
        ? 'border-[#ffc800]/20 bg-[#ffc800]/[0.04]'
        : 'border-slate-700/50 bg-[#0d121d]'
    }`}>
      <div className="flex min-w-0 items-center justify-between gap-1.5">
        <span className="min-w-0 truncate text-xs font-semibold text-slate-100 sm:text-sm" title={member.name}>
          {member.name || 'Unknown'}
        </span>
        <span className="shrink-0 rounded border border-slate-700 bg-slate-800 px-1 py-0.5 text-[10px] font-mono text-slate-300">
          TH{member.townhallLevel ?? '—'}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-1 text-[10px] text-slate-400 sm:text-xs">
        <span>{attacks.length}/{attacksPerMember} attacks</span>
        {bestAttack ? (
          <span className="whitespace-nowrap font-semibold text-[#ffc800]">
            {bestAttack.stars ?? 0}★ · {bestAttack.destructionPercentage ?? 0}%
          </span>
        ) : (
          <span className="text-slate-500">Not attacked</span>
        )}
      </div>
    </div>
  )
}

function WarRosterMatchups({ us, them, attacksPerMember }) {
  const ourMembers = [...(us?.members || [])].sort(
    (a, b) => (a.mapPosition ?? 0) - (b.mapPosition ?? 0),
  )
  const opponentMembers = [...(them?.members || [])].sort(
    (a, b) => (a.mapPosition ?? 0) - (b.mapPosition ?? 0),
  )
  const positions = [...new Set(
    [...ourMembers, ...opponentMembers].map(
      (member, index) => member.mapPosition ?? index + 1,
    ),
  )].sort((a, b) => a - b)
  if (!positions.length) return null

  const ourPositionMap = new Map(
    ourMembers.map((member, index) => [member.mapPosition ?? index + 1, member]),
  )
  const opponentPositionMap = new Map(
    opponentMembers.map((member, index) => [member.mapPosition ?? index + 1, member]),
  )

  return (
    <section className="overflow-hidden rounded-xl border-2 border-slate-700/60 bg-[#182030] shadow-md">
      <div className="border-b border-slate-700/60 px-3 py-3 sm:px-4">
        <h2 className="font-clash text-lg font-bold uppercase tracking-wide text-slate-100 sm:text-xl">
          War roster matchups
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Compare opponents by map position to plan mirror attacks.
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-center gap-1 border-b border-slate-700/60 bg-[#0d121d] px-2 py-2 sm:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] sm:gap-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {us?.badgeUrls?.small && (
            <img src={us.badgeUrls.small} alt="" className="h-6 w-6 shrink-0 object-contain sm:h-8 sm:w-8" />
          )}
          <span className="truncate text-[10px] font-bold uppercase text-slate-200 sm:text-xs">
            {us?.name || 'Our clan'}
          </span>
        </div>
        <span className="text-center font-clash text-[10px] font-bold uppercase text-slate-500 sm:text-xs">VS</span>
        <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
          <span className="truncate text-right text-[10px] font-bold uppercase text-slate-200 sm:text-xs">
            {them?.name || 'Opponent'}
          </span>
          {them?.badgeUrls?.small && (
            <img src={them.badgeUrls.small} alt="" className="h-6 w-6 shrink-0 object-contain sm:h-8 sm:w-8" />
          )}
        </div>
      </div>

      <div className="space-y-1.5 p-2 sm:space-y-2 sm:p-3">
        {positions.map((position, index) => (
          <div
            key={position}
            className={`grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-stretch gap-1 rounded-lg p-1 sm:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] sm:gap-2 sm:p-1.5 ${
              index % 2 ? 'bg-[#0f1523]/60' : ''
            }`}
          >
            <MatchupMember
              member={ourPositionMap.get(position)}
              attacksPerMember={attacksPerMember}
              isOurClan
            />
            <span className="flex items-center justify-center font-mono text-[10px] font-bold text-slate-500 sm:text-xs">
              #{position}
            </span>
            <MatchupMember
              member={opponentPositionMap.get(position)}
              attacksPerMember={attacksPerMember}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

export default function CurrentWar({ war, clanTag }) {
  const [showAttacks, setShowAttacks] = useState(false)

  useEffect(() => {
    if (war && war.state !== 'notInWar') archiveRegularWar(war, clanTag)
  }, [war, clanTag])
  if (!war || war.state === 'notInWar') {
    return (
      <div className="bg-[#182030] border-2 border-slate-700/60 rounded-xl p-8 text-center text-slate-400 text-sm shadow-md">
        This clan isn't currently in a war.
      </div>
    )
  }

  const isClanUs = war.clan?.tag === clanTag
  const us = isClanUs ? war.clan : war.opponent
  const them = isClanUs ? war.opponent : war.clan
  const attacksPerMember = war.attacksPerMember ?? 2
  const roster = us?.members || []
  const totalAttacks = roster.length * attacksPerMember
  const usedAttacks = roster.reduce((sum, member) => sum + (member.attacks?.length || 0), 0)
  const remainingAttacks = Math.max(0, totalAttacks - usedAttacks)
  const yetToAttack = roster.filter((member) => !(member.attacks?.length)).length

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Main Status & Versus Card */}
      <div className="rounded-xl border-2 border-slate-700/60 bg-[#182030] p-3 shadow-md sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-3 sm:mb-4">
          <span className="text-[#ffc800] font-clash font-bold text-xl uppercase tracking-wide drop-shadow-sm">
            {warStateLabel(war.state)}
          </span>
          <span className="text-slate-300 text-xs font-mono bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
            Team size {war.teamSize} · {war.attacksPerMember ?? 2} attacks each
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <WarProgressStat label="Attacks used" value={`${usedAttacks} / ${totalAttacks}`} />
          <WarProgressStat label="Attacks remaining" value={remainingAttacks} />
          <WarProgressStat label="Not attacked" value={yetToAttack} />
          <WarProgressStat label="Roster" value={roster.length} />
        </div>

        <div className="mt-3 grid grid-cols-1 items-stretch gap-2 sm:mt-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3">
          <SideCard side={us} accent attacksPerMember={attacksPerMember} />
          <div className="flex items-center justify-center py-0.5 font-clash text-lg font-extrabold text-slate-500 select-none sm:px-1 sm:text-2xl">
            VS
          </div>
          <SideCard side={them} attacksPerMember={attacksPerMember} />
        </div>

        <div className="mt-3 flex justify-end border-t border-slate-700/50 pt-3 sm:mt-4 sm:pt-4">
          <button
            type="button"
            onClick={() => setShowAttacks((value) => !value)}
            className="rounded-xl bg-[#2a77f4] px-4 py-2 font-clash text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#3d85f5] focus-ring"
          >
            {showAttacks ? 'Hide attacks' : 'View attacks'}
          </button>
        </div>

        {showAttacks && (
          <WarAttackDetails war={war} onClose={() => setShowAttacks(false)} />
        )}

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-slate-700/50 pt-3 text-[10px] font-mono text-slate-400 sm:mt-4 sm:gap-y-2 sm:text-xs">
          {war.preparationStartTime && (
            <span>
              Prep started: <strong className="text-slate-200 font-normal">{formatDateTime(war.preparationStartTime)}</strong>
            </span>
          )}
          {war.startTime && (
            <span>
              Battle started: <strong className="text-slate-200 font-normal">{formatDateTime(war.startTime)}</strong>
            </span>
          )}
          {war.endTime && (
            <span>
              Ends: <strong className="text-slate-200 font-normal">{formatDateTime(war.endTime)}</strong>
            </span>
          )}
        </div>
      </div>

      <WarRosterMatchups
        us={us}
        them={them}
        attacksPerMember={attacksPerMember}
      />
    </div>
  )
}

function WarProgressStat({ label, value }) {
  return <div className="rounded-lg border border-slate-700/40 bg-slate-900/30 px-3 py-2">
    <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
    <p className="mt-0.5 font-clash text-lg text-slate-100">{value}</p>
  </div>
}
