import type { FastifyInstance } from 'fastify'

const healthSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['status', 'service', 'version', 'uptime', 'timestamp'],
  properties: {
    status: { type: 'string' },
    service: { type: 'string' },
    version: { type: 'string' },
    uptime: { type: 'number' },
    timestamp: { type: 'string', format: 'date-time' },
  },
} as const

const readySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['status', 'database', 'checkedAt'],
  properties: {
    status: { type: 'string' },
    database: { type: 'string' },
    checkedAt: { type: 'string', format: 'date-time' },
  },
} as const

const unavailableSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['status', 'database', 'error', 'checkedAt'],
  properties: {
    status: { type: 'string' },
    database: { type: 'string' },
    error: { type: 'string' },
    checkedAt: { type: 'string', format: 'date-time' },
  },
} as const

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  // Vivacité : ne dépend d'aucune dépendance externe.
  app.get('/api/health', { schema: { response: { 200: healthSchema } } }, async (_request, reply) => {
    reply.header('cache-control', 'no-store')
    return {
      status: 'ok',
      service: 'revisio-api',
      version: process.env.npm_package_version ?? '0.1.0',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    }
  })

  // Disponibilité : vérifie réellement que la base répond.
  if (!app.hasDecorator('prisma')) return

  app.get(
    '/api/health/ready',
    { schema: { response: { 200: readySchema, 503: unavailableSchema } } },
    async (_request, reply) => {
      reply.header('cache-control', 'no-store')

      try {
        await app.prisma.$queryRaw`SELECT 1`
        return {
          status: 'ready',
          database: 'up',
          checkedAt: new Date().toISOString(),
        }
      } catch (error) {
        app.log.error({ err: error }, 'base de données injoignable')
        return reply.code(503).send({
          status: 'unavailable',
          database: 'down',
          error: 'database_unreachable',
          checkedAt: new Date().toISOString(),
        })
      }
    },
  )
}
