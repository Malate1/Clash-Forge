import { Link } from 'react-router-dom'
import ExperienceBadge from './ExperienceBadge.jsx'
import ItemIcon from './ItemIcon.jsx'
import armyMaxLevels from '../utils/armyMaxLevels.json'
import { formatNumber } from '../utils/format.js'
import { getPlayerProgress } from '../utils/playerProgress.js'

const CATEGORY_COLORS = {
  Heroes: 'bg-amber-400',
  Troops: 'bg-sky-400',
  Spells: 'bg-violet-400',
  'Siege Machines': 'bg-cyan-400',
  Pets: 'bg-fuchsia-400',
  Equipment: 'bg-orange-400',
}

function PlayerClan({ clan }) {
  if (!clan?.name) return <span className="text-[10px] text-slate-500">No clan</span>

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {(clan.badgeUrls?.small || clan.badgeUrls?.medium) && (
        <img
          src={clan.badgeUrls.small || clan.badgeUrls.medium}
          alt=""
          className="h-4 w-4 shrink-0 object-contain"
        />
      )}
      {clan.tag ? (
        <Link
          to={`/clan/${encodeURIComponent(clan.tag.replace(/^#/, ''))}`}
          className="truncate text-[10px] font-semibold text-slate-300 hover:text-[#ffc800] focus-ring"
        >
          {clan.name}
        </Link>
      ) : (
        <span className="truncate text-[10px] font-semibold text-slate-300">{clan.name}</span>
      )}
    </span>
  )
}

export default function PlayerProgressCard({ player, side }) {
  const progress = getPlayerProgress(player, armyMaxLevels)

  return (
    <article className="player-progress-card overflow-hidden rounded-2xl border border-slate-700/60 bg-gradient-to-br from-[#1a2435] to-[#101722] p-4 shadow-lg sm:p-5">
      <header className="flex min-w-0 items-center gap-3">
        <ItemIcon
          kind="townhall"
          level={player.townHallLevel}
          className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#ffc800]">{side}</p>
          <h2 className="truncate font-clash text-lg uppercase tracking-wide text-white sm:text-xl">
            {player.name}
          </h2>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-[10px] text-slate-500">{player.tag}</span>
            <PlayerClan clan={player.clan} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ExperienceBadge
            level={player.expLevel}
            className="h-9 w-9 sm:h-10 sm:w-10"
            textClassName="text-[10px] sm:text-xs"
          />
          {player.trophies != null && (
            <div className="hidden text-right sm:block">
              <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Trophies</p>
              <p className="font-clash text-sm text-slate-200">{formatNumber(player.trophies)}</p>
            </div>
          )}
        </div>
      </header>

      <div className="player-progress-summary mt-4 rounded-xl border border-slate-700/40 bg-black/15 p-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Tracked level completion
            </p>
            <p className="mt-0.5 font-clash text-3xl leading-none text-white sm:text-4xl">
              {progress.overallPercentage === null ? '—' : `${progress.overallPercentage}%`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-slate-200">
              {formatNumber(progress.remainingLevels)} levels to max
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {progress.maxedCount}/{progress.itemCount} tracked items maxed
            </p>
          </div>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"
          role="progressbar"
          aria-label={`${player.name} tracked level completion`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.overallPercentage ?? 0}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300 transition-[width]"
            style={{ width: `${progress.overallPercentage ?? 0}%` }}
          />
        </div>
      </div>

      {progress.heroes.length > 0 && (
        <section className="mt-4">
          <h3 className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">Heroes</h3>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {progress.heroes.map((hero) => (
              <div
                key={hero.id}
                title={`${hero.name} · Level ${hero.level}/${hero.maxLevel}`}
                className="player-progress-hero flex min-w-0 flex-col items-center rounded-lg border border-slate-700/30 bg-black/10 px-1.5 py-2"
              >
                <ItemIcon kind="hero" name={hero.name} className="h-8 w-8 object-contain" />
                <span className="mt-1 w-full truncate text-center text-[9px] font-semibold text-slate-300">
                  {hero.level}/{hero.maxLevel}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {progress.categories.length > 0 ? (
        <section className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {progress.categories.map((category) => (
            <div
              key={category.name}
              title={category.name}
              className="player-progress-category min-w-0 rounded-lg border border-slate-700/35 bg-black/10 p-2.5"
            >
              <div className="flex items-center gap-1.5">
                {category.items[0] && (
                  <ItemIcon
                    kind={category.items[0].kind}
                    name={category.items[0].name}
                    village={category.items[0].village}
                    className="h-5 w-5 shrink-0"
                  />
                )}
                <span className="min-w-0 flex-1 truncate text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  {category.name === 'Siege Machines'
                    ? <><span className="sm:hidden">Siege</span><span className="hidden sm:inline">{category.name}</span></>
                    : category.name === 'Equipment'
                      ? <><span className="sm:hidden">Equip.</span><span className="hidden sm:inline">{category.name}</span></>
                      : category.name}
                </span>
                <span className="font-clash text-xs text-slate-100">{category.percentage}%</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${CATEGORY_COLORS[category.name]}`}
                  style={{ width: `${category.percentage}%` }}
                />
              </div>
              <p className="mt-1 text-[9px] text-slate-500">
                {category.remainingLevels} levels · {category.itemCount} items
              </p>
            </div>
          ))}
        </section>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-slate-700/50 p-3 text-xs text-slate-400">
          Item level data is not available to calculate progression for this profile.
        </p>
      )}
      <p className="player-progress-footnote mt-3 text-[9px] leading-relaxed text-slate-600">
        Progress is calculated from troop, hero, spell, pet, siege machine, and equipment levels available in the profile.
      </p>
    </article>
  )
}
