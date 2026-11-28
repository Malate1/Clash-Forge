const STORAGE_PREFIX = 'clash-forge:war-plan:v1:'
const BACKUP_FORMAT = 'clash-forge-war-plan'
const BACKUP_VERSION = 1

function isValidAssignment(assignment) {
  return Boolean(
    assignment &&
    typeof assignment.attackerTag === 'string' &&
    typeof assignment.targetTag === 'string' &&
    Number.isInteger(Number(assignment.attackNumber)) &&
    Number(assignment.attackNumber) > 0 &&
    typeof assignment.note === 'string' &&
    typeof assignment.fallbackTag === 'string',
  )
}

export function readWarPlan(warKey) {
  const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${warKey}`)
  if (!raw) return []
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed) || !parsed.every(isValidAssignment)) {
    throw new Error('Saved war plan data is invalid.')
  }
  return parsed
}

export function saveWarPlan(warKey, assignments) {
  if (!Array.isArray(assignments) || !assignments.every(isValidAssignment)) {
    throw new Error('War plan assignments are invalid.')
  }
  window.localStorage.setItem(`${STORAGE_PREFIX}${warKey}`, JSON.stringify(assignments))
}

export function parseWarPlanBackup(value, warKey) {
  let backup
  try {
    backup = JSON.parse(value)
  } catch {
    throw new Error('The selected file is not valid JSON.')
  }
  if (
    backup?.format !== BACKUP_FORMAT ||
    backup?.version !== BACKUP_VERSION ||
    backup?.warKey !== warKey ||
    !Array.isArray(backup.assignments) ||
    !backup.assignments.every(isValidAssignment)
  ) {
    throw new Error('This backup does not match the current war or has an unsupported format.')
  }
  return backup.assignments
}

export function makeWarPlanBackup(warKey, assignments) {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    warKey,
    assignments,
  }
}
