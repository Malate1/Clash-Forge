import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getClan, getPlayer } from '../api/coc.js'
import ExperienceBadge from './ExperienceBadge.jsx'
import ItemIcon from './ItemIcon.jsx'
import { addFavorite, getFavorites, isFavorite, removeFavorite } from '../utils/favorites.js'
import { normalizeTag } from '../utils/tag.js'

export function FavoriteButton({
  type,
  name,
  tag,
  badgeUrl,
  clanLevel,
  townHallLevel,
  expLevel
}) {
  const normalizedTag = normalizeTag(tag)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const favorite = {
    type,
    name,
    tag: normalizedTag,
    badgeUrl,
    clanLevel,
    townHallLevel,
    expLevel
  }

  useEffect(() => {
    try {
      const alreadySaved = isFavorite(type, normalizedTag)
      setSaved(alreadySaved)
      if (alreadySaved) addFavorite(favorite)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load browser favorites.')
    }
  }, [type, name, normalizedTag, badgeUrl, clanLevel, townHallLevel, expLevel])

  function toggleFavorite() {
    try {
      const alreadySaved = isFavorite(type, normalizedTag)
      if (alreadySaved) removeFavorite(type, normalizedTag)
      else addFavorite(favorite)
      setSaved(!alreadySaved)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update browser favorites.')
    }
  }

  return (
    <div>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={`${saved ? 'Remove' : 'Add'} ${type} ${name} ${saved ? 'from' : 'to'} favorites`}
        onClick={toggleFavorite}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[10px] font-bold uppercase tracking-wide transition-colors focus-ring ${
          saved
            ? 'border-[#ffc800]/50 bg-[#ffc800]/10 text-[#ffc800] hover:bg-[#ffc800]/20'
            : 'border-slate-600 bg-[#0f141e] text-slate-300 hover:border-[#ffc800]/50 hover:text-[#ffc800]'
        }`}
      >
        <span aria-hidden="true">{saved ? '★' : '☆'}</span>
        {saved ? 'Saved' : 'Save favorite'}
      </button>
      {error && <p className="mt-1 text-[10px] text-rose-300" role="alert">{error}</p>}
    </div>
  )
}

export default function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [error, setError] = useState('')
  const [profileErrors, setProfileErrors] = useState({})

  useEffect(() => {
    let cancelled = false

    async function loadFavorites() {
      try {
        const savedFavorites = getFavorites()
        setFavorites(savedFavorites)

        const results = await Promise.all(savedFavorites.map(async (favorite) => {
          const needsDetails = favorite.type === 'clan'
            ? favorite.clanLevel === undefined
            : favorite.townHallLevel === undefined || favorite.expLevel === undefined
          if (!needsDetails) return null

          try {
            const profile = favorite.type === 'clan'
              ? await getClan(favorite.tag)
              : await getPlayer(favorite.tag)
            if (cancelled || !isFavorite(favorite.type, favorite.tag)) return null

            addFavorite(favorite.type === 'clan'
              ? {
                  ...favorite,
                  badgeUrl: profile.badgeUrls?.small || profile.badgeUrls?.medium || '',
                  clanLevel: profile.clanLevel
                }
              : {
                  ...favorite,
                  townHallLevel: profile.townHallLevel,
                  expLevel: profile.expLevel
                })
            return null
          } catch (err) {
            return {
              key: `${favorite.type}:${favorite.tag}`,
              message: err instanceof Error ? err.message : 'Profile details could not be loaded.'
            }
          }
        }))

        if (cancelled) return
        setFavorites(getFavorites())
        setProfileErrors(Object.fromEntries(
          results.filter(Boolean).map(({ key, message }) => [key, message])
        ))
        setError('')
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load browser favorites.')
        }
      }
    }

    loadFavorites()
    return () => {
      cancelled = true
    }
  }, [])

  function handleRemove(favorite) {
    try {
      setFavorites(removeFavorite(favorite.type, favorite.tag))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove this favorite.')
    }
  }

  return (
    <section
      aria-labelledby="favorites-title"
      className="mx-auto mt-6 w-full max-w-2xl rounded-2xl border border-slate-700/50 bg-[#182030] p-4 text-left shadow-md sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="favorites-title" className="font-clash text-lg uppercase tracking-wide text-white">
          Favorites
        </h2>
        <p className="text-[10px] font-medium text-slate-500">Saved in this browser only</p>
      </div>

      {error ? (
        <p className="mt-3 text-xs text-rose-300" role="alert">{error}</p>
      ) : favorites.length ? (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {favorites.map((favorite) => (
            <li
              key={`${favorite.type}:${favorite.tag}`}
              className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-700/50 bg-[#0f141e] p-2.5"
            >
              <div className="flex shrink-0 items-center gap-1">
                {favorite.type === 'clan' ? (
                  favorite.badgeUrl ? (
                    <img
                      src={favorite.badgeUrl}
                      alt={`${favorite.name} clan badge`}
                      className="h-9 w-9 object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 font-clash text-sm text-[#ffc800]">
                      C
                    </span>
                  )
                ) : (
                  <>
                    {favorite.townHallLevel !== undefined ? (
                      <ItemIcon kind="townhall" level={favorite.townHallLevel} className="h-9 w-9" />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-[9px] font-bold text-slate-500">
                        TH
                      </span>
                    )}
                    {favorite.expLevel !== undefined ? (
                      <ExperienceBadge
                        level={favorite.expLevel}
                        className="h-9 w-9"
                        textClassName="text-[10px]"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-[9px] font-bold text-slate-500">
                        XP
                      </span>
                    )}
                  </>
                )}
              </div>
              <Link
                to={`/${favorite.type}/${encodeURIComponent(favorite.tag)}`}
                className="min-w-0 flex-1 rounded-md focus-ring"
              >
                <span className="block text-[9px] font-bold uppercase tracking-wide text-[#ffc800]">
                  {favorite.type}
                </span>
                <span className="block truncate text-sm font-bold text-slate-100">{favorite.name}</span>
                <span className="block font-mono text-[10px] text-slate-400">#{favorite.tag}</span>
                <span className="block text-[9px] font-semibold text-slate-500">
                  {favorite.type === 'clan'
                    ? `Clan level ${favorite.clanLevel ?? '—'}`
                    : `TH ${favorite.townHallLevel ?? '—'} · XP ${favorite.expLevel ?? '—'}`}
                </span>
                {profileErrors[`${favorite.type}:${favorite.tag}`] && (
                  <span className="block text-[9px] leading-snug text-rose-300">
                    {profileErrors[`${favorite.type}:${favorite.tag}`]}
                  </span>
                )}
              </Link>
              <button
                type="button"
                aria-label={`Remove ${favorite.type} ${favorite.name} from favorites`}
                onClick={() => handleRemove(favorite)}
                className="shrink-0 rounded-lg px-2.5 py-2 text-[10px] font-bold uppercase text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-ring"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Look up a clan or player, then choose <span className="font-bold text-slate-200">Save favorite</span> on its profile to add it here.
        </p>
      )}
    </section>
  )
}
