import ItemIcon from "./ItemIcon.jsx";
import { isHeroPet, isSiegeMachine, isSquad, isSuperTroop } from "../utils/troops.js";
import armyMaxLevels from "../utils/armyMaxLevels.json";
import { getPlayerProgress } from "../utils/playerProgress.js";
import { isAirTroop, summarizeTroopProgress } from "../utils/troopProgress.js";

function ProgressBarChart({ label, percentage, color = "bg-gradient-to-r from-blue-500 to-cyan-400" }) {
  const value = percentage ?? 0;
  return (
    <div
      className="troop-progress-track h-2 overflow-hidden rounded-full bg-slate-800"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div
        className={`h-full rounded-full transition-[width] ${color}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function ProgressionSummary({ player, troops }) {
  const progression = getPlayerProgress(player, armyMaxLevels);
  const groundTroops = troops.filter((troop) => !isAirTroop(troop.name));
  const airTroops = troops.filter((troop) => isAirTroop(troop.name));
  const groundProgress = summarizeTroopProgress(
    groundTroops,
    player.townHallLevel,
    armyMaxLevels,
  );
  const airProgress = summarizeTroopProgress(
    airTroops,
    player.townHallLevel,
    armyMaxLevels,
  );
  const troopGroups = [
    { name: "Ground troops", progress: groundProgress, color: "bg-gradient-to-r from-amber-500 to-yellow-300" },
    { name: "Air troops", progress: airProgress, color: "bg-gradient-to-r from-sky-500 to-cyan-300" },
  ];

  return (
    <section
      aria-label="Player progression summary"
      className="rounded-2xl border border-slate-700/50 bg-[#182030] p-4 shadow-md sm:p-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-clash text-xl uppercase tracking-wide text-slate-100">
            Progression Summary
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Levels are compared with the maximum available at this player&apos;s Town Hall.
          </p>
        </div>
        <p className="font-clash text-2xl text-[#ffc800]">
          {progression.overallPercentage === null ? "—" : `${progression.overallPercentage}%`}
          <span className="ml-1 text-[10px] font-sans font-semibold uppercase tracking-wide text-slate-400">
            overall
          </span>
        </p>
      </div>

      <div className="mt-3">
        <ProgressBarChart
          label="Overall tracked progression"
          percentage={progression.overallPercentage}
        />
      </div>

      {progression.categories.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {progression.categories.map((category) => (
            <div
              key={category.name}
              className="troop-progress-category min-w-0 rounded-xl border border-slate-700/40 bg-black/10 p-2.5"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-300">
                  {category.name}
                </span>
                <span className="shrink-0 text-xs font-bold text-slate-100">
                  {category.percentage}%
                </span>
              </div>
              <ProgressBarChart
                label={`${category.name} progression`}
                percentage={category.percentage}
              />
              <p className="mt-1 text-[9px] text-slate-500">
                {category.remainingLevels.toLocaleString()} levels remaining
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-clash text-sm uppercase tracking-wide text-slate-100">
            Ground &amp; Air Troops
          </h3>
          <a
            href="https://assets.clashk.ing/static_data.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-cyan-300 underline underline-offset-2 hover:text-cyan-200"
          >
            Flight data: ClashKing
          </a>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {troopGroups.map(({ name, progress, color }) => (
            <div
              key={name}
              className="troop-progress-category rounded-xl border border-slate-700/40 bg-black/10 p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">{name}</span>
                <span className="font-clash text-lg text-slate-100">
                  {progress.percentage === null ? "—" : `${progress.percentage}%`}
                </span>
              </div>
              <ProgressBarChart
                label={`${name} progression`}
                percentage={progress.percentage}
                color={color}
              />
              <p className="mt-1.5 text-[10px] text-slate-500">
                {progress.itemCount
                  ? `${progress.maxedCount}/${progress.itemCount} maxed · ${progress.remainingLevels.toLocaleString()} levels remaining`
                  : "No troop levels available"}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[9px] leading-relaxed text-slate-500">
          Counts Home Village troops only; temporary Super Troops, pets, siege machines, and squads are excluded.
        </p>
      </div>
    </section>
  );
}

const ELIXIR_TROOP_NAMES = new Set([
  "Barbarian",
  "Archer",
  "Giant",
  "Goblin",
  "Wall Breaker",
  "Balloon",
  "Wizard",
  "Healer",
  "Dragon",
  "P.E.K.K.A",
  "Baby Dragon",
  "Miner",
  "Electro Dragon",
  "Yeti",
  "Dragon Rider",
  "Electro Titan",
  "Root Rider",
  "Thrower",
  "Meteor Golem",
  "Rocket Balloon",
  "Inferno Dragon",
]);

const DARK_ELIXIR_TROOP_NAMES = new Set([
  "Minion",
  "Hog Rider",
  "Valkyrie",
  "Golem",
  "Witch",
  "Lava Hound",
  "Bowler",
  "Ice Golem",
  "Headhunter",
  "Apprentice Warden",
  "Druid",
  "Furnace",
  "Ruin Witch",
  "Ice Hound",
]);

const HERO_EQUIPMENT = {
  "Barbarian King": [
    "Barbarian Puppet",
    "Rage Vial",
    "Earthquake Boots",
    "Vampstache",
    "Giant Gauntlet",
    "Spiky Ball",
    "Snake Bracelet",
    "Stick Horse",
    "Blizzard Axe",
  ],
  "Archer Queen": [
    "Archer Puppet",
    "Invisibility Vial",
    "Giant Arrow",
    "Healer Puppet",
    "Frozen Arrow",
    "Magic Mirror",
    "Action Figure",
    "Monolith Arrow",
  ],
  "Minion Prince": [
    "Henchmen Puppet",
    "Dark Orb",
    "Metal Pants",
    "Noble Iron",
    "Dark Crown",
    "Meteor Staff",
    "Portal Pendant",
  ],
  "Grand Warden": [
    "Eternal Tome",
    "Life Gem",
    "Rage Gem",
    "Healing Tome",
    "Fireball",
    "Lavaloon Puppet",
    "Heroic Torch",
  ],
  "Royal Champion": [
    "Royal Gem",
    "Seeking Shield",
    "Hog Rider Puppet",
    "Haste Vial",
    "Rocket Spear",
    "Electro Boots",
    "Frost Flake",
  ],
  "Dragon Duke": [
    "Fire Heart",
    "Flame Blower",
    "Stun Blaster",
    "Electro Fangs",
    "Rocket Backpack",
    "Revenge Deck",
  ],
};

function ProgressBar({ level, maxLevel }) {
  const pct = maxLevel > 0 ? Math.round((level / maxLevel) * 100) : 0;
  const maxed = level >= maxLevel;
  return (
    <div className="w-full bg-[#0d121d] rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800 shadow-inner">
      <div
        className={`h-full transition-all duration-300 rounded-full ${
          maxed
            ? "bg-gradient-to-r from-amber-500 to-[#ffc800] shadow-[0_0_8px_rgba(255,200,0,0.6)]"
            : "bg-gradient-to-r from-blue-600 to-cyan-400"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function Group({
  title,
  items,
  kind,
  village = "home",
  renderExtra,
  badge,
  reference,
  maxLevelLabel,
  hallLevel,
}) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-clash text-xl text-[#ffc800] uppercase tracking-wide drop-shadow-sm">
          {title}
        </h3>
        {badge && (
          <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 font-mono">
            {badge}
          </span>
        )}
        {reference && (
          <a
            href={reference}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-cyan-300 hover:underline">
            Resource reference
          </a>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {items.map((item) => {
          const villageKey = village === "builderBase" ? "builder" : "home";
          const townHallMax =
            armyMaxLevels[villageKey][item.name]?.[hallLevel - 1];
          const maxLevel = townHallMax || item.maxLevel;
          const maxed = item.level >= maxLevel;
          return (
            <div
              key={item.name}
              className="bg-[#182030] border-2 border-slate-700/50 rounded-xl p-3 flex flex-col justify-between hover:border-slate-500/80 transition-colors shadow-md">
              <div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <ItemIcon
                      kind={kind}
                      name={item.name}
                      village={village}
                      className="w-6 h-6 shrink-0 object-contain drop-shadow"
                    />
                    <span
                      className="min-w-0 truncate text-xs sm:text-sm text-slate-100 font-semibold"
                      title={item.name}>
                      {item.name}
                    </span>
                  </span>
                  <span
                    className={`font-clash text-sm sm:text-lg shrink-0 whitespace-nowrap ${
                      maxed ? "text-[#ffc800]" : "text-slate-300"
                    }`}>
                    {item.level}
                    <span className="text-slate-500 text-[10px] sm:text-xs font-sans">
                      /{maxLevel}
                    </span>
                  </span>
                </div>
                <ProgressBar level={item.level} maxLevel={maxLevel} />
                {maxLevelLabel && maxed && (
                  <span className="mt-1 inline-flex rounded-md border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                    {maxLevelLabel}
                  </span>
                )}
              </div>
              {renderExtra?.(item)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EquipmentCard({ equipment, townHallLevel }) {
  const isOwned = Number(equipment.level) > 0;
  if (!isOwned) {
    return (
      <div className="rounded-xl border border-slate-700/40 bg-slate-900/30 p-3 opacity-70">
        <div className="flex items-center gap-2">
          <ItemIcon
            kind="equipment"
            name={equipment.name}
            fallbackOnly={equipment.name === "Blizzard Axe"}
            className="h-7 w-7 shrink-0 grayscale opacity-50"
          />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-400">
            {equipment.name}
          </span>
        </div>
        <span className="mt-2 inline-flex rounded-md border border-slate-700 bg-slate-800/70 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Not acquired
        </span>
      </div>
    );
  }

  const townHallMax =
    armyMaxLevels.home[equipment.name]?.[townHallLevel - 1];
  const maxLevel = townHallMax || equipment.maxLevel;
  const maxed = equipment.level >= maxLevel;
  return (
    <div className="bg-[#182030] border-2 border-slate-700/50 rounded-xl p-3 flex flex-col justify-between hover:border-slate-500/80 transition-colors shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 min-w-0">
            <ItemIcon
              kind="equipment"
              name={equipment.name}
              fallbackOnly={equipment.name === "Blizzard Axe"}
              className="w-6 h-6 shrink-0 object-contain drop-shadow"
            />
            <span className="text-slate-100 text-sm font-semibold truncate">
              {equipment.name}
            </span>
          </span>
          <span
            className={`font-clash text-lg shrink-0 ${
              maxed ? "text-fuchsia-400" : "text-slate-300"
            }`}>
            {equipment.level}
            <span className="text-slate-500 text-xs font-sans">
              /{maxLevel}
            </span>
          </span>
        </div>
        <ProgressBar level={equipment.level} maxLevel={maxLevel} />
      </div>
    </div>
  );
}

function HeroEquipmentLoadout({ hero, townHallLevel }) {
  if (!Array.isArray(hero.equipment) || hero.equipment.length === 0) return null;

  return (
    <div className="mt-3 border-t border-slate-700/60 pt-2">
      <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
        Equipped
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {hero.equipment.map((equipment) => {
          const townHallMax =
            armyMaxLevels.home[equipment.name]?.[townHallLevel - 1];
          const maxLevel = townHallMax || equipment.maxLevel;

          return (
            <div
              key={equipment.name}
              className="flex min-w-0 items-center gap-1.5 rounded-lg bg-slate-900/50 px-1.5 py-1"
              title={`${equipment.name} · Level ${equipment.level}/${maxLevel}`}
            >
              <ItemIcon
                kind="equipment"
                name={equipment.name}
                fallbackOnly={equipment.name === "Blizzard Axe"}
                className="h-5 w-5 shrink-0"
              />
              <span className="min-w-0 flex-1 truncate text-[10px] text-slate-300">
                {equipment.name}
              </span>
              <span className="shrink-0 font-clash text-[10px] text-slate-400">
                {equipment.level}/{maxLevel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HeroEquipmentGroups({ equipment, townHallLevel }) {
  const acquiredEquipment = equipment.filter(
    (item) => Number(item.level) > 0,
  );
  const availableEquipmentNames = new Set(Object.values(HERO_EQUIPMENT).flat());
  const acquiredEquipmentByName = new Map(
    acquiredEquipment.map((item) => [item.name, item]),
  );
  const groupedEquipment = Object.entries(HERO_EQUIPMENT)
    .map(([hero, names]) => ({
      hero,
      equipment: names.map(
        (name) => acquiredEquipmentByName.get(name) || { name },
      ),
    }));
  const unassignedEquipment = acquiredEquipment.filter(
    (item) => !availableEquipmentNames.has(item.name),
  );
  const availableEquipmentCount = availableEquipmentNames.size;
  const acquiredAvailableEquipmentCount = acquiredEquipment.filter((item) =>
    availableEquipmentNames.has(item.name),
  ).length;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="font-clash text-xl text-[#ffc800] uppercase tracking-wide drop-shadow-sm">
            Hero Equipment
          </h3>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400 mt-1">
            <span>All available equipment by hero. Grayed items have not been acquired.</span>
            <a
              href="https://clashofclans.fandom.com/wiki/Hero_Equipment"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 hover:underline">
              Equipment reference
            </a>
          </div>
        </div>
        <span
          title="Acquired equipment / available equipment"
          className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 font-mono"
        >
          {acquiredAvailableEquipmentCount}/{availableEquipmentCount}
        </span>
      </div>
      <div className="space-y-6">
        {groupedEquipment.map((group) => (
          <section key={group.hero}>
            <div className="flex items-center gap-2 mb-3">
              <ItemIcon
                kind="hero"
                name={group.hero}
                className="w-6 h-6 object-contain"
              />
              <h4 className="font-clash text-lg text-slate-200">
                {group.hero}
              </h4>
              <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 font-mono">
                {group.equipment.length}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {group.equipment.map((item) => (
                <EquipmentCard
                  key={item.name}
                  equipment={item}
                  townHallLevel={townHallLevel}
                />
              ))}
            </div>
          </section>
        ))}
        {unassignedEquipment.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <h4 className="font-clash text-lg text-slate-200">
                Other Equipment
              </h4>
              <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 font-mono">
                {unassignedEquipment.length}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              The hero for these items is not in the current equipment map.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {unassignedEquipment.map((item) => (
                <EquipmentCard
                  key={item.name}
                  equipment={item}
                  townHallLevel={townHallLevel}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function PlayerTroops({ player }) {
  const homeHeroes = player.heroes?.filter((h) => h.village === "home") || [];
  const builderHeroes =
    player.heroes?.filter((h) => h.village === "builderBase") || [];

  const allHomeTroops =
    player.troops?.filter((t) => t.village === "home" && !isSuperTroop(t)) ||
    [];
  const builderTroops =
    player.troops?.filter(
      (t) => t.village === "builderBase" && !isSuperTroop(t),
    ) || [];
  const spells = player.spells?.filter((s) => s.village === "home") || [];
  const heroEquipment = player.heroEquipment || [];
  const homeMaxLevelLabel = player.townHallLevel
    ? `Max TH ${player.townHallLevel}`
    : null;
  const builderMaxLevelLabel = player.builderHallLevel
    ? `Max BH ${player.builderHallLevel}`
    : null;

  // Categorize home village troops into distinct groups
  const pets = allHomeTroops.filter((t) => isHeroPet(t.name));
  const siegeMachines = allHomeTroops.filter((t) => isSiegeMachine(t.name));
  const squads = allHomeTroops.filter((t) => isSquad(t.name));
  const standardTroops = allHomeTroops.filter(
    (t) =>
      !isHeroPet(t.name) && !isSiegeMachine(t.name) && !isSquad(t.name),
  );
  const elixirTroops = standardTroops.filter((t) =>
    ELIXIR_TROOP_NAMES.has(t.name),
  );
  const darkElixirTroops = standardTroops.filter((t) =>
    DARK_ELIXIR_TROOP_NAMES.has(t.name),
  );
  const otherTroops = standardTroops.filter(
    (t) =>
      !ELIXIR_TROOP_NAMES.has(t.name) &&
      !DARK_ELIXIR_TROOP_NAMES.has(t.name),
  );
  const displayedTroops = [...elixirTroops, ...darkElixirTroops, ...otherTroops];

  const hasAnything =
    homeHeroes.length ||
    builderHeroes.length ||
    allHomeTroops.length ||
    builderTroops.length ||
    spells.length ||
    heroEquipment.length;

  if (!hasAnything) return null;

  return (
    <div className="space-y-8">
      <ProgressionSummary player={player} troops={displayedTroops} />

      {/* Heroes */}
      <Group
        title="Heroes"
        items={homeHeroes}
        kind="hero"
        village="home"
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
        renderExtra={(hero) => (
          <HeroEquipmentLoadout
            hero={hero}
            townHallLevel={player.townHallLevel}
          />
        )}
      />

      {/* Hero Pets */}
      <Group
        title="Hero Pets"
        items={pets}
        kind="pet"
        village="home"
        badge={pets.length}
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      />

      {/* Home Village Troops */}
      <Group
        title="Elixir Troops"
        items={elixirTroops}
        kind="troop"
        village="home"
        badge={elixirTroops.length}
        reference="https://clashofclans.fandom.com/wiki/Elixir_Troops"
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      />
      <Group
        title="Dark Elixir Troops"
        items={darkElixirTroops}
        kind="troop"
        village="home"
        badge={darkElixirTroops.length}
        reference="https://clashofclans.fandom.com/wiki/Dark_Elixir_Troops"
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      />
      <Group
        title="Squads"
        items={squads}
        kind="troop"
        village="home"
        badge={squads.length}
        reference="https://clashofclans.fandom.com/wiki/Squads"
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      />
      {/* <Group
        title="Other Troops"
        items={otherTroops}
        kind="troop"
        village="home"
        badge={otherTroops.length}
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      /> */}

      {/* Siege Machines Separator */}
      <Group
        title="Siege Machines"
        items={siegeMachines}
        kind="troop"
        village="home"
        badge={siegeMachines.length}
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      />

      {/* Builder Base Section */}
      <Group
        title="Builder Base Heroes"
        items={builderHeroes}
        kind="hero"
        village="builderBase"
        maxLevelLabel={builderMaxLevelLabel}
        hallLevel={player.builderHallLevel}
      />
      <Group
        title="Builder Base Troops"
        items={builderTroops}
        kind="troop"
        village="builderBase"
        maxLevelLabel={builderMaxLevelLabel}
        hallLevel={player.builderHallLevel}
      />

      {/* Spells */}
      <Group
        title="Spells"
        items={spells}
        kind="spell"
        village="home"
        maxLevelLabel={homeMaxLevelLabel}
        hallLevel={player.townHallLevel}
      />

      <HeroEquipmentGroups
        equipment={heroEquipment}
        townHallLevel={player.townHallLevel}
      />
    </div>
  );
}
