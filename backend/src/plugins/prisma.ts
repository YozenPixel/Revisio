import { PrismaClient } from '@prisma/client'
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient
  }
}

/**
 * Un seul client Prisma par serveur, fermé avec l'application.
 * Prisma ne se connecte qu'à la première requête : un backend démarré sans
 * base reste joignable sur /api/health et répond 503 sur /api/health/ready.
 */
export default fp(
  async (app) => {
    const prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    })

    app.decorate('prisma', prisma)
    app.addHook('onClose', async () => {
      await prisma.$disconnect()
    })
  },
  { name: 'prisma' },
)
