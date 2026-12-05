# Backend Revisio

API **de contenu public** en lecture seule. Les plannings, matières et réglages
de l'élève restent dans le `localStorage` du navigateur : ce service ne stocke
aucune donnée personnelle et ne sert pas à synchroniser les appareils.

- Node.js ≥ 20.19, TypeScript strict, Fastify 5, Prisma 6
- SQLite en développement, PostgreSQL en production
- CORS explicite (`CORS_ORIGIN`, jamais `*`)

## Démarrage

```powershell
cd backend
Copy-Item .env.example .env
bun install            # ou npm install
bun run db:migrate     # crée la base, applique les migrations et sème l'année
bun run dev
```

| Script | Rôle |
| --- | --- |
| `dev` | serveur en veille, rechargé à chaque sauvegarde |
| `build` / `start` | compilation TypeScript puis exécution de `dist/` |
| `typecheck` | `src/`, `test/` et `prisma/` en mode strict |
| `test` | tests HTTP via `app.inject()`, sans base de données |
| `db:migrate` | migrations Prisma (dev) |
| `db:seed` | réécrit l'année scolaire et ses dates |
| `db:studio` | explorateur de base |
| `db:pg:generate` | client Prisma depuis la variante PostgreSQL du schéma |
| `db:pg:push` | crée les tables PostgreSQL (`--skip-generate`) |
| `db:pg:deploy` | `db:pg:push` puis `db:pg:seed`, pour une commande de release |

## Routes

| Route | Description |
| --- | --- |
| `GET /api/health` | vivacité, ne dépend d'aucune dépendance |
| `GET /api/health/ready` | disponibilité, exécute `SELECT 1` |
| `GET /api/calendar` | année scolaire, périodes, pauses, examens |

`/api/calendar` renvoie un `ETag` et `Cache-Control: public, max-age=300,
stale-while-revalidate=86400`. Il répond `503 calendar_unavailable` quand la
base n'est pas encore semée : le frontend garde alors son calendrier embarqué
(`frontend/src/lib/calendrier.ts`), qui est aussi la source du seed.

## Passer à PostgreSQL et déployer

Prisma ne permet pas de choisir `provider` depuis une variable d'environnement.
Le développement reste sur SQLite ; la production génère une variante du même
schéma avec `provider = "postgresql"` :

```sh
bun run db:pg:generate   # écrit prisma/schema.postgres.prisma (non versionné)
bun run db:pg:deploy     # crée les tables puis sème l'année scolaire
```

`db:pg:*` lit `DATABASE_URL` ; pointer vers une base PostgreSQL avant de lancer.
Les modèles n'utilisent aucun type spécifique à SQLite. `db:pg:deploy` est la
commande de release : elle est idempotente, et `--skip-generate` évite que
`db push` réécrive `node_modules/.prisma` dans une image où l'application tourne
avec un utilisateur non privilégié.

### Docker

```sh
docker build -t revisio-api ./backend
docker run --rm -p 3000:3000 \
  -e DATABASE_URL="postgresql://…" \
  -e CORS_ORIGIN="https://revisio.example" \
  revisio-api
```

L'image régénère le client Prisma depuis la variante PostgreSQL au build. Elle
n'applique **pas** le schéma toute seule : sur Fly.io, Render ou un VPS, lancer
`bun run db:pg:deploy` dans une commande de release, avant le démarrage. Plusieurs
instances qui migrent en parallèle se disputeraient le schéma.

Variables obligatoires en production : `DATABASE_URL` et `CORS_ORIGIN` (origine
exacte du front, jamais `*`). Voir `.env.production.example`.

### Pourquoi `db push` et pas `migrate deploy` ?

Les migrations de `prisma/migrations/` sont générées pour SQLite. Tant que le
contenu est petit, semé depuis `prisma/seed.ts`, et que le schéma bouge peu,
`db push` + seed est le chemin le plus simple. Dès que le schéma devra évoluer
avec des données à conserver, générer de vraies migrations PostgreSQL depuis un
environnement connecté et passer à `migrate deploy`.

## Ce que ce service ne fait pas

Pas d'authentification, pas d'écriture, pas de synchronisation. Ajouter l'un des
trois change le modèle de confidentialité et la gestion des conflits : c'est une
décision produit à prendre avant d'écrire la moindre route.
