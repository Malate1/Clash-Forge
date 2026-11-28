export default function ExperienceBadge({ level, className = 'h-10 w-10' }) {
  const label = level == null ? '—' : String(level)
  const fontSize = label.length >= 4 ? 16 : label.length === 3 ? 19 : 23

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`XP level ${label}`}
    >
      <rect x="2" y="2" width="60" height="60" rx="13" fill="#071521" stroke="#071521" strokeWidth="3" />
      <rect x="5" y="5" width="54" height="54" rx="10" fill="#1597c4" stroke="#63d5ed" strokeWidth="2" />
      <path
        d="M32 8 37 13 45 10 47 18 55 21 51 29 57 35 51 41 53 49 45 51 42 59 34 55 28 59 24 52 16 54 14 46 7 42 11 34 6 28 12 22 10 14 18 13 22 6 29 11Z"
        fill="#25b6d6"
        stroke="#d7f7ff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize={fontSize}
        fontWeight="900"
        fill="#ffffff"
        stroke="#075273"
        strokeWidth="2.5"
        paintOrder="stroke"
      >
        {label}
      </text>
    </svg>
  )
}
