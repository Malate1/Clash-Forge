function TeamLabel({ side }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {side?.badgeUrls?.small && (
        <img src={side.badgeUrls.small} alt="" className="h-5 w-5 shrink-0 object-contain" />
      )}
      <span className="truncate text-xs font-semibold text-slate-200">
        {side?.name || 'Unknown'}
      </span>
    </div>
  )
}

function MetricBar({ value, percentage, align, color }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${align === 'right' ? 'items-end' : 'items-start'}`}>
      <span className="text-xs font-bold text-slate-100">{value}</span>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/50">
        <div
          className="h-full rounded-full transition-[width]"
          style={{
            width: `${Math.min(100, Math.max(0, percentage || 0))}%`,
            backgroundColor: color,
            marginLeft: align === 'right' ? 'auto' : undefined,
          }}
        />
      </div>
    </div>
  )
}

export default function WarStatsChart({ left, right, metrics, title = 'War stats' }) {
  return (
    <section
      role="img"
      aria-label={`${title}: ${left?.name || 'Unknown'} compared with ${right?.name || 'Unknown'}`}
      className="war-stats-chart rounded-xl border border-slate-700/50 bg-[#0f141e] p-3 sm:p-4"
    >
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        <TeamLabel side={left} />
        <h3 className="text-center font-clash text-[10px] uppercase tracking-wider text-slate-400">
          {title}
        </h3>
        <div className="flex min-w-0 justify-end">
          <TeamLabel side={right} />
        </div>
      </div>
      <div className="space-y-3">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="grid grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] items-center gap-2"
          >
            <MetricBar
              value={metric.leftValue}
              percentage={metric.leftPercentage}
              align="right"
              color="#3b82f6"
            />
            <span className="text-center text-[10px] font-semibold text-slate-400">
              {metric.label}
            </span>
            <MetricBar
              value={metric.rightValue}
              percentage={metric.rightPercentage}
              align="left"
              color="#f5c542"
            />
          </div>
        ))}
      </div>
    </section>
  )
}
