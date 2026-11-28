import { Link } from "react-router-dom";
import StatPanel from "./StatPanel.jsx";
import ItemIcon from "./ItemIcon.jsx";
import ExperienceBadge from "./ExperienceBadge.jsx";
import { formatNumber, roleLabel } from "../utils/format.js";
import {
  getTotalExperienceAtLevel,
  MAX_EXPERIENCE_LEVEL,
} from "../utils/experience.js";

const WAR_PREF_LABEL = { in: "Opted in", out: "Opted out" };

export default function PlayerHeader({ player }) {
  const experienceLevel = Number(player.expLevel);
  const currentExperience = getTotalExperienceAtLevel(experienceLevel);
  const maximumExperience = getTotalExperienceAtLevel(MAX_EXPERIENCE_LEVEL);
  const experienceProgress =
    currentExperience === null
      ? 0
      : Math.round((currentExperience / maximumExperience) * 100);
  const formattedExperience =
    currentExperience === null ? "—" : formatNumber(currentExperience);

  return (
    <div className="bg-[#182030] border-2 border-slate-700/50 rounded-2xl p-3 sm:p-6 shadow-xl">
      <div className="flex flex-row items-start gap-3 sm:items-center sm:gap-5">
        {/* Town Hall Image Banner */}
        {/* Town Hall Image Banner */}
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
            <span className="text-slate-400 font-mono text-xs tracking-wider">
              {player.tag}
            </span>
            <Link
              to={`/compare?a=${encodeURIComponent(String(player.tag || "").replace(/^#/, ""))}`}
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#ffc800] transition-colors hover:bg-slate-800">
              Compare player
            </Link>
          </div>

          <div className="mt-2 text-sm text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
            {player.clan && (
              <>
                <span className="text-slate-600">·</span>
                <div className="inline-flex items-center gap-1.5 bg-[#0f141e] px-2.5 py-0.5 rounded-lg border border-slate-700/60">
                  {player.clan.badgeUrls?.small && (
                    <img
                      src={player.clan.badgeUrls.small}
                      alt=""
                      className="w-4 h-4 object-contain"
                    />
                  )}
                  <Link
                    to={`/clan/${encodeURIComponent(player.clan.tag.replace("#", ""))}`}
                    className="text-[#ffc800] hover:text-yellow-300 font-bold transition-colors">
                    {player.clan.name}
                  </Link>
                  <span className="text-slate-400 text-xs">
                    ({roleLabel(player.role)})
                  </span>
                </div>
              </>
            )}

            {player.warPreference && (
              <>
                <span className="text-slate-600">·</span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider ${
                    player.warPreference === "in"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                  }`}>
                  War:{" "}
                  {WAR_PREF_LABEL[player.warPreference] || player.warPreference}
                </span>
              </>
            )}
          </div>

          <div className="mt-3 flex w-full max-w-sm items-center gap-2.5">
            <ExperienceBadge
              level={player.expLevel}
              className="h-16 w-16 shrink-0"
              textClassName="text-xl"
            />
                {/* <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold uppercase tracking-wide text-slate-300">
                        XP Level
                        </span>
                        <span className="font-clash text-sm text-slate-100">
                        {player.expLevel == null
                        ? "—"
                        : formatNumber(player.expLevel)}
                        </span>
                </div>
                <div
                        role="progressbar"
                        aria-label="Overall XP level progress"
                        aria-valuemin={0}
                        aria-valuemax={maximumExperience}
                        aria-valuenow={currentExperience ?? 0}
                        className="h-3 overflow-hidden rounded-full border border-slate-700 bg-slate-800 shadow-inner"
                        title={`Estimated total XP at level ${player.expLevel}: ${formattedExperience}`}>
                        <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-[width]"
                        style={{ width: `${experienceProgress}%` }}
                        />
                </div>
                <p className="mt-1 text-[10px] text-slate-500">
                        {formattedExperience} XP at level start · {experienceProgress}%
                        of level-500 total
                        {" · "}
                        <a
                        href="https://clashofclans.fandom.com/wiki/Experience"
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-300 hover:underline">
                        XP data
                        </a>
                </p>
                </div> */}
          </div>

          {/* Player Labels */}
          {player.labels?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {player.labels.map((label) => (
                <span
                  key={label.id}
                  className="flex items-center gap-1.5 bg-[#0f141e] border border-slate-700/60 rounded-lg px-2.5 py-1 text-xs text-slate-300 font-semibold shadow-inner">
                  {label.iconUrls?.small && (
                    <img
                      src={label.iconUrls.small}
                      alt=""
                      className="w-4 h-4 object-contain"
                    />
                  )}
                  {label.name}
                </span>
              ))}
            </div>
          )}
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
          />
          <StatPanel
            label="Best trophies"
            value={formatNumber(player.bestTrophies)}
          />
          <StatPanel label="War stars" value={formatNumber(player.warStars)} />
          <StatPanel
            label="Attack wins"
            value={formatNumber(player.attackWins)}
          />
          <StatPanel
            label="Defense wins"
            value={formatNumber(player.defenseWins)}
          />
          <StatPanel
            label="Donations sent / received"
            value={`${formatNumber(player.donations)} / ${formatNumber(player.donationsReceived)}`}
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
          />
          <StatPanel
            label="Builder trophies"
            value={formatNumber(player.builderBaseTrophies)}
          />
          <StatPanel
            label="Best builder trophies"
            value={formatNumber(player.bestBuilderBaseTrophies)}
          />
          <StatPanel
            label="Builder base league"
            value={player.builderBaseLeague?.name || "—"}
          />
          <StatPanel
            label="Multiplayer league tier"
            value={player.leagueTier?.name || "—"}
          />
          <StatPanel
            label="Capital gold contributed"
            value={formatNumber(player.clanCapitalContributions)}
          />
        </div>
      </div>
    </div>
  );
}
