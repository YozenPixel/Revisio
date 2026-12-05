# Revisio

Un planificateur de révisions pour les élèves malgaches du collège et du lycée.
Une page sarcelle, un grand titre et une rangée de colonnes de jours qui défile
horizontalement, chacune remplie de cartes blanches avec une pastille de matière,
une pilule de durée et le total du jour. « Commencer mon planning » demande une
épreuve (matière, date, temps de révision total, durée de séance) et répartit les
séances sur les jours qui la précèdent. On peut ajouter, modifier, dupliquer,
cocher et supprimer une carte (avec annulation), et la faire glisser d'un jour à
l'autre. Tout le planning est enregistré dans le navigateur : pas de compte, pas de
synchronisation, pas de données mobiles consommées. Seul le calendrier scolaire
peut venir d'une API publique, avec un repli embarqué qui garde l'application
utilisable sans réseau.

Le projet est documenté côté produit dans [VISION.md](VISION.md) : ce que disent
les données sur la scolarité malgache, et les décisions qui en découlent.

## Le contexte malgache

L'interface est en **français**, langue des cours et des épreuves, avec une
identité malgache assumée dans le nom. Les choix qui en découlent :

- **Matières du programme réel** : Malagasy, Français, Anglais, Mathématiques,
  Physique-Chimie, SVT, Histoire-Géo, Philosophie (séries A, C, D).
- **Calendrier officiel** dans `src/lib/calendrier.ts` : les 5 périodes
  d'enseignement de l'année 2026-2027, les pauses, et les sessions du CEPE, du
  BEPC et du baccalauréat. La page Progrès affiche la période en cours et la
  prochaine épreuve nationale.
- **Aucune ressource distante indispensable** : pas de police Google Fonts, pas
  d'image. Tout tient dans la pile système et dans les icônes SVG du bundle. Le
  calendrier peut être rafraîchi par l'API, mais son repli est embarqué : sans
  réseau, rien ne manque. C'est un choix assumé pour un public où l'internet est
  minoritaire, cher et intermittent.
- **Hors ligne pour de vrai** : le planning vit dans `localStorage` et un
  service worker garde l'application elle-même en mémoire. Après une première
  ouverture avec du réseau, elle démarre sans connexion — utile quand l'électricité
  revient mais que le forfait data est épuisé. Le manifeste
  (`public/manifest.webmanifest`) et ses icônes la rendent installable sur
  l'écran d'accueil Android, sans passer par un store.

## Au-delà du tableau

- **Vues semaine et mois** (`/week`, `/mois`), commutées depuis l'en-tête (sous
  le héros sur téléphone). La semaine affiche lundi à dimanche avec glisser-
  déposer ; le mois montre tous les jours d'un coup d'œil et ouvre une journée
  sur le tableau.
- **Minuteur de concentration** (`/focus/<id de carte>`) : le bouton lecture
  d'une carte, ou « Lancer la concentration » dans son menu, ouvre un minuteur
  plein écran (blocs de concentration entrecoupés de pauses). À la fin du dernier
  bloc, la carte est marquée faite et le temps est enregistré. Quitter en cours
  de route conserve les minutes travaillées.
- **Limite du jour** : les journées au-delà de la limite (2 h par défaut)
  reçoivent un anneau chaud, une pilule « en trop » et un bouton
  **Rééquilibrer** qui déplace leurs dernières séances vers les jours les plus
  proches ayant de la place, sans jamais dépasser la date d'une épreuve. À régler
  dans Plus → Limite et minuteur.
- **Préparation à l'épreuve** sur chaque carte d'épreuve et sur la page Progrès :
  le temps révisé dans la matière pendant les trois semaines qui précèdent,
  rapporté à l'objectif de l'épreuve. Le remplissage clair montre ce qui reste
  prévu.
- **Progrès** (`/stats`) : temps par matière, série de jours, séances faites,
  prochaine épreuve, les 14 derniers jours face à la limite du jour, et les
  repères de l'année scolaire.
- **Matières** (`/subjects`) : ajouter, renommer, recolorer et changer l'icône.
- **Imprimer une semaine** (`/print?d=AAAA-MM-JJ`) : une feuille blanche d'une
  page, dimensionnée pour être photographiée proprement et imprimée en paysage.
- **Accueil** : un planning vide (Plus → Tout effacer) affiche un panneau de
  bienvenue à la place du tableau. Mettre `seedForNewUsers` à `false` dans
  `src/data.ts` pour ouvrir les nouveaux visiteurs dessus plutôt que sur
  l'exemple.
- **Guide de style** (`/styleguide`, lié depuis le menu Plus et les pieds de
  page) : chaque jeton et chaque composant, rendus en direct, en français.

## Lancer

```sh
bun install
bun run dev        # http://localhost:5182 (Vite + le Worker dans workerd)
bun run build      # dist/client (assets) + dist/revisio/index.js (Worker)
bun run test       # tests des fonctions pures (plan, dates, insights)
bun run typecheck  # tsc --noEmit
```

Sans Bun, `npm install` puis `npx vite` fonctionnent aussi, mais cela crée un
`package-lock.json` en plus du `bun.lock` existant.

## Modifier

