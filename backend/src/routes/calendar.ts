import { createHash } from 'node:crypto'

import type { FastifyInstance } from 'fastify'

import type { CalendarSource } from '../calendar.js'
import { calendarSchema, unavailableSchema, type Calendar } from '../shared/calendar.js'

function isFresh(ifNoneMatch: string | undefined, etag: string): boolean {
  if (!ifNoneMatch) return false
  return ifNoneMatch
    .split(',')
    .map((candidate) => candidate.trim())
    .some((candidate) => candidate === etag || candidate === `W/${etag}`)
}

export function createCalendarRoutes(source: CalendarSource) {
  return async function calendarRoutes(app: FastifyInstance): Promise<void> {
    app.get(
      '/api/calendar',
      {
        schema: {
          response: { 200: calendarSchema, 304: { type: 'null' }, 503: unavailableSchema },
        },
      },
      async (request, reply) => {
        let calendar: Calendar | null
        try {
          calendar = await source.load()
        } catch (error) {
          app.log.error({ err: error }, 'lecture du calendrier impossible')
          calendar = null
        }

        if (!calendar) {
          return reply.code(503).header('cache-control', 'no-store').send({
            error: 'calendar_unavailable',
            message: 'Le calendrier scolaire n’est pas encore publié. Le client utilise ses données embarquées.',
          })
        }

        const etag = `"${createHash('sha256').update(JSON.stringify(calendar)).digest('base64url').slice(0, 22)}"`
        reply.header('etag', etag)
        reply.header('cache-control', 'public, max-age=300, stale-while-revalidate=86400')

        if (isFresh(request.headers['if-none-match'], etag)) {
          return reply.code(304).send()
        }

        return calendar
      },
    )
  }
}
