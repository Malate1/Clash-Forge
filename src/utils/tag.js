export function normalizeTag(raw) {
  if (!raw) return ''
  return raw.trim().toUpperCase().replace(/^#/, '').replace(/O/g, '0')
}
