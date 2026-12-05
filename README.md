# Revisio

Planificateur de révisions pour les élèves malgaches du collège et du lycée (BEPC, baccalauréat). Revisio aide à organiser le travail avant chaque épreuve, reste utilisable hors ligne, sans compte, et reste économe en données mobiles — un choix important quand la connexion est chère ou intermittente et que les coupures d'électricité compliquent le quotidien.

## Présentation

Revisio répartit les séances de révision sur les jours qui précèdent une épreuve, en s'appuyant sur les périodes et les examens officiels du calendrier scolaire. L'application permet de suivre ses progrès et de gérer ses matières au fil de l'année. Tout le planning reste dans le navigateur (`localStorage`) : aucune donnée personnelle ne part sur le serveur. Le backend ne sert que du contenu public en lecture seule.

## Architecture

- `frontend/` : application React + Vite, servie par un Worker Cloudflare, avec un service worker pour le mode hors ligne.
- `backend/` : API Fastify + Prisma (contenu public en lecture seule : calendrier scolaire, périodes, pauses, examens).

## Structure

| Dossier | Rôle |
| --- | --- |
| `frontend/` | Application React + Vite, Worker Cloudflare, service worker hors ligne. Voir `frontend/README.md` et `frontend/VISION.md`. |
| `backend/` | API de **contenu public** en lecture seule (Fastify + Prisma) : calendrier scolaire, périodes, pauses, examens. Voir `backend/README.md`. |
| `.github/workflows/ci.yml` | Typecheck, tests et build des deux paquets à chaque push et pull request. |

## Démarrer

```powershell
# Frontend - http://localhost:5182
cd frontend
bun install
bun run dev

# Backend - http://localhost:3000
cd backend
Copy-Item .env.example .env
bun install
bun run db:migrate
bun run dev
```

Pour que le frontend interroge le backend en développement, copier `frontend/.dev.vars.example` en `frontend/.dev.vars`. Sans ce fichier, il utilise son calendrier embarqué : c'est un fonctionnement normal, pas une erreur.

## Vérifier

```powershell
cd backend;  bun run typecheck; bun run test
cd ..\frontend; bun run typecheck; bun run build
```

La CI exécute exactement ces commandes sur GitHub. Le déploiement du backend (PostgreSQL, Docker, variables de production) est documenté dans `backend/README.md`.
