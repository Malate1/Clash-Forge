import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { addFavorite, getFavorites, isFavorite, removeFavorite } from '../utils/favorites.js'
import { normalizeTag } from '../utils/tag.js'

export function FavoriteButton({ type, name, tag }) {
  const normalizedTag = normalizeTag(tag)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      setSaved(isFavorite(type, normalizedTag))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load browser favorites.')
    }
  }, [type, normalizedTag])

  function toggleFavorite() {
    try {
      const alreadySaved = isFavorite(type, normalizedTag)
      if (alreadySaved) removeFavorite(type, normalizedTag)
      else addFavorite({ type, name, tag: normalizedTag })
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

  useEffect(() => {
    try {
      setFavorites(getFavorites())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load browser favorites.')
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
              <Link
                to={`/${favorite.type}/${encodeURIComponent(favorite.tag)}`}
                className="min-w-0 flex-1 rounded-md focus-ring"
              >
                <span className="block text-[9px] font-bold uppercase tracking-wide text-[#ffc800]">
                  {favorite.type}
                </span>
                <span className="block truncate text-sm font-bold text-slate-100">{favorite.name}</span>
                <span className="block font-mono text-[10px] text-slate-400">#{favorite.tag}</span>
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
