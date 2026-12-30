import ItemIcon from "./ItemIcon.jsx";

function normalizeWarTag(tag) {
  return String(tag || "")
    .replace(/^#/, "")
    .toUpperCase();
}

function sortedMemberAttacks(member, limit) {
  return [...(member?.attacks || [])]
    .map((attack, index) => ({ attack, index }))
    .sort((a, b) => {
      const aOrder = Number(a.attack.order);
      const bOrder = Number(b.attack.order);
      if (Number.isFinite(aOrder) && Number.isFinite(bOrder))
        return aOrder - bOrder;
      return a.index - b.index;
    })
    .slice(0, limit)
    .map(({ attack }) => attack);
}

function AttackStars({ count }) {
  const stars = Math.max(0, Math.min(3, Math.floor(Number(count) || 0)));
  return (
    <span aria-label={`${stars} of 3 stars`} className="whitespace-nowrap">
      <span className="text-[#ffc800]">{"★".repeat(stars)}</span>
      <span className="text-slate-600">{"★".repeat(3 - stars)}</span>
    </span>
  );
}

function AttackSlot({ number, attack, defenders }) {
  if (!attack) {
    return (
      <div className="min-w-0 rounded-lg border border-slate-700/40 bg-slate-900/40 px-2 py-2">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Attack {number}
        </p>
        <p className="mt-1 text-xs text-slate-500">No Attack</p>
      </div>
    );
  }

  const defender = defenders.get(normalizeWarTag(attack.defenderTag));
  const defenderName = defender?.name || attack.defenderTag || "Unknown target";

  return (
    <div className="min-w-0 rounded-lg border border-slate-700/40 bg-slate-900/40 px-2 py-2">
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
        Attack {number}
      </p>
      <div className="mt-1 flex min-w-0 items-center gap-1.5">
        {defender?.townhallLevel != null && (
          <ItemIcon
            kind="townhall"
            level={defender.townhallLevel}
            className="h-5 w-5 shrink-0"
          />
        )}
        <p
          className="min-w-0 truncate text-xs font-semibold text-slate-200"
          title={defenderName}>
          {defender
            ? `#${defender.mapPosition ?? "—"} ${defenderName}`
            : defenderName}
        </p>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
        <span className="flex items-center gap-1.5">
          <AttackStars count={attack.stars} />
          <span className="text-slate-300">
            {attack.destructionPercentage ?? 0}%
          </span>
        </span>
        {attack.duration != null && (
          <span className="text-slate-500">{attack.duration}s</span>
        )}
      </div>
    </div>
  );
}

function TeamAttackList({ side, enemy, attacksPerMember }) {
  const members = [...(side?.members || [])].sort(
    (a, b) => (a.mapPosition ?? 0) - (b.mapPosition ?? 0),
  );
  const defenders = new Map(
    (enemy?.members || []).map((member) => [
      normalizeWarTag(member.tag),
      member,
    ]),
  );
  const attacksUsed = members.reduce(
    (total, member) => total + (member.attacks?.length || 0),
    0,
  );

  return (
    <div className="min-w-0 rounded-2xl border border-slate-700/60 bg-[#0f1523] p-3 sm:p-5">
      <div className="mb-4 flex min-w-0 items-center gap-3 border-b border-slate-700/50 pb-3">
        {side?.badgeUrls?.small && (
          <img
            src={side.badgeUrls.small}
            alt=""
            className="h-9 w-9 shrink-0 object-contain"
          />
        )}
        <div className="min-w-0">
          <p className="truncate font-clash text-lg uppercase tracking-wide text-slate-100">
            {side?.name || "Unknown"}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {attacksUsed} recorded attack{attacksUsed === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-xs font-semibold text-amber-300">
            XP earned:{" "}
            {side?.expEarned != null && Number.isFinite(Number(side.expEarned))
              ? Number(side.expEarned).toLocaleString()
              : "Not provided"}
          </p>
        </div>
      </div>

      {members.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No roster available.
        </p>
      ) : (
        <div className="space-y-2.5">
          {members.map((member, index) => {
            const attacks = sortedMemberAttacks(member, attacksPerMember);
            return (
              <article
                key={member.tag || `${member.mapPosition}-${index}`}
                className="min-w-0 rounded-xl border border-slate-700/50 bg-[#182030] p-2.5 sm:p-3">
                <div className="mb-2 flex min-w-0 items-center gap-2">
                  {member.townhallLevel != null ? (
                    <ItemIcon
                      kind="townhall"
                      level={member.townhallLevel}
                      className="h-8 w-8 shrink-0"
                    />
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-slate-800 text-[9px] text-slate-500">
                      TH —
                    </span>
                  )}
                  <p
                    className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-100"
                    title={member.name}>
                    #{member.mapPosition ?? "—"}{" "}
                    {member.name || member.tag || "Unknown"}
                  </p>
                  <span className="shrink-0 text-[9px] font-mono text-slate-500">
                    {member.attacks?.length || 0}/{attacksPerMember}
                  </span>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {Array.from(
                    { length: attacksPerMember },
                    (_, attackIndex) => (
                      <AttackSlot
                        key={attackIndex}
                        number={attackIndex + 1}
                        attack={attacks[attackIndex] || null}
                        defenders={defenders}
                      />
                    ),
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function WarAttackDetails({ war, onClose }) {
  if (!war) return null;
  const attacksPerMember = war.attacksPerMember ?? 2;

  return (
    <div className="mt-4 rounded-2xl border border-slate-700/60 bg-[#0d121d] p-3 sm:p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-clash text-lg uppercase tracking-wide text-[#ffc800]">
            Attack details
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Attack slots and destruction for every player on both teams
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:border-slate-500 hover:text-white">
            Close
          </button>
        )}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <TeamAttackList
          side={war.clan}
          enemy={war.opponent}
          attacksPerMember={attacksPerMember}
        />
        <TeamAttackList
          side={war.opponent}
          enemy={war.clan}
          attacksPerMember={attacksPerMember}
        />
      </div>
    </div>
  );
}
