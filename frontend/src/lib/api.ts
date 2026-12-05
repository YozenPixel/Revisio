import type { Calendar, Examen, Pause, Periode } from './calendrier'

// Relative by default: the Cloudflare Worker proxies /api to the backend
// (see src/worker/index.ts) so no CORS is involved in the browser.
const configuredBase = import.meta.env.VITE_API_BASE as string | undefined
const API_BASE = (configuredBase ?? '/api').replace(/\/+$/, '')

function isDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isPeriode(value: unknown): value is Periode {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Record<string, unknown>
  return typeof p.n === 'number' && isDate(p.from) && isDate(p.to)
}

function isPause(value: unknown): value is Pause {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Record<string, unknown>
  return typeof p.label === 'string' && isDate(p.from) && isDate(p.to)
}

function isExamen(value: unknown): value is Examen {
  if (typeof value !== 'object' || value === null) return false
  const e = value as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.name === 'string' &&
    typeof e.detail === 'string' &&
    isDate(e.date) &&
    (e.approx === undefined || typeof e.approx === 'boolean')
  )
}

function isCalendar(value: unknown): value is Calendar {
  if (typeof value !== 'object' || value === null) return false
  const c = value as Record<string, unknown>
  const year = c.schoolYear as Record<string, unknown> | undefined

  return (
    typeof year === 'object' &&
    year !== null &&
    typeof year.label === 'string' &&
    isDate(year.from) &&
    isDate(year.to) &&
    Array.isArray(c.periodes) &&
    c.periodes.every(isPeriode) &&
    Array.isArray(c.pauses) &&
    c.pauses.every(isPause) &&
    Array.isArray(c.examens) &&
    c.examens.every(isExamen)
  )
}

/**
 * Fetches the shared calendar. Returns null on any failure: the caller keeps
 * the bundled calendar, so the app never depends on the network.
 */
export async function fetchCalendar(signal?: AbortSignal): Promise<Calendar | null> {
  const timeout = AbortSignal.timeout(5_000)
  const composite = signal ? AbortSignal.any([signal, timeout]) : timeout

  try {
    const response = await fetch(`${API_BASE}/calendar`, {
      signal: composite,
      headers: { accept: 'application/json' },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json()
    return isCalendar(payload) ? payload : null
  } catch {
    return null
  }
}
