import { useState } from 'react'
import StatPanel from './StatPanel.jsx'
import ItemIcon from './ItemIcon.jsx'
import { formatNumber } from '../utils/format.js'

const CLASH_ASSET_BASE = 'https://assets.clashk.ing'

function ClanStatIcon({ path }) {
  return <img src={`${CLASH_ASSET_BASE}${path}`} alt="" className="h-5 w-5 object-contain" loading="lazy" />
}

export default function ClanHeader({ clan }) {
  const [expandedDescriptionTag, setExpandedDescriptionTag] = useState(null)
  const badge = clan.badgeUrls?.medium
  const description = typeof clan.description === 'string' ? clan.description.trim() : ''
  const descriptionHasMore =
    description.length > 100 || description.split(/\r?\n/).length > 2
  const descriptionExpanded = expandedDescriptionTag === clan.tag
  const countryCode = typeof clan.location?.countryCode === 'string' &&
    /^[a-z]{2}$/i.test(clan.location.countryCode)
    ? clan.location.countryCode.toLowerCase()
    : null
  const details = [
    {
      label: 'Recruitment',
      value: clan.type === 'inviteOnly' ? 'Invite only' : clan.type === 'closed' ? 'Closed' : 'Open'
    },
    {
      label: 'Location',
      value: clan.location?.name || null,
      flag: countryCode
    },
    { label: 'War frequency', value: clan.warFrequency?.toLowerCase() || null },
    { label: 'War log', value: clan.isWarLogPublic ? 'Public' : 'Private' },
    { label: 'Family friendly', value: clan.isFamilyFriendly ? 'Yes' : null },
    { label: 'Chat language', value: clan.chatLanguage?.name || null }
  ].filter((detail) => detail.value)

  return (
    <div className="clan-header-card bg-[#182030] border-2 border-slate-700/50 rounded-2xl p-3 sm:p-6 shadow-xl">
      <div className="flex items-center gap-3 sm:gap-6">
        {badge ? (
          <img src={badge} alt="" className="h-14 w-14 shrink-0 object-contain drop-shadow-md sm:h-24 sm:w-24" />
        ) : (
          <div className="h-14 w-14 shrink-0 rounded-xl border border-slate-700/50 bg-[#0f141e] sm:h-24 sm:w-24" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-clash text-2xl uppercase tracking-wider text-white drop-shadow-sm sm:text-4xl">
              {clan.name}
            </h1>
            <span className="font-mono text-[10px] font-semibold tracking-wide text-slate-400 sm:text-sm">
              {clan.tag}
            </span>
          </div>
          <div className="mt-2">
            <p
              className={`text-xs leading-relaxed text-slate-300 sm:text-sm ${
                descriptionHasMore && !descriptionExpanded ? 'line-clamp-2 sm:line-clamp-none' : ''
              }`}
            >
              {description || 'No description set.'}
            </p>
            {descriptionHasMore && (
              <button
                type="button"
                aria-expanded={descriptionExpanded}
                onClick={() => setExpandedDescriptionTag(descriptionExpanded ? null : clan.tag)}
                className="mt-1 text-[10px] font-bold text-slate-400 hover:text-slate-200 sm:hidden"
              >
                {descriptionExpanded ? 'Show less' : 'Read full description'}
              </button>
            )}
          </div>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 lg:grid-cols-6">
        {details.map(({ label, value, flag }) => (
          <div key={label} className="min-w-0">
            <dt className="text-[9px] font-bold uppercase tracking-wide text-slate-500">{label}</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 break-words text-xs font-medium text-slate-300">
              <span>{value}</span>
              {flag && (
                <img
                  src={`${CLASH_ASSET_BASE}/country-flags/${flag}.png`}
                  alt={`${clan.location.name} flag`}
                  title={clan.location.name}
                  className="h-3.5 w-5 shrink-0 rounded-sm object-cover"
                  loading="lazy"
                />
              )}
            </dd>
          </div>
        ))}
      </dl>

      {clan.labels?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" role="list" aria-label="Clan labels">
          {clan.labels.map((label) => (
            <span key={label.id} role="listitem" className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              {label.iconUrls?.small && (
                <img src={label.iconUrls.small} alt="" className="h-3.5 w-3.5 object-contain" />
              )}
              {label.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 sm:mt-6">
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Clan stats</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          <StatPanel label="Members" value={`${clan.members}/50`} accent icon={<ClanStatIcon path="/buildings/home-village/clan_castle/level_1.webp" />} />
          <StatPanel label="Clan level" value={clan.clanLevel} icon={<ClanStatIcon path="/icons/Icon_HV_Clan_Games_Medal.png" />} />
          <StatPanel label="Clan points" value={formatNumber(clan.clanPoints)} icon={<ClanStatIcon path="/icons/Icon_HV_Trophy.png" />} />
          <StatPanel label="Builder base points" value={formatNumber(clan.clanBuilderBasePoints)} icon={<ClanStatIcon path="/bot/icons/versus_trophy.png" />} />
          <StatPanel label="Capital points" value={formatNumber(clan.clanCapitalPoints)} icon={<ClanStatIcon path="/icons/Icon_CC_Resource_Capital_Trophy.png" />} />
          <StatPanel label="Capital league" value={clan.capitalLeague?.name || '—'} icon={<ClanStatIcon path="/icons/Icon_CC_Resource_Capital_Trophy.png" />} />
        </div>
      </div>

      <div className="mt-4 sm:mt-5">
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">War stats</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          <StatPanel label="War league" value={clan.warLeague?.name?.replace('War League', '').trim() || '—'} icon={<ClanStatIcon path="/icons/Icon_HV_Clan_War.png" />} />
          <StatPanel label="War win streak" value={clan.warWinStreak ?? '—'} icon={<ClanStatIcon path="/icons/Icon_HV_Clan_War.png" />} />
          <StatPanel
            label="War record (W-L-T)"
            value={`${clan.warWins ?? 0}-${clan.warLosses ?? 0}-${clan.warTies ?? 0}`}
            icon={<ClanStatIcon path="/icons/Icon_HV_Clan_War.png" />}
          />
          <StatPanel label="Required trophies" value={formatNumber(clan.requiredTrophies)} icon={<ClanStatIcon path="/icons/Icon_HV_Trophy.png" />} />
          <StatPanel label="Req. builder trophies" value={formatNumber(clan.requiredBuilderBaseTrophies)} icon={<ClanStatIcon path="/bot/icons/versus_trophy.png" />} />
          <StatPanel label="Req. town hall" value={clan.requiredTownhallLevel ?? '—'} icon={<ItemIcon kind="townhall" level={clan.requiredTownhallLevel} className="h-5 w-5" />} />
        </div>
      </div>
    </div>
  )
}