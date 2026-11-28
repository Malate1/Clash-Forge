export default function StatPanel({ label, value, accent = false, icon = null }) {
  return (
    <div
      className={`stat-panel bg-[#0d121d] border-2 rounded-xl px-2.5 py-2.5 sm:px-4 sm:py-3 shadow-inner transition-all duration-200 ${
        accent
          ? 'stat-panel-accent border-[#ffc800]/80 shadow-[0_0_12px_rgba(255,200,0,0.12)] bg-[#121824]'
          : 'border-slate-700/60'
      }`}
    >
      <p className="font-clash text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 min-h-5 leading-tight break-words sm:min-h-0 sm:truncate">
        {label}
      </p>
      <div
        className={`font-clash text-1xl font-extrabold leading-none tracking-wide drop-shadow-sm ${
          accent ? 'text-[#ffc800]' : 'text-slate-100'
        } flex min-w-0 items-center gap-1.5`}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="min-w-0">{value}</span>
      </div>
    </div>
  )
}