import { Link } from "react-router-dom";
import StatPanel from "./StatPanel.jsx";
import ItemIcon from "./ItemIcon.jsx";
import ExperienceBadge from "./ExperienceBadge.jsx";
import { formatNumber, roleLabel } from "../utils/format.js";

const WAR_PREF_LABEL = { in: "Opted in", out: "Opted out" };

function StatIcon({ name }) {
  const paths = {
    trophy: <><path d="M7 3h6v4a3 3 0 0 1-6 0V3Z" /><path d="M7 5H4v2a3 3 0 0 0 3 3m6-5h3v2a3 3 0 0 1-3 3m-3 0v4m-3 2h6m-5-2h4" /></>,
    star: <path d="m10 2 2.4 5 5.5.8-4 3.9.9 5.5-4.8-2.6-4.8 2.6.9-5.5-4-3.9 5.5-.8L10 2Z" />,
    sword: <><path d="m4 16 9-9m-2-2 2-2 4 4-2 2m-5-1 4 4m-8 1-2 2 2 2 2-2" /><path d="m12 4 4 4" /></>,
    shield: <path d="M10 2 17 5v5c0 4-3 6.5-7 8-4-1.5-7-4-7-8V5l7-3Z" />,
    donation: <><path d="M10 16V4m-4 4 4-4 4 4" /><path d="M4 13v4h12v-4" /></>,
    builder: <><path d="m4 14 8-8m-5 5 4 4m1-11 2-2 4 4-2 2M3 16l2 2 2-2" /></>,
    capital: <><path d="m10 2 7 4v8l-7 4-7-4V6l7-4Z" /><path d="m7 10 2 2 4-4" /></>,
    league: <><path d="M10 2 12.5 7l5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8L10 2Z" /><path d="M7 20h6" /></>,
    builderLeague: <><path d="m10 2 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8L10 2Z" /><path d="M4 20h12" /></>
  }

  return (
    <svg
      viewBox="0 0 20 20"
      className="h-5 w-5 text-amber-400"
      fill={name === 'star' || name === 'trophy' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

export default function PlayerHeader({ player }) {
  return (
    <div className="bg-[#182030] border-2 border-slate-700/50 rounded-2xl p-3 sm:p-6 shadow-xl">
      <div className="flex flex-row items-start gap-3 sm:items-center sm:gap-5">
        <div className="w-14 h-14 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center">
          <ItemIcon
            kind="townhall"
            level={player.townHallLevel}
            className="w-full h-full object-contain drop-shadow-md"
          />
        </div>

        {/* Player Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-clash text-3xl sm:text-4xl font-extrabold text-white leading-none tracking-wide drop-shadow-sm">
              {player.name}
            </h1>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] font-medium">
            <span className="font-mono tracking-wider text-slate-400">
              {player.tag}
            </span>
            <Link
              to={`/compare?a=${encodeURIComponent(String(player.tag || "").replace(/^#/, ""))}`}
              className="font-bold uppercase tracking-wide text-[#ffc800] transition-colors hover:underline">
              Compare player
            </Link>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
            {player.clan && (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                {player.clan.badgeUrls?.small && (
                  <img
                    src={player.clan.badgeUrls.small}
                    alt=""
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                )}
                <Link
                  to={`/clan/${encodeURIComponent(player.clan.tag.replace("#", ""))}`}
                  className="min-w-0 truncate font-bold text-[#ffc800] transition-colors hover:text-yellow-300">
                  {player.clan.name}
                </Link>
                <span className="shrink-0 text-slate-400">
                  · {roleLabel(player.role)}
                </span>
              </span>
            )}

            {player.warPreference && (
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide ${
                  player.warPreference === "in"
                    ? "text-emerald-400"
                    : "text-rose-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    player.warPreference === "in"
                      ? "bg-emerald-400"
                      : "bg-rose-400"
                  }`}
                />
                War: {WAR_PREF_LABEL[player.warPreference] || player.warPreference}
              </span>
            )}
          </div>

          <div className="mt-2 flex min-w-0 items-center gap-2.5">
            <ExperienceBadge
              level={player.expLevel}
              className="h-12 w-12 shrink-0"
              textClassName="text-lg"
            />
            {player.labels?.length > 0 && (
              <div
                role="list"
                className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1"
                aria-label="Player labels"
              >
                {player.labels.map((label) => (
                  <span
                    key={label.id}
                    role="listitem"
                    className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400"
                  >
                    {label.iconUrls?.small && (
                      <img
                        src={label.iconUrls.small}
                        alt=""
                        className="h-3.5 w-3.5 object-contain"
                      />
                    )}
                    {label.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Home village stats */}
      <div className="mt-4 sm:mt-6">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Home Village Stats
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          <StatPanel
            label="Trophies"
            value={formatNumber(player.trophies)}
            accent
            icon={<StatIcon name="trophy" />}
          />
          <StatPanel
            label="Best trophies"
            value={formatNumber(player.bestTrophies)}
            icon={<StatIcon name="trophy" />}
          />
          <StatPanel
            label="War stars"
            value={formatNumber(player.warStars)}
            icon={<StatIcon name="star" />}
          />
          <StatPanel
            label="Attack wins"
            value={formatNumber(player.attackWins)}
            icon={<StatIcon name="sword" />}
          />
          <StatPanel
            label="Defense wins"
            value={formatNumber(player.defenseWins)}
            icon={<StatIcon name="shield" />}
          />
          <StatPanel
            label="Donations sent / received"
            value={`${formatNumber(player.donations)} / ${formatNumber(player.donationsReceived)}`}
            icon={<StatIcon name="donation" />}
          />
        </div>
      </div>

      {/* Builder base + clan capital stats */}
      <div className="mt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Builder Base & Capital
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          <StatPanel
            label="Builder hall level"
            value={player.builderHallLevel ?? "—"}
            icon={<StatIcon name="builder" />}
          />
          <StatPanel
            label="Builder trophies"
            value={formatNumber(player.builderBaseTrophies)}
            icon={<StatIcon name="builder" />}
          />
          <StatPanel
            label="Best builder trophies"
            value={formatNumber(player.bestBuilderBaseTrophies)}
            icon={<StatIcon name="builder" />}
          />
          <StatPanel
            label="Builder base league"
            value={player.builderBaseLeague?.name || "—"}
            icon={<StatIcon name="builderLeague" />}
          />
          <StatPanel
            label="Multiplayer league tier"
            value={player.leagueTier?.name || "—"}
            icon={player.leagueTier?.iconUrls?.small || player.leagueTier?.iconUrls?.large
              ? <img src={player.leagueTier.iconUrls.small || player.leagueTier.iconUrls.large} alt="" className="h-5 w-5 object-contain" />
              : <StatIcon name="league" />}
          />
          <StatPanel
            label="Capital gold contributed"
            value={formatNumber(player.clanCapitalContributions)}
            icon={<StatIcon name="capital" />}
          />
        </div>
      </div>
    </div>
  );
}
