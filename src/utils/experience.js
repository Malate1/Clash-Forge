export const MAX_EXPERIENCE_LEVEL = 500

export function getTotalExperienceAtLevel(level) {
  const parsedLevel = Number(level)
  if (!Number.isInteger(parsedLevel) || parsedLevel < 1) return null

  const boundedLevel = Math.min(parsedLevel, MAX_EXPERIENCE_LEVEL)
  if (boundedLevel === 1) return 0
  if (boundedLevel <= 201) {
    return (boundedLevel - 1) * (boundedLevel - 2) * 25 + 30
  }
  if (boundedLevel <= 299) {
    const levelsAbove200 = boundedLevel - 200
    return 250 * levelsAbove200 ** 2 + 9250 * levelsAbove200 + 985530
  }

  const levelsAbove300 = boundedLevel - 300
  return 500 * levelsAbove300 ** 2 + 59500 * levelsAbove300 + 4410530
}
