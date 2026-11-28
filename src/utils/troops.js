const HERO_PET_NAMES = new Set([
  'L.A.S.S.I',
  'Electro Owl',
  'Mighty Yak',
  'Unicorn',
  'Frosty',
  'Diggy',
  'Poison Lizard',
  'Phoenix',
  'Sneezy',
  'Spirit Fox',
  'Angry Jelly',
  'Greedy Raven',
])

export function isSuperTroop(troop) {
  return /^super\s/i.test(troop?.name || '')
}

export function isHeroPet(name) {
  return HERO_PET_NAMES.has(name)
}
