import { useState } from 'react'
import ItemIcon from './ItemIcon.jsx'

const BARBARIAN_PORTRAIT = 'https://assets.clashk.ing/stickers/barb_with_glob.webp'

export default function ErrorState({ message }) {
  const [portraitUnavailable, setPortraitUnavailable] = useState(false)
  const isTemporaryApiError =
    /could not reach|failed to reach|network error|bad gateway|rate.?limit|quota|status 429/i.test(message || '')

  if (isTemporaryApiError) {
    return (
      <section
        role="alert"
        className="plate bg-panel border border-hairline mx-auto mt-8 max-w-3xl overflow-hidden rounded-2xl"
      >
        <div className="flex flex-col items-center gap-4 px-5 pt-6 sm:flex-row sm:items-end sm:gap-6 sm:px-8 sm:pt-8">
          <div className="flex h-40 w-40 shrink-0 items-end justify-center sm:h-52 sm:w-52">
            {portraitUnavailable ? (
              <ItemIcon kind="troop" name="Barbarian" className="h-36 w-36 sm:h-44 sm:w-44" />
            ) : (
              <img
                src={BARBARIAN_PORTRAIT}
                alt=""
                className="max-h-full max-w-full object-contain"
                onError={() => setPortraitUnavailable(true)}
              />
            )}
          </div>
          <div className="relative mb-5 rounded-2xl border border-hairline bg-panel px-5 py-4 text-center shadow-lg sm:mb-12 sm:flex-1 sm:text-left">
            <p className="font-display text-xl text-ember sm:text-2xl">We&apos;ll be right back!</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-dim">
              We couldn&apos;t reach the Clash of Clans API. Please try again later.
            </p>
            <p className="mt-2 text-xs text-ink-dim">
              No automatic retries are made.
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div role="alert" className="plate bg-panel border border-hairline px-6 py-10 text-center max-w-lg mx-auto mt-12">
      <p className="font-display text-2xl text-ember mb-2">Lookup failed</p>
      <p className="text-ink-dim text-sm leading-relaxed">
        {message || 'Something went wrong. Check the tag and try again.'}
      </p>
    </div>
  )
}
