const DUBAI_OFFSET = '+04:00'

function hasExplicitTimezone(value: string): boolean {
  // Matches trailing Z/z or ±HH:MM offset
  return /([zZ]|[+-]\d{2}:\d{2})$/.test(value)
}

function isDateTimeLocal(value: string): boolean {
  // `datetime-local` often emits `YYYY-MM-DDTHH:mm` (no timezone)
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(value)
}

export function parseDubaiDateTimeString(value: string): Date | null {
  if (!value || typeof value !== 'string') return null

  // If the client sent an explicit timezone (e.g. `Z` or `+04:00`), trust it.
  if (hasExplicitTimezone(value)) {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
  }

  // If the client sent `datetime-local`, interpret it as Dubai local time.
  if (isDateTimeLocal(value)) {
    const withSeconds = value.length === 16 ? `${value}:00` : value
    const d = new Date(`${withSeconds}${DUBAI_OFFSET}`)
    return Number.isNaN(d.getTime()) ? null : d
  }

  // Fallback: Date.parse for other formats.
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function requireDubaiDateTime(value: string, fieldName = 'datetime'): Date {
  const d = parseDubaiDateTimeString(value)
  if (!d) throw new Error(`Invalid ${fieldName}`)
  return d
}

export function getDubaiHour(date: Date): number {
  // Stable Dubai hour regardless of server timezone/locale.
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dubai',
    hour: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const hour = parts.find(p => p.type === 'hour')?.value
  const h = hour ? Number(hour) : NaN
  return Number.isFinite(h) ? h : date.getUTCHours()
}

