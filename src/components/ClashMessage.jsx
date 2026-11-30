import { useState } from 'react'
import ItemIcon from './ItemIcon.jsx'

const ASSET_BASE = 'https://assets.clashk.ing'

export default function ClashMessage({ hero, message }) {
  const [imageUnavailable, setImageUnavailable] = useState(false)
  const portraitUrl = `${ASSET_BASE}/heroes/${hero.assetName}/portrait.webp`

  return (
    <aside
      role="note"
      aria-label={`${hero.name} message`}
      className="mx-auto flex w-full max-w-xl items-center justify-center gap-3 px-2 text-left sm:gap-4"
    >
      <div className="flex h-20 w-20 shrink-0 items-end justify-center sm:h-24 sm:w-24">
        {imageUnavailable ? (
          <ItemIcon kind="hero" name={hero.assetName.replaceAll('_', ' ')} className="h-16 w-16" />
        ) : (
          <img
            src={portraitUrl}
            alt={hero.name}
            className="max-h-full max-w-full object-contain"
            loading="lazy"
            onError={() => setImageUnavailable(true)}
          />
        )}
      </div>
      <div className="relative min-w-0 flex-1 rounded-2xl rounded-bl-md border border-slate-700/60 bg-[#182030] px-4 py-3 shadow-md">
        <p className="font-clash text-[10px] font-bold uppercase tracking-wider text-[#ffc800]">
          {hero.name}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm">{message}</p>
      </div>
    </aside>
  )
}
