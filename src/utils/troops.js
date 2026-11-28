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

const SQUAD_NAMES = new Set([
  'Barch Squad',
  'Giant Wizard Squad',
  'Wall Breaker Squad',
  'Minion Squad',
  'Balloon Squad',
  'Golem Witch Squad',
  'Hog Rider Squad',
  'Miner Squad',
  'Healer Squad',
  'P.E.K.K.A Titan Squad',
  'Dragons Squad',
  'Baby Dragon Squad',
])

export function isSuperTroop(troop) {
  return /^super\s/i.test(troop?.name || '')
}

export function isHeroPet(name) {
  return HERO_PET_NAMES.has(name)
}

export function isSquad(name) {
  return SQUAD_NAMES.has(name)
}
