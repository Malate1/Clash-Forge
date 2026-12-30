import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDateTime, warStateLabel } from '../utils/format.js'
import { makeRegularWarKey, archiveRegularWar } from '../utils/warArchive.js'
import { makeWarPlanBackup, parseWarPlanBackup, readWarPlan, saveWarPlan } from '../utils/warPlan.js'
import { Swal, toastError, toastSuccess } from '../utils/notifications.js'
import ItemIcon from './ItemIcon.jsx'
import WarAttackDetails from './WarAttackDetails.jsx'
import WarStatsChart from './WarStatsChart.jsx'
import { calculateWarExperience } from '../utils/warExperience.js'

function WarExperienceSummary({ experience, isWarEnded, snapshotAt }) {
  const xpLabel = experience.reportedXp === null
    ? experience.basesWithoutKnownCap > 0
      ? `Known cap subtotal: up to ${experience.estimatedTotalXp.toLocaleString()} XP`
      : `Up to ${experience.estimatedTotalXp.toLocaleString()} XP`
    : `${experience.reportedXp.toLocaleString()} XP reported`
  const thresholdLabel = `${experience.starBonusXp} XP`
  const winBonusLabel = isWarEnded
    ? `${experience.winBonusXp} XP`
    : 'Up to 50 XP if won'

  return (
    <section
      aria-label="Current clan war experience"
      className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-clash text-sm uppercase tracking-wide text-[#ffc800]">
          Clan XP earned this war
        </h2>
        <p className="font-clash text-lg font-bold text-slate-100">{xpLabel}</p>
      </div>
      {snapshotAt && (
        <p className="mt-1 text-right text-[10px] text-slate-400">
          Snapshot loaded {formatDateTime(snapshotAt)}
        </p>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        <WarProgressStat
          label="Stars"
          value={`${experience.stars}/${experience.maximumStars}`}
        />
        <WarProgressStat
          label="Enemy bases starred"
          value={`${experience.firstStarredBases}/${experience.totalBases}`}
        />
        <WarProgressStat
          label="Base XP (maximum)"
          value={`${experience.baseXpUpperBound} XP`}
        />
        <WarProgressStat label="Star milestone XP" value={thresholdLabel} />
        <WarProgressStat label="War win bonus" value={winBonusLabel} />
      </div>
      {experience.baseXpByTownHall.length > 0 && (
        <div className="mt-3 border-t border-slate-700/60 pt-3">
          <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">
            Base XP by Town Hall (first-starred bases)
          </h3>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
            {experience.baseXpByTownHall.map((group) => (
              <div
                key={group.townHallLevel ?? 'unknown'}
                className="flex items-center justify-between gap-2 rounded-md border border-slate-700/50 bg-slate-900/40 px-2 py-1.5 text-[10px]"
              >
                <span className="font-bold text-slate-300">
                  {group.townHallLevel === null ? 'Unknown TH' : `TH${group.townHallLevel}`}
                </span>
                <span className="text-right text-slate-400">
                  {group.xpPerBase === null
                    ? `${group.bases} base${group.bases === 1 ? '' : 's'} · cap unknown`
                    : `${group.bases} × up to ${group.xpPerBase} = ${group.xpUpperBound} XP`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
        Base XP is awarded the first time a base earns at least one star and varies by target strength; displayed values use maximum XP by Town Hall.
        {experience.basesWithoutKnownCap > 0 &&
          ` ${experience.basesWithoutKnownCap} starred base${experience.basesWithoutKnownCap === 1 ? '' : 's'} lack a published Town Hall cap and are excluded.`}
        {' '}Star milestones award 10 XP at 40% of possible stars and 25 more at 60%.
        {' '}
        <a
          href="https://clashofclans.fandom.com/wiki/Clan_Perks"
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200"
        >
          XP rules
        </a>
      </p>
    </section>
  )
}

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

function sortedMemberAttacks(member, limit) {
  return [...(member?.attacks || [])]
    .map((attack, index) => ({ attack, index }))
    .sort((a, b) => {
      const aOrder = Number(a.attack.order)
      const bOrder = Number(b.attack.order)
      if (Number.isFinite(aOrder) && Number.isFinite(bOrder)) return aOrder - bOrder
      return a.index - b.index
    })
    .slice(0, limit)
    .map(({ attack }) => attack)
}

function bestWarAttack(attacks) {
  return attacks.reduce((best, attack) =>
    !best ||
    (attack.stars ?? 0) > (best.stars ?? 0) ||
    ((attack.stars ?? 0) === (best.stars ?? 0) &&
      (attack.destructionPercentage ?? 0) > (best.destructionPercentage ?? 0))
      ? attack
      : best, null)
}

function mapAttacksByDefender(side) {
  const attacksByDefender = new Map()
  for (const attacker of side?.members || []) {
    for (const attack of attacker.attacks || []) {
      const defenderTag = normalizeWarTag(attack.defenderTag)
      if (!defenderTag) continue
      const attacks = attacksByDefender.get(defenderTag) || []
      attacks.push(attack)
      attacksByDefender.set(defenderTag, attacks)
    }
  }
  return attacksByDefender
}

function AttackStars({ count }) {
  const stars = Math.max(0, Math.min(3, Math.floor(Number(count) || 0)))
  return (
    <span aria-label={`${stars} of 3 stars`} className="whitespace-nowrap">
      <span className="text-[#ffc800]">{'★'.repeat(stars)}</span>
      <span className="text-slate-600">{'★'.repeat(3 - stars)}</span>
    </span>
  )
}

function MatchupMember({ member, attacksPerMember, isOurClan, targets, incomingAttacks = [] }) {
  if (!member) {
    return (
      <div className="war-roster-empty min-w-0 rounded-lg border border-dashed border-slate-800 px-2 py-2.5 text-center text-xs text-slate-600 sm:px-3">
        No member
      </div>
    )
  }

  const attacks = sortedMemberAttacks(member, attacksPerMember)
  const bestIncomingAttack = bestWarAttack(incomingAttacks)
  const slots = Array.from({ length: attacksPerMember }, (_, index) => attacks[index] || null)
  const wasThreeStarred = Number(bestIncomingAttack?.stars) >= 3

  return (
    <div className={`war-roster-member ${isOurClan ? '' : 'war-roster-opponent-member'} min-w-0 rounded-lg border px-2 py-2 sm:px-3 ${
      isOurClan
        ? 'border-[#ffc800]/20 bg-[#ffc800]/[0.04]'
        : 'border-slate-700/50 bg-[#0d121d]'
    }`}>
      <div className="flex min-w-0 items-center justify-between gap-1.5">
      <span className="flex min-w-0 items-center gap-1.5">
        {member.townhallLevel != null ? (
          <ItemIcon
            kind="townhall"
            level={member.townhallLevel}
            className="h-6 w-6"
          />
        ) : (
          <span className="shrink-0 text-[10px] text-slate-500">TH —</span>
        )}
        <span className="min-w-0 truncate text-xs font-semibold text-slate-100 sm:text-sm" title={member.name}>
          {member.name || 'Unknown'}
        </span>
        </span>
      <span className="shrink-0 font-mono text-[9px] text-slate-500">#{member.mapPosition ?? '—'}</span>
      </div>
    <div className="mt-1.5 grid grid-cols-1 gap-1 min-[480px]:grid-cols-2">
      {slots.map((attack, index) => {
        const target = attack ? targets.get(normalizeWarTag(attack.defenderTag)) : null
        const targetName = target?.name || attack?.defenderTag || ''
        return (
          <div key={index} className="war-roster-attack-slot min-w-0 rounded border border-slate-700/40 bg-slate-900/40 px-1.5 py-1">
            <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Attack {index + 1}</p>
            {attack ? (
              <>
                <p className="truncate text-[10px] font-semibold text-slate-200" title={targetName}>
                  {target ? `#${target.mapPosition ?? '—'} ${target.name || 'Unknown'}` : targetName}
                </p>
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <AttackStars count={attack.stars} />
                  <span className="shrink-0 text-slate-400">{attack.destructionPercentage ?? 0}%</span>
                </div>
              </>
            ) : (
              <p className="text-[10px] text-slate-500">No attack</p>
            )}
          </div>
        )
      })}
    </div>
    <div className={`war-roster-summary mt-1.5 flex min-w-0 items-center justify-between gap-1 rounded px-1.5 py-1 text-[9px] ${
      wasThreeStarred ? 'bg-emerald-500/10 text-emerald-300' : 'bg-slate-900/40 text-slate-400'
    }`}>
      <span className="truncate">{isOurClan ? 'Enemy best hit' : 'Our best hit'}</span>
      {bestIncomingAttack ? (
        <span className="flex shrink-0 items-center gap-1">
          <AttackStars count={bestIncomingAttack.stars} />
          <span>{bestIncomingAttack.destructionPercentage ?? 0}%</span>
          <strong>{wasThreeStarred ? '3-starred' : 'Not 3-starred'}</strong>
        </span>
      ) : (
        <span className="shrink-0">No incoming hits</span>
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
  const ourMembersByTag = new Map(ourMembers.map((member) => [normalizeWarTag(member.tag), member]))
  const opponentMembersByTag = new Map(opponentMembers.map((member) => [normalizeWarTag(member.tag), member]))
  const attacksAgainstOur = mapAttacksByDefender(them)
  const attacksAgainstThem = mapAttacksByDefender(us)

  return (
    <section className="war-roster-matchups overflow-hidden rounded-xl border-2 border-slate-700/60 bg-[#182030] shadow-md">
      <div className="war-roster-header border-b border-slate-700/60 px-3 py-3 sm:px-4">
        <h2 className="font-clash text-lg font-bold uppercase tracking-wide text-slate-100 sm:text-xl">
          War roster matchups
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Compare opponents by map position to plan mirror attacks.
        </p>
      </div>

      <div className="war-roster-teams grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-center gap-1 border-b border-slate-700/60 bg-[#0d121d] px-2 py-2 sm:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] sm:gap-2 sm:px-4">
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
            className={`war-roster-row grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-stretch gap-1 rounded-lg p-1 sm:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] sm:gap-2 sm:p-1.5 ${
              index % 2 ? 'bg-[#0f1523]/60' : ''
            }`}
          >
            <MatchupMember
              member={ourPositionMap.get(position)}
              attacksPerMember={attacksPerMember}
              isOurClan
              targets={opponentMembersByTag}
              incomingAttacks={attacksAgainstOur.get(normalizeWarTag(ourPositionMap.get(position)?.tag)) || []}
            />
            <span className="war-roster-position flex items-center justify-center font-mono text-[10px] font-bold text-slate-500 sm:text-xs">
              #{position}
            </span>
            <MatchupMember
              member={opponentPositionMap.get(position)}
              attacksPerMember={attacksPerMember}
              targets={ourMembersByTag}
              incomingAttacks={attacksAgainstThem.get(normalizeWarTag(opponentPositionMap.get(position)?.tag)) || []}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

export default function CurrentWar({ war, clanTag, snapshotAt }) {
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

  const isClanUs = normalizeWarTag(war.clan?.tag) === normalizeWarTag(clanTag)
  const us = isClanUs ? war.clan : war.opponent
  const them = isClanUs ? war.opponent : war.clan
  const attacksPerMember = war.attacksPerMember ?? 2
  const roster = us?.members || []
  const totalAttacks = roster.length * attacksPerMember
  const usedAttacks = roster.reduce((sum, member) => sum + (member.attacks?.length || 0), 0)
  const opponentMembers = them?.members || []
  const opponentAttacksUsed = opponentMembers.reduce(
    (sum, member) => sum + (member.attacks?.length || 0),
    0,
  )
  const opponentTotalAttacks = opponentMembers.length * attacksPerMember
  const remainingAttacks = Math.max(0, totalAttacks - usedAttacks)
  const yetToAttack = roster.filter((member) => !(member.attacks?.length)).length
  const attacksAgainstUs = mapAttacksByDefender(them)
  const attacksAgainstThem = mapAttacksByDefender(us)
  const bestStarsOnMember = (member, attacksByDefender) => Math.min(
    3,
    Math.max(0, Number(bestWarAttack(attacksByDefender.get(normalizeWarTag(member.tag)) || [])?.stars) || 0),
  )
  const enemyMembers = them?.members || []
  const enemyBasesTripled = enemyMembers.filter(
    (member) => bestStarsOnMember(member, attacksAgainstThem) === 3,
  ).length
  const ourBasesTripled = roster.filter(
    (member) => bestStarsOnMember(member, attacksAgainstUs) === 3,
  ).length
  const starsUnclaimed = enemyMembers.reduce(
    (total, member) => total + 3 - bestStarsOnMember(member, attacksAgainstThem),
    0,
  )
  const attackProgress = totalAttacks ? Math.min(100, (usedAttacks / totalAttacks) * 100) : 0
  const isWarEnded = war.state === 'warEnded'
  const ourWarWon =
    Number(us?.stars || 0) > Number(them?.stars || 0) ||
    (Number(us?.stars || 0) === Number(them?.stars || 0) &&
      Number(us?.destructionPercentage || 0) >
        Number(them?.destructionPercentage || 0))
  const warExperience = calculateWarExperience({
    attackingSide: us,
    defendingSide: them,
    stars: us?.stars,
    isWarEnded,
    won: ourWarWon,
  })
  const maxStars = Math.max(1, (war.teamSize || 0) * 3)
  const warStats = [
    {
      label: 'Stars',
      leftValue: us?.stars ?? 0,
      rightValue: them?.stars ?? 0,
      leftPercentage: ((us?.stars ?? 0) / maxStars) * 100,
      rightPercentage: ((them?.stars ?? 0) / maxStars) * 100,
    },
    {
      label: 'Destruction',
      leftValue: `${(us?.destructionPercentage ?? 0).toFixed(1)}%`,
      rightValue: `${(them?.destructionPercentage ?? 0).toFixed(1)}%`,
      leftPercentage: us?.destructionPercentage ?? 0,
      rightPercentage: them?.destructionPercentage ?? 0,
    },
    {
      label: 'Attacks',
      leftValue: `${usedAttacks}/${totalAttacks}`,
      rightValue: `${opponentAttacksUsed}/${opponentTotalAttacks}`,
      leftPercentage: totalAttacks ? (usedAttacks / totalAttacks) * 100 : 0,
      rightPercentage: opponentTotalAttacks
        ? (opponentAttacksUsed / opponentTotalAttacks) * 100
        : 0,
    },
  ]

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

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <WarProgressStat label="Attacks used" value={`${usedAttacks} / ${totalAttacks}`} />
          <WarProgressStat
            label={war.state === 'warEnded' ? 'Missed attacks' : 'Attacks remaining'}
            value={remainingAttacks}
          />
          <WarProgressStat
            label={war.state === 'preparation' ? 'Roster' : 'Not attacked'}
            value={war.state === 'preparation' ? roster.length : yetToAttack}
          />
          <WarProgressStat label="Enemy bases tripled" value={`${enemyBasesTripled} / ${enemyMembers.length}`} />
          <WarProgressStat label="Our bases tripled" value={`${ourBasesTripled} / ${roster.length}`} />
          <WarProgressStat label="Stars unclaimed" value={starsUnclaimed} />
        </div>
        <div className="mt-3" role="group" aria-label="War attack progress">
          <div className="mb-1 flex justify-between gap-2 text-[10px] text-slate-400">
            <span>Attacks used</span>
            <span>{Math.round(attackProgress)}%</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-slate-700/50"
            role="progressbar"
            aria-label="Clan attacks used"
            aria-valuemin={0}
            aria-valuemax={totalAttacks}
            aria-valuenow={usedAttacks}
          >
            <div className="h-full rounded-full bg-[#ffc800] transition-[width]" style={{ width: `${attackProgress}%` }} />
          </div>
        </div>

        <div className="mt-4">
          <WarExperienceSummary
            experience={warExperience}
            isWarEnded={isWarEnded}
            snapshotAt={snapshotAt}
          />
        </div>

        <div className="mt-3 grid grid-cols-1 items-stretch gap-2 sm:mt-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3">
          <SideCard side={us} accent attacksPerMember={attacksPerMember} />
          <div className="flex items-center justify-center py-0.5 font-clash text-lg font-extrabold text-slate-500 select-none sm:px-1 sm:text-2xl">
            VS
          </div>
          <SideCard side={them} attacksPerMember={attacksPerMember} />
        </div>

        <div className="mt-4">
          <WarStatsChart left={us} right={them} metrics={warStats} title="War stats" />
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
      <WarAttackPlanner
        key={makeRegularWarKey(war, clanTag)}
        warKey={makeRegularWarKey(war, clanTag)}
        ourClan={us}
        opponent={them}
        attacksPerMember={attacksPerMember}
      />
    </div>
  )
}

function normalizeWarTag(tag) {
  return String(tag || '').replace(/^#/, '').toUpperCase()
}

function WarAttackPlanner({ warKey, ourClan, opponent, attacksPerMember }) {
  const ourMembers = [...(ourClan?.members || [])].sort((a, b) => (a.mapPosition ?? 0) - (b.mapPosition ?? 0))
  const opponentMembers = [...(opponent?.members || [])].sort((a, b) => (a.mapPosition ?? 0) - (b.mapPosition ?? 0))
  const [assignments, setAssignments] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [form, setForm] = useState(() => ({
    attackerTag: ourMembers[0]?.tag || '',
    attackNumber: '1',
    targetTag: opponentMembers[0]?.tag || '',
    fallbackTag: '',
    note: '',
  }))

  useEffect(() => {
    try {
      setAssignments(readWarPlan(warKey))
    } catch (error) {
      setAssignments([])
      toastError(error.message || 'Could not load the saved local war plan.', 'War plan unavailable')
    } finally {
      setLoaded(true)
    }
  }, [warKey])

  function persist(nextAssignments, successMessage) {
    try {
      saveWarPlan(warKey, nextAssignments)
      setAssignments(nextAssignments)
      if (successMessage) toastSuccess(successMessage, 'War plan saved')
      return true
    } catch (error) {
      toastError(error.message || 'Could not save this war plan in browser storage.', 'War plan save failed')
      return false
    }
  }

  function addAssignment() {
    const attacker = ourMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(form.attackerTag))
    const target = opponentMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(form.targetTag))
    const fallback = opponentMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(form.fallbackTag))
    const attackNumber = Number(form.attackNumber)
    if (!attacker || !target || !Number.isInteger(attackNumber) || attackNumber < 1 || attackNumber > attacksPerMember) {
      toastError('Choose a valid attacker, attack number, and target.', 'Assignment incomplete')
      return
    }
    const assignment = {
      attackerTag: attacker.tag,
      attackerName: attacker.name || 'Unknown',
      attackNumber,
      targetTag: target.tag,
      targetName: target.name || 'Unknown',
      targetPosition: target.mapPosition ?? null,
      fallbackTag: fallback?.tag || '',
      fallbackName: fallback?.name || '',
      note: form.note.trim(),
    }
    const next = [
      ...assignments.filter((entry) =>
        normalizeWarTag(entry.attackerTag) !== normalizeWarTag(assignment.attackerTag) ||
        Number(entry.attackNumber) !== attackNumber,
      ),
      assignment,
    ].sort((a, b) =>
      Number(a.attackNumber) - Number(b.attackNumber) ||
      Number(ourMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(a.attackerTag))?.mapPosition || 0) -
        Number(ourMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(b.attackerTag))?.mapPosition || 0),
    )
    if (persist(next, 'Attack assignment saved in this browser.')) {
      setForm((current) => ({ ...current, note: '' }))
    }
  }

  function downloadPlan() {
    try {
      const backup = makeWarPlanBackup(warKey, assignments)
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `clash-forge-war-plan-${warKey.replace(/[^a-z0-9-]/gi, '-')}.json`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      toastSuccess('War plan downloaded. Share the JSON file with your clanmates.', 'Plan exported')
    } catch (error) {
      toastError(error.message || 'Could not create a war plan download.', 'Plan export failed')
    }
  }

  async function importPlan(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const imported = parseWarPlanBackup(await file.text(), warKey)
      if (assignments.length) {
        const result = await Swal.fire({
          title: 'Replace this local war plan?',
          text: 'Imported assignments will replace the plan saved in this browser for this war.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Replace plan',
          cancelButtonText: 'Cancel',
          confirmButtonColor: '#2a77f4',
          background: 'var(--surface-strong)',
          color: 'var(--text)',
          reverseButtons: true,
        })
        if (!result.isConfirmed) return
      }
      persist(imported, 'Shared war plan imported into this browser.')
    } catch (error) {
      toastError(error.message || 'Could not import the selected war plan.', 'Plan import failed')
    } finally {
      event.target.value = ''
    }
  }

  return (
    <section className="rounded-xl border-2 border-slate-700/60 bg-[#182030] p-4 shadow-md sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-clash text-xl font-bold uppercase tracking-wide text-slate-100 sm:text-2xl">Local Attack Plan</h2>
          <p className="mt-1 text-xs text-slate-400">Assignments and notes are stored only in this browser. Export a JSON file to share them.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={downloadPlan} disabled={!assignments.length} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold uppercase text-slate-300 hover:bg-slate-800 disabled:opacity-40">Export Plan</button>
          <label className="cursor-pointer rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold uppercase text-slate-300 hover:bg-slate-800">
            Import Plan
            <input type="file" accept=".json,application/json" className="sr-only" onChange={importPlan} />
          </label>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_.7fr_1.2fr_1.2fr_1.5fr_auto]">
        <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Attacker
          <select value={form.attackerTag} onChange={(event) => setForm((current) => ({ ...current, attackerTag: event.target.value }))} className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-2 py-2 text-xs text-slate-100">
            <option value="">Select</option>
            {ourMembers.map((member) => <option key={member.tag} value={member.tag}>#{member.mapPosition} {member.name}</option>)}
          </select>
        </label>
        <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Attack
          <select value={form.attackNumber} onChange={(event) => setForm((current) => ({ ...current, attackNumber: event.target.value }))} className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-2 py-2 text-xs text-slate-100">
            {Array.from({ length: attacksPerMember }, (_, index) => index + 1).map((number) => <option key={number} value={number}>#{number}</option>)}
          </select>
        </label>
        <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Target
          <select value={form.targetTag} onChange={(event) => setForm((current) => ({ ...current, targetTag: event.target.value }))} className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-2 py-2 text-xs text-slate-100">
            <option value="">Select</option>
            {opponentMembers.map((member) => <option key={member.tag} value={member.tag}>#{member.mapPosition} {member.name} · TH{member.townhallLevel ?? '—'}</option>)}
          </select>
        </label>
        <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Fallback
          <select value={form.fallbackTag} onChange={(event) => setForm((current) => ({ ...current, fallbackTag: event.target.value }))} className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-2 py-2 text-xs text-slate-100">
            <option value="">None</option>
            {opponentMembers.map((member) => <option key={member.tag} value={member.tag}>#{member.mapPosition} {member.name}</option>)}
          </select>
        </label>
        <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Notes
          <input value={form.note} maxLength={300} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))} placeholder="Strategy or reminder" className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0f141e] px-2 py-2 text-xs text-slate-100" />
        </label>
        <button type="button" disabled={!loaded || !ourMembers.length || !opponentMembers.length} onClick={addAssignment} className="self-end rounded-lg bg-[#ffc800] px-4 py-2 text-xs font-black uppercase text-slate-950 disabled:opacity-50">Save Target</button>
      </div>

      {assignments.length === 0 && <p className="mt-4 rounded-lg border border-dashed border-slate-700 p-4 text-center text-sm text-slate-400">{loaded ? 'No attack assignments saved for this war.' : 'Loading local plan…'}</p>}
      {assignments.length > 0 && (
        <div className="mt-4 space-y-2">
          {assignments.map((assignment) => {
            const attacker = ourMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(assignment.attackerTag))
            const target = opponentMembers.find((member) => normalizeWarTag(member.tag) === normalizeWarTag(assignment.targetTag))
            const actualAttack = attacker?.attacks?.[Number(assignment.attackNumber) - 1]
            const hitAssignedTarget = actualAttack &&
              normalizeWarTag(actualAttack.defenderTag) === normalizeWarTag(assignment.targetTag)
            return (
              <div key={`${assignment.attackerTag}-${assignment.attackNumber}`} className="grid gap-2 rounded-lg border border-slate-700/50 bg-[#0d121d] p-3 sm:grid-cols-[1fr_auto_1fr_1fr_auto] sm:items-center">
                <span className="text-sm font-semibold text-slate-100">#{attacker?.mapPosition ?? '—'} {assignment.attackerName} · Attack {assignment.attackNumber}</span>
                <span className="text-xs font-bold text-slate-500">→</span>
                <span className="text-sm text-slate-200">#{target?.mapPosition ?? assignment.targetPosition ?? '—'} {assignment.targetName} {target?.townhallLevel ? `· TH${target.townhallLevel}` : ''}</span>
                <span className={`text-xs font-semibold ${actualAttack ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {actualAttack
                    ? `${hitAssignedTarget ? 'Target hit' : 'Attack used elsewhere'} · ${actualAttack.stars ?? 0}★ · ${actualAttack.destructionPercentage ?? 0}%`
                    : 'Planned'}
                  {assignment.fallbackName && <span className="block font-normal text-slate-400">Fallback: {assignment.fallbackName}</span>}
                  {assignment.note && <span className="block font-normal text-slate-400">{assignment.note}</span>}
                </span>
                <button type="button" onClick={() => persist(assignments.filter((entry) => entry !== assignment), 'Assignment removed.')} className="justify-self-start rounded border border-red-500/30 px-2 py-1 text-[10px] font-bold uppercase text-red-300">Remove</button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

function WarProgressStat({ label, value }) {
  return <div className="rounded-lg border border-slate-700/40 bg-slate-900/30 px-3 py-2">
    <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
    <p className="mt-0.5 font-clash text-lg text-slate-100">{value}</p>
  </div>
}
