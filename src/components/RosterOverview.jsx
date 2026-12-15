import ItemIcon from './ItemIcon.jsx'
import { formatNumber } from '../utils/format.js'

function Distribution({ title, rows, members, townHall = false }) {
  if (!members.length) return null

  return (
    <div className="rounded-xl border border-slate-700/40 bg-slate-900/20 p-4">
      <h3 className="font-clash text-base font-bold uppercase tracking-wide text-slate-100">{title}</h3>
      <div className="mt-3 space-y-2.5">
        {rows.map((row) => {
          const percentage = (row.count / members.length) * 100
          return (
            <div key={row.label} className="flex items-center gap-2">
              {townHall && row.level ? (
                <ItemIcon kind="townhall" level={row.level} className="h-6 w-6 shrink-0" />
              ) : !townHall && row.icon ? (
                <img src={row.icon} alt="" className="h-6 w-6 shrink-0 object-contain" loading="lazy" />
              ) : (
                <span className="h-6 w-6 shrink-0" aria-hidden="true" />
              )}
              <span className="w-24 shrink-0 truncate text-xs text-slate-300">{row.label}</span>
              <div
                className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-700/50"
                role="meter"
                aria-label={`${row.label} members`}
                aria-valuemin={0}
                aria-valuemax={members.length}
                aria-valuenow={row.count}
              >
                <div className="h-full rounded-full bg-[#ffc800]" style={{ width: `${percentage}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right text-xs font-semibold text-slate-300">
                {row.count} <span className="text-slate-500">({Math.round(percentage)}%)</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DonationList({ title, members, emptyMessage, showDeficit = false }) {
  return (
    <div className="rounded-xl border border-slate-700/40 bg-slate-900/20 p-4">
      <h3 className="font-clash text-base font-bold uppercase tracking-wide text-slate-100">{title}</h3>
      {members.length ? (
        <ol className="mt-3 space-y-2">
          {members.map((member, index) => {
            const net = Number(member.donations || 0) - Number(member.donationsReceived || 0)
            return (
              <li key={member.tag || `${member.name}-${index}`} className="flex items-center justify-between gap-3 text-xs">
                <span className="min-w-0 truncate text-slate-300">
                  <span className="mr-2 text-slate-500">{index + 1}.</span>
                  {member.name || member.tag || 'Unknown'}
                </span>
                <span className="shrink-0 text-right text-slate-400">
                  {showDeficit
                    ? `${formatNumber(member.donationsReceived)} received · `
                    : `${formatNumber(member.donations)} donated · `}
                  <strong className={showDeficit ? 'text-amber-300' : 'text-emerald-300'}>
                    {showDeficit ? `${formatNumber(Math.abs(net))} deficit` : `+${formatNumber(net)} net`}
                  </strong>
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="mt-3 text-xs text-slate-400">{emptyMessage}</p>
      )}
    </div>
  )
}

export default function RosterOverview({ members = [] }) {
  if (!members.length) return null

  const townHallCounts = new Map()
  const leagueCounts = new Map()
  members.forEach((member) => {
    const level = Number(member.townHallLevel)
    const townHallKey = Number.isFinite(level) && level > 0 ? level : null
    townHallCounts.set(townHallKey, (townHallCounts.get(townHallKey) || 0) + 1)

    const leagueName = member.leagueTier?.name || 'Unranked'
    const league = leagueCounts.get(leagueName) || { count: 0, icon: null }
    league.count += 1
    league.icon ||= member.leagueTier?.iconUrls?.small || member.leagueTier?.iconUrls?.large || null
    leagueCounts.set(leagueName, league)
  })

  const townHallRows = [...townHallCounts.entries()]
    .map(([level, count]) => ({ level, count, label: level ? `Town Hall ${level}` : 'Unknown' }))
    .sort((a, b) => (b.level || 0) - (a.level || 0))
  const leagueRows = [...leagueCounts.entries()]
    .map(([label, league]) => ({ label, ...league }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  const donationLeaders = [...members]
    .sort((a, b) => Number(b.donations || 0) - Number(a.donations || 0))
    .slice(0, 5)
  const donationDeficits = members
    .filter((member) => Number(member.donationsReceived || 0) > Number(member.donations || 0))
    .sort((a, b) =>
      (Number(a.donations || 0) - Number(a.donationsReceived || 0)) -
      (Number(b.donations || 0) - Number(b.donationsReceived || 0)),
    )
    .slice(0, 5)

  return (
    <section className="rounded-2xl border border-slate-700/50 bg-[#182030] p-4 shadow-md sm:p-5">
      <div className="mb-4">
        <h2 className="font-clash text-xl uppercase tracking-wide text-slate-100">Roster overview</h2>
        <p className="mt-1 text-xs text-slate-400">
          Current member distribution and donation activity · {members.length} members
        </p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Distribution title="Town Hall distribution" rows={townHallRows} members={members} townHall />
        <Distribution title="League distribution" rows={leagueRows} members={members} />
        <DonationList
          title="Donation leaders"
          members={donationLeaders}
          emptyMessage="No donation data is available yet."
        />
        <DonationList
          title="Donation deficits"
          members={donationDeficits}
          emptyMessage="No members currently have more received than donated."
          showDeficit
        />
      </div>
    </section>
  )
}
