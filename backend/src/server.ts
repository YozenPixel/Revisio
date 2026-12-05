import 'dotenv/config'

import { buildServer } from './app.js'

const app = await buildServer()

const DEFAULT_PORT = 3000

// Un PORT absent, vide ou à 0 vient d'un environnement hérité, pas d'un choix :
// le serveur reprend son port par défaut au lieu de refuser de démarrer.
const requestedPort = (process.env.PORT ?? '').trim()
const parsedPort = requestedPort === '' ? DEFAULT_PORT : Number(requestedPort)
const port =
  Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65_535 ? parsedPort : DEFAULT_PORT

const host = (process.env.HOST ?? '').trim() || '0.0.0.0'

if (port !== parsedPort) {
  app.log.warn({ PORT: process.env.PORT, host }, `PORT inutilisable, écoute sur ${DEFAULT_PORT}`)
}

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  app.log.info({ signal }, 'arrêt du serveur')
  await app.close()
}

process.once('SIGINT', () => void shutdown('SIGINT'))
process.once('SIGTERM', () => void shutdown('SIGTERM'))

try {
  await app.listen({ port, host })
} catch (error) {
  app.log.error(error)
  process.exit(1)
}
