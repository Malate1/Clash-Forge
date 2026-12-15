import { normalizeTag } from './tag.js'

const STORAGE_KEY = 'clash-forge-favorites'
const FAVORITE_TYPES = new Set(['clan', 'player'])

export function getFavorites() {
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (!stored) return []

  let favorites
  try {
    favorites = JSON.parse(stored)
  } catch {
    throw new Error('Saved favorites could not be read from this browser.')
  }

  if (!Array.isArray(favorites) || favorites.some((favorite) =>
    !favorite ||
    !FAVORITE_TYPES.has(favorite.type) ||
    typeof favorite.name !== 'string' ||
    typeof favorite.tag !== 'string' ||
    !normalizeTag(favorite.tag)
  )) {
    throw new Error('Saved favorites have invalid data. Clear the browser storage entry to reset them.')
  }

  return favorites.map((favorite) => {
    const savedFavorite = {
      type: favorite.type,
      name: favorite.name,
      tag: normalizeTag(favorite.tag)
    }

    if (favorite.type === 'clan') {
      if (typeof favorite.badgeUrl === 'string') savedFavorite.badgeUrl = favorite.badgeUrl
      if (favorite.clanLevel !== undefined && Number.isFinite(Number(favorite.clanLevel))) {
        savedFavorite.clanLevel = Number(favorite.clanLevel)
      }
    } else {
      for (const field of ['townHallLevel', 'expLevel']) {
        if (favorite[field] !== undefined && Number.isFinite(Number(favorite[field]))) {
          savedFavorite[field] = Number(favorite[field])
        }
      }
    }

    return savedFavorite
  })
}

export function isFavorite(type, tag) {
  const normalizedTag = normalizeTag(tag)
  return getFavorites().some((favorite) =>
    favorite.type === type && favorite.tag === normalizedTag
  )
}

export function addFavorite({ type, name, tag, badgeUrl, clanLevel, townHallLevel, expLevel }) {
  const normalizedTag = normalizeTag(tag)
  if (!FAVORITE_TYPES.has(type) || typeof name !== 'string' || !name.trim() || !normalizedTag) {
    throw new Error('A valid clan or player name and tag are required to save a favorite.')
  }

  const favorites = getFavorites()
  const existingIndex = favorites.findIndex((favorite) =>
    favorite.type === type && favorite.tag === normalizedTag
  )
  const favorite = { type, name: name.trim(), tag: normalizedTag }
  if (type === 'clan') {
    if (typeof badgeUrl === 'string') favorite.badgeUrl = badgeUrl
    if (clanLevel !== undefined && Number.isFinite(Number(clanLevel))) {
      favorite.clanLevel = Number(clanLevel)
    }
  } else {
    for (const [field, value] of Object.entries({ townHallLevel, expLevel })) {
      if (value !== undefined && Number.isFinite(Number(value))) {
        favorite[field] = Number(value)
      }
    }
  }

  if (existingIndex >= 0) favorites[existingIndex] = favorite
  else favorites.push(favorite)

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
  return favorites
}

export function removeFavorite(type, tag) {
  const normalizedTag = normalizeTag(tag)
  const favorites = getFavorites().filter((favorite) =>
    favorite.type !== type || favorite.tag !== normalizedTag
  )

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
  return favorites
}
