import type { ISODate } from './dates'

// The real Malagasy school year. Since 2022-2023 the year is split into
// périodes d'enseignement (bimestres) rather than trimesters, with short and
// frequent breaks. Dates below are the official ones for 2026-2027 and the
// national exam sessions announced by the ministry.
//
// These values are also the offline fallback: the backend serves the same
// calendar on GET /api/calendar, and the app keeps working when it cannot be
// reached (bus, no data plan). Update both places when the ministry publishes
// a new year.

export type Periode = { n: number; from: ISODate; to: ISODate }
export type Pause = { label: string; from: ISODate; to: ISODate }
export type Examen = {
  id: string
  name: string
  detail: string
  /** Written exams start here; the whole session is a few days around it. */
  date: ISODate
  /** The ministry has not published the exact date yet. */
  approx?: boolean
}

/** Payload of GET /api/calendar, and the shape used everywhere in the app. */
export type Calendar = {
  schoolYear: { label: string; from: ISODate; to: ISODate }
  periodes: Periode[]
  pauses: Pause[]
  examens: Examen[]
}

export const schoolYear = { label: '2026 – 2027', from: '2026-09-07', to: '2027-06-30' }

export const periodes: Periode[] = [
  { n: 1, from: '2026-09-07', to: '2026-10-30' },
  { n: 2, from: '2026-11-09', to: '2026-12-23' },
  { n: 3, from: '2027-01-04', to: '2027-02-26' },
  { n: 4, from: '2027-03-01', to: '2027-04-30' },
  { n: 5, from: '2027-05-10', to: '2027-06-30' },
]

export const pauses: Pause[] = [
  { label: 'Vacances de la Toussaint', from: '2026-10-31', to: '2026-11-08' },
  { label: 'Vacances de Noël', from: '2026-12-24', to: '2027-01-03' },
  { label: 'Vacances de Pâques', from: '2027-03-25', to: '2027-04-04' },
  { label: 'Pause entre les périodes 4 et 5', from: '2027-05-01', to: '2027-05-09' },
]

export const examens: Examen[] = [
  { id: 'cepe', name: 'CEPE', detail: 'Fin du primaire', date: '2027-06-15' },
  { id: 'bepc', name: 'BEPC', detail: 'Fin du collège', date: '2027-07-05' },
  { id: 'bac', name: 'Baccalauréat', detail: 'Séries A, C et D', date: '2027-07-12', approx: true },
]

/** The calendar bundled with the app, used until (or instead of) the API. */
export const bundledCalendar: Calendar = { schoolYear, periodes, pauses, examens }

/** The période a day falls in, or null during the holidays. */
export function periodeFor(date: ISODate, calendar: Calendar = bundledCalendar): Periode | null {
  return calendar.periodes.find((p) => date >= p.from && date <= p.to) ?? null
}

/** The break a day falls in, or null during term time. */
export function pauseFor(date: ISODate, calendar: Calendar = bundledCalendar): Pause | null {
  return calendar.pauses.find((p) => date >= p.from && date <= p.to) ?? null
}

/** The next national exam on or after today, if the year's dates are known. */
export function nextExamen(today: ISODate, calendar: Calendar = bundledCalendar): Examen | null {
  return calendar.examens.find((e) => e.date >= today) ?? null
}
