const TAG_AGE_BANDS = [
  { minLength: 3, maxLength: 4, firstYear: 2012, lastYear: 2012, era: 'Early–mid 2012', confidence: 'Low' },
  { minLength: 5, maxLength: 6, firstYear: 2012, lastYear: 2014, era: 'Legacy tag; roughly 2012–2014', confidence: 'Very low' },
  { minLength: 7, maxLength: 7, firstYear: 2012, lastYear: 2014, era: 'Late 2012–2014', confidence: 'Low' },
  { minLength: 8, maxLength: 8, firstYear: 2013, lastYear: 2014, era: '2013–2014', confidence: 'Low' },
  { minLength: 9, maxLength: Infinity, firstYear: 2015, lastYear: null, era: '2015 or later', confidence: 'Very low' }
]

export function estimateTagAge(rawTag, currentYear = new Date().getFullYear()) {
  const tag = String(rawTag ?? '')
    .trim()
    .toUpperCase()
    .replace(/^#/, '')
    .replace(/\s/g, '')
    .replace(/O/g, '0')

  if (!/^[A-Z0-9]{3,}$/.test(tag)) return null

  const band = TAG_AGE_BANDS.find(
    ({ minLength, maxLength }) => tag.length >= minLength && tag.length <= maxLength
  )

  if (!band) return null

  const maxAge = Math.max(0, currentYear - band.firstYear)
  const minAge = band.lastYear === null
    ? 0
    : Math.max(0, currentYear - band.lastYear - 1)

  return {
    tagLength: tag.length,
    era: band.era,
    confidence: band.confidence,
    minAge,
    maxAge,
    ageLabel: band.lastYear === null
      ? `Up to ${maxAge} years old`
      : minAge === maxAge
        ? `About ${maxAge} years old`
        : `About ${minAge}–${maxAge} years old`
  }
}
