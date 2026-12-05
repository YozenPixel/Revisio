// Contrat public de GET /api/calendar : types et schémas réutilisables.
//
// Miroir de frontend/src/lib/calendrier.ts. Le frontend garde ce contrat en
// double volontairement (il embarque un repli hors ligne) ; toute évolution ici
// doit être répercutée dans son validateur (frontend/src/lib/api.ts).

export type Periode = { n: number; from: string; to: string }

export type Pause = { label: string; from: string; to: string }

export type Examen = {
  id: string
  name: string
  detail: string
  date: string
  /** Date non encore confirmée par le ministère. */
  approx?: boolean
}

export type Calendar = {
  schoolYear: { label: string; from: string; to: string }
  periodes: Periode[]
  pauses: Pause[]
  examens: Examen[]
  updatedAt: string
}

const dateString = { type: 'string' } as const

/** Réponse 200 : le calendrier complet de l'année. */
export const calendarSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['schoolYear', 'periodes', 'pauses', 'examens', 'updatedAt'],
  properties: {
    schoolYear: {
      type: 'object',
      additionalProperties: false,
      required: ['label', 'from', 'to'],
      properties: { label: { type: 'string' }, from: dateString, to: dateString },
    },
    periodes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['n', 'from', 'to'],
        properties: { n: { type: 'integer' }, from: dateString, to: dateString },
      },
    },
    pauses: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['label', 'from', 'to'],
        properties: { label: { type: 'string' }, from: dateString, to: dateString },
      },
    },
    examens: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'name', 'detail', 'date'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          detail: { type: 'string' },
          date: dateString,
          approx: { type: 'boolean' },
        },
      },
    },
    updatedAt: { type: 'string', format: 'date-time' },
  },
} as const

/** Réponse 503 : la base n'est pas encore semée, le client garde son repli. */
export const unavailableSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['error', 'message'],
  properties: {
    error: { type: 'string' },
    message: { type: 'string' },
  },
} as const
