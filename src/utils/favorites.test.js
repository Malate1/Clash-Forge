import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { addFavorite, getFavorites, isFavorite, removeFavorite } from './favorites.js'

const originalWindow = globalThis.window
let storedValue

function installStorage() {
  storedValue = null
  globalThis.window = {
    localStorage: {
      getItem: () => storedValue,
      setItem: (_key, value) => {
        storedValue = value
      }
    }
  }
}

afterEach(() => {
  if (originalWindow === undefined) delete globalThis.window
  else globalThis.window = originalWindow
})

test('saves normalized clan and player favorites without duplicates', () => {
  installStorage()

  addFavorite({ type: 'clan', name: 'First Clan', tag: '#abO' })
  addFavorite({ type: 'clan', name: 'Updated Clan', tag: 'AB0' })
  addFavorite({ type: 'player', name: 'Chief', tag: '#AB0' })

  assert.deepEqual(getFavorites(), [
    { type: 'clan', name: 'Updated Clan', tag: 'AB0' },
    { type: 'player', name: 'Chief', tag: 'AB0' }
  ])
  assert.equal(isFavorite('clan', '#abO'), true)
  assert.equal(isFavorite('player', '#abO'), true)
})

test('removes only the matching type and tag', () => {
  installStorage()
  addFavorite({ type: 'clan', name: 'Clan', tag: '#2PP' })
  addFavorite({ type: 'player', name: 'Player', tag: '#2PP' })

  assert.deepEqual(removeFavorite('clan', '#2PP'), [
    { type: 'player', name: 'Player', tag: '2PP' }
  ])
})

test('stores profile details for clan and player favorites', () => {
  installStorage()

  addFavorite({
    type: 'clan',
    name: 'Clan',
    tag: '#2PP',
    badgeUrl: 'https://assets.clashk.ing/badge.png',
    clanLevel: 12
  })
  addFavorite({
    type: 'player',
    name: 'Player',
    tag: '#2PP0LYQ',
    townHallLevel: 17,
    expLevel: 230
  })

  assert.deepEqual(getFavorites(), [
    {
      type: 'clan',
      name: 'Clan',
      tag: '2PP',
      badgeUrl: 'https://assets.clashk.ing/badge.png',
      clanLevel: 12
    },
    {
      type: 'player',
      name: 'Player',
      tag: '2PP0LYQ',
      townHallLevel: 17,
      expLevel: 230
    }
  ])
})

test('reports malformed saved favorite data', () => {
  installStorage()
  storedValue = '{invalid'

  assert.throws(() => getFavorites(), /could not be read/)
})