- `src/data.ts` contient tous les textes, les matières par défaut, les choix de
  couleur et d'icône, les options de limite et de minuteur, le plan d'exemple et
  l'historique d'exemple. C'est là qu'on commence.
- `src/lib/calendrier.ts` contient le calendrier scolaire et les examens. C'est
  aussi le repli hors ligne de `GET /api/calendar`. Il faut le mettre à jour chaque
  année, quand le ministère publie les dates, ainsi que `backend/prisma/seed.ts`.
- `src/lib/store.ts` est le réducteur et la persistance `localStorage` (clé
  `revisio:v2` (l'état complet est migré automatiquement depuis les anciennes clés `study-planner:v2` puis `study-planner:v1`, qui restent en place pour compatibilité)).
  Remplacer son chargement et sa sauvegarde par des appels d'API permet de garder
  les plannings en base.
- `src/lib/plan.ts` répartit les séances avant une épreuve.
  `src/lib/insights.ts` porte les chiffres : charge du jour, rééquilibrage,
  préparation, série, temps par matière. `src/lib/focus.ts` découpe une séance en
  blocs de type Pomodoro.
- `src/lib/router.tsx` est un petit routeur History-API (`useRoute`, `navigate`,
  `Link`). Le Worker sert `index.html` pour tout chemin de l'application.
- `src/app/` contient les écrans : `Hero`, `Board`, `WeekView`, `MonthView`,
  `DayColumn`, `SessionCard`, `FocusTimer`, `StatsPage`, `SubjectsPage`,
  `PrintWeek`, `Onboarding`, `StyleGuide`, et les dialogues (`PlanDialog`,
  `ItemDialog`, `SubjectDialog`, `SettingsDialog`).
- `src/components/` est le système de design : `Button` (pill, primary,
  secondary, ghost, danger, glass, link, linkDark ; xs–lg ; loading),
  `IconButton`, `SubjectChip`, `Pill` / `DurationPill` / `TestPill` / `OverPill`,
  `DateBadge`, `Menu`, `Dialog`, `Field` / `FieldGroup` / `Input` / `Segmented` /
  `SubjectPicker` / `ColorPicker` / `IconPicker`, `Panel`, `PageHeader`,
  `StatTile`, `ProgressRing`, `ReadinessMeter`, `BarChart` / `DayBars`,
  `EmptyState`, `Toast` et `Logo`. Tout est visible sur `/styleguide`.
- `src/styles.css` contient les jetons : couleurs de page sarcelle, surfaces des
  colonnes et des cartes, pilules lavande et drapeau, rayons (`chip`, `card`,
  `column`, `dialog`), ombres, durées et courbes de mouvement, animations. Les
  ressorts sont dans `src/app/motion.ts`. La géométrie du tableau (largeur des
  colonnes, écart, fondus de bord) est un jeu de variables CSS en tête de
  `src/app/App.tsx`.
- Les dates sont formatées en `fr-FR` depuis `src/lib/dates.ts` ; les jours et
  mois visibles passent tous par là.
- Il n'y a pas de photo : toute l'imagerie est en icônes lucide et en CSS.
- Le mouvement respecte le réglage système « réduire les animations ».
- `src/worker/index.ts` est le Worker Cloudflare : il proxifie `/api` vers le
  backend Fastify quand `API_ORIGIN` est défini, répond un 404 JSON sinon, et sert
  l'application pour tout le reste.
- `scripts/sw.template.js` est le service worker ; `scripts/postbuild.mjs` en
  écrit la version finale dans `dist/client/sw.js` en y injectant la liste des
  fichiers du build. Il est enregistré par `src/main.tsx` **en production
  seulement**, pour ne pas intercepter les requêtes du serveur de développement.
  Les pages sont servies par le réseau d'abord (une nouvelle version apparaît
  donc dès qu'il y a du réseau) et par le cache hors ligne ; les fichiers, dont
  le nom contient une empreinte, viennent du cache d'abord.
- `public/manifest.webmanifest` et `public/icons/` décrivent l'application
  installable : nom, couleurs, icônes 192/512 et variante maskable. Ils sont
  précachés avec le reste du build par `postbuild.mjs`.

Pour essayer le mode hors ligne en local : `bun run build`, puis servir
`dist/client` (par exemple `npx serve dist/client`), ouvrir la page, puis couper
le réseau et recharger. Le serveur de développement (`bun run dev`) n'enregistre
délibérément pas de service worker.

## Backend de contenu (optionnel)

Le calendrier officiel peut être servi par `backend/` (Fastify + Prisma), sans
toucher aux plannings personnels qui restent dans `localStorage`.

En développement, copier `.dev.vars.example` en `.dev.vars` : le Worker proxifie
alors `/api` vers `http://localhost:3000`. Sans ce fichier, ou si le backend est
arrêté, `GET /api/calendar` échoue et l'application garde son calendrier
embarqué — c'est le comportement normal, pas une erreur visible.

En production, définir la variable `API_ORIGIN` du Worker (par exemple
`https://api.revisio.example`). La laisser vide désactive le proxy et sert uniquement
le calendrier embarqué.

## Déployer avec Freebuff Sites

`deploy.json` pointe déjà vers la sortie de build. Après `bun run build`,
déployer avec l'outil `sites_deploy` (ou l'API Sites) depuis ce dossier.
