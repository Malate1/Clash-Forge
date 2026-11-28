import { useState } from 'react'

const XP_BADGE_ASSET = 'https://static.wikia.nocookie.net/clashofclans/images/1/1a/XP.png/revision/latest?cb=20210508001838'

export default function ExperienceBadge({
  level,
  className = 'h-10 w-10',
  textClassName = 'text-sm',
}) {
  const [imageUnavailable, setImageUnavailable] = useState(false)
  const label = level == null ? '—' : String(level)

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      role="img"
      aria-label={`XP level ${label}`}
    >
      {imageUnavailable ? (
        <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect x="2" y="2" width="60" height="60" rx="13" fill="#071521" stroke="#071521" strokeWidth="3" />
          <rect x="5" y="5" width="54" height="54" rx="10" fill="#1597c4" stroke="#63d5ed" strokeWidth="2" />
          <path
            d="M32 8 37 13 45 10 47 18 55 21 51 29 57 35 51 41 53 49 45 51 42 59 34 55 28 59 24 52 16 54 14 46 7 42 11 34 6 28 12 22 10 14 18 13 22 6 29 11Z"
            fill="#25b6d6"
            stroke="#d7f7ff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <img
          src={XP_BADGE_ASSET}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-contain"
          loading="lazy"
          onError={() => setImageUnavailable(true)}
        />
      )}
      <span
        aria-hidden="true"
        className={`xp-badge-value relative z-10 font-clash font-black leading-none text-white [text-shadow:0_1px_2px_#003b55,1px_0_2px_#003b55,-1px_0_2px_#003b55,0_-1px_2px_#003b55] ${textClassName}`}
      >
        {label}
      </span>
    </span>
  )
}
