import cors from '@fastify/cors'
import Fastify, { type FastifyInstance } from 'fastify'

import { createPrismaCalendarSource, type CalendarSource } from './calendar.js'
import prismaPlugin from './plugins/prisma.js'
import { createCalendarRoutes } from './routes/calendar.js'
import { healthRoutes } from './routes/health.js'

// Le front de développement tourne sur 5182 (voir frontend/vite.config.ts).
const DEV_ORIGINS = ['http://localhost:5182', 'http://127.0.0.1:5182']

/**
 * Origines autorisées : CORS_ORIGIN (liste séparée par des virgules) ou le dev.
 * Jamais "*" : l'API ne doit pas être lisible par n'importe quel site.
 */
function resolveCorsOrigins(): string[] {
  const configured = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  if (configured.length > 0) {
    if (process.env.NODE_ENV === 'production' && configured.includes('*')) {
      throw new Error('CORS_ORIGIN ne peut pas contenir "*" en production.')
    }
    return configured
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('CORS_ORIGIN doit lister au moins une origine en production.')
  }

  return DEV_ORIGINS
}

export type BuildServerOptions = {
  logger?: boolean
  /** Remplaçable dans les tests pour éviter une base de données. */
  calendarSource?: CalendarSource
}

export async function buildServer(options: BuildServerOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger === false ? false : { level: process.env.LOG_LEVEL ?? 'info' },
  })

  await app.register(cors, {
    origin: resolveCorsOrigins(),
    methods: ['GET', 'HEAD', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
    maxAge: 86_400,
  })

  let calendarSource = options.calendarSource

  if (!calendarSource) {
    await app.register(prismaPlugin)
    calendarSource = createPrismaCalendarSource(app.prisma)
  }

  await app.register(createCalendarRoutes(calendarSource))
  await app.register(healthRoutes)

  return app
}
