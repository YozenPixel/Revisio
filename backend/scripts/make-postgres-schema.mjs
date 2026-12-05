// Génère une variante PostgreSQL du schéma Prisma pour la production.
//
// Prisma ne permet pas de choisir `provider` depuis une variable
// d'environnement. Le développement reste sur SQLite (zéro installation), et
// l'image de production est générée à partir du même fichier, avec le seul
// `provider` remplacé. Le fichier produit n'est pas versionné.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../prisma/schema.prisma', import.meta.url))
const target = fileURLToPath(new URL('../prisma/schema.postgres.prisma', import.meta.url))

const devSchema = readFileSync(source, 'utf8')
const sqliteProvider = 'provider = "sqlite"'

if (!devSchema.includes(sqliteProvider)) {
  console.error(`Schéma inattendu : "${sqliteProvider}" est absent de prisma/schema.prisma.`)
  process.exit(1)
}

const postgresSchema = devSchema.replace(sqliteProvider, 'provider = "postgresql"')
writeFileSync(target, postgresSchema)
console.log('prisma/schema.postgres.prisma écrit (provider = postgresql).')
