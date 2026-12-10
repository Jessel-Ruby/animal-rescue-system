export const formatAnimalId = (id) =>
  'ANM-' + String(id).padStart(4, '0')

export const formatRequestId = (id) =>
  'REQ-' + String(id).padStart(4, '0')

// Accepts "17", "ANM-0017" or "anm-17" and returns 17, or null if invalid
export function parseAnimalId(text) {
  const m = String(text).trim().match(/^(?:anm-)?0*(\d+)$/i)
  return m ? Number(m[1]) : null
}