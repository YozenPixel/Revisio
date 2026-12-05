# Vision — Revisio, un planificateur de révisions pour les jeunes de Madagascar

Ce document fige la référence du projet avant les adaptations : ce que disent les
données sur la scolarité malgache, ce que cela change pour l'application, et ce
qui a été implémenté.

## 1. Le public

Un élève de lycée ou de collège malgache, de 11 à 19 ans, qui prépare le BEPC ou
le baccalauréat. Il travaille sur un téléphone Android d'entrée de gamme, souvent
partagé, avec un forfait data limité, dans un logement où l'électricité est
coupée plusieurs heures par jour.

## 2. Ce que disent les données

### Le système et ses examens

- Le système est organisé en **5 ans de primaire (CEPE)**, **4 ans de collège
  (BEPC)** et **3 ans de lycée (baccalauréat général)**, avec les séries A
  (littéraire) et C/D (scientifiques).
  — [Loi n° 2022-018 d'orientation générale du système éducatif](https://www.education.gov.mg/wp-content/uploads/2024/07/loi-2022-018-du-30-janvier-2023-2.pdf)
- Les résultats sont faibles et en baisse : **58,86 % de réussite au baccalauréat
  général en 2024**. Au BEPC, les moyennes tournent autour de **5/20 en
  mathématiques et 6/20 en français**.
  — [Rapport de synthèse UNESCO/IBE, 2024](https://www.ibe.unesco.org/sites/default/files/medias/fichiers/2024/11/RAPPORT%20DE%20SYNTHESE%20-%20VF.pdf)
- En 2019, **97 % des enfants de 10 ans ne pouvaient pas lire et comprendre un
  texte simple**. 82 % des élèves sont sous le seuil suffisant en français, 78 %
  en mathématiques. — même source
- L'écart public/privé est net : au CEPE 56,9 % de réussite dans le public
  contre 80,6 % dans le privé ; au bac, 47,4 % contre 54,7 %.
  — [Note budgétaire Éducation, UNICEF](https://www.unicef.org/madagascar/media/9491/file/Budget%20brief%20%C3%89ducation.pdf)

**Ce que ça change.** L'application ne doit pas supposer un élève autonome et
bien outillé : elle doit **dire quoi faire** (quelle technique, quel jour), pas
seulement stocker des cases. Les techniques de révision proposées doivent être
celles quirattrapent un retard scolaire (relire le cours, refaire les exercices,
annales), pas des méthodes de luxe.

### Le calendrier scolaire réel

L'année n'est **pas** découpée en trimestres : depuis 2022-2023 elle est en
**périodes d'enseignement** (5 en 2026-2027), avec des pauses courtes et
fréquentes. Le calendrier officiel 2026-2027 :

| Période | Dates |
| --- | --- |
| Rentrée des élèves | lundi 7 septembre 2026 |
| Période 1 | 7 sept. – 30 oct. 2026 |
| Pause de la Toussaint | 31 oct. – 8 nov. 2026 |
| Période 2 | 9 nov. – 23 déc. 2026 |
| Vacances de Noël | 24 déc. 2026 – 3 janv. 2027 |
| Période 3 | 4 janv. – 26 févr. 2027 |
| Période 4 | 1 mars – 30 avril 2027 (pause de Pâques 25 mars – 4 avril) |
| Pause inter-périodes | 1 – 9 mai 2027 |
| Période 5 | 10 mai – 30 juin 2027 |
| Grandes vacances | à partir du 1er juillet 2027 |

Examens officiels : **CEPE le 15 juin 2027**, **BEPC du 5 au 8 juillet 2027**,
baccalauréat en juillet 2027 (dates publiées plus tard).
— [L'Express de Madagascar, calendrier 2026-2027](https://www.lexpress.mg/2026/06/education-le-calendrier-scolaire.html),
[Midi Madagasikara](https://midi-madagasikara.mg/calendrier-scolaire-2026-2027-les-grandes-vacances-decalees-dune-semaine)

**Ce que ça change.** Le découpage « semaine / mois » reste juste, mais les
repères de l'année affichés à l'élève doivent être **ses** périodes et **ses**
examens, pas un trimestre français. Les vacances courtes sont des fenêtres de
rattrapage : c'est là qu'un élève en difficulté peut refaire surface.

### La contrainte technique, qui est la vraie contrainte

- **20,4 %** de la population utilise internet (fin 2025) ; **18,7 %** en 2024
  selon l'UIT. — [DataReportal, Digital 2026: Madagascar](https://datareportal.com/reports/digital-2026-madagascar)
- La 4G couvre **34,6 %** de la population (2024), contre 75,2 % en moyenne
  africaine ; la 3G/4G couvre environ 81 % de la population en 2026 mais **66 %
  des gens couverts n'utilisent pas internet** (prix des terminaux et des
  forfaits). — [Data Landscapers, Madagascar status](https://corpus.data-landscapers.io/reports/MDG/MDG-status.html)
- Le forfait mobile coûtait **6,28 % du RNB par habitant par mois** en 2023,
  plus de trois fois la cible d'abordabilité de 2 % ; le forfait 5 Go le moins
  cher représentait **12,49 % du revenu mensuel moyen** en 2025.
- **Délestage** : les coupures tournantes de la JIRAMA durent depuis mi-2024, et
  l'opérateur ne prévoit pas d'amélioration visible avant fin 2026.
  — même source

**Ce que ça change.** Trois décisions non négociables :

1. **Aucune requête réseau superflue.** Une police Google Fonts bloque le
   premier rendu et coûte des données à chaque visite à froid : elle est
   supprimée au profit de la pile système.
2. **Tout reste sur l'appareil.** Le planning est déjà en `localStorage` : on
   garde ce choix, il est le bon ici. Pas de compte, pas de serveur, pas de
   synchronisation facturée en data.
3. **Léger et sobre.** Pas d'images, animations discrètes respectant
   « réduire les animations », interface lisible sur un petit écran.

### La langue

Le français est la langue de scolarisation et des épreuves ; le malgache est la
langue du quotidien. Une interface uniquement en anglais était le principal
obstacle à l'usage réel.

**Ce que ça change.** Toute l'interface passe en **français**, avec une identité
malgache assumée dans le nom et les accents chaleureux, et le vocabulaire des
matières et des épreuves tel qu'il est employé en classe.

## 3. Décisions d'adaptation

| Avant | Après | Pourquoi |
| --- | --- | --- |
| Anglais | Français | langue des cours et des examens |
| « Study Planner » | **Revisio** | court, évocateur de révision, prononçable en français |
| Chimie, Biologie, Anglais, Histoire… | Malagasy, Français, Anglais, Mathématiques, Physique-Chimie, SVT, Histoire-Géographie, Philosophie | programme réel du collège/lycée |
| « test », « revision » | « épreuve », « révision », « annales » | vocabulaire de classe |
| Échantillon sur la Première Guerre mondiale | échantillon bac blanc / BEPC (génétique, dissertation, annales) | parlant pour un élève malgache |
| Dates `en-GB` | `fr-FR` | format de date local |
| Police Inter via Google Fonts | pile système | coupures, data chère, premier rendu |
| Aucun repère de l'année | périodes et examens officiels 2026-2027 | l'élève voit où il en est |

## 4. Ce qui n'est pas fait, et pourquoi

- **Hors-ligne complet (service worker)** : le planning survit déjà à une
  coupure (données locales) ; rendre l'application installable hors-ligne est la
  prochaine étape utile, mais c'est un chantier à part.
- **Malagache dans l'interface** : le choix est le français, langue des épreuves.
  Une bascule malgache serait une fonctionnalité à part entière, à faire avec des
  locuteurs natifs plutôt qu'en traduction automatique.
- **Synchronisation multi-appareils** : coûteuse en données et suppose un compte.
  Contraire à la contrainte principale.
- **Annales et corrigés** : le contenu pédagogique reste à produire avec des
  enseignants ; l'application ne fait que l'organiser.
