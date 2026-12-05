import 'dotenv/config'

import { PrismaClient } from '@prisma/client'

// Les mêmes dates que frontend/src/lib/calendrier.ts, qui reste le repli hors
// ligne. Modifier une année = modifier ce fichier puis `npm run db:seed`.
const YEAR = {
  id: '2026-2027',
  label: '2026 – 2027',
  from: '2026-09-07',
  to: '2027-06-30',
}

const PERIODES = [
  { n: 1, from: '2026-09-07', to: '2026-10-30' },
  { n: 2, from: '2026-11-09', to: '2026-12-23' },
  { n: 3, from: '2027-01-04', to: '2027-02-26' },
  { n: 4, from: '2027-03-01', to: '2027-04-30' },
  { n: 5, from: '2027-05-10', to: '2027-06-30' },
]

const PAUSES = [
  { label: 'Vacances de la Toussaint', from: '2026-10-31', to: '2026-11-08' },
  { label: 'Vacances de Noël', from: '2026-12-24', to: '2027-01-03' },
  { label: 'Vacances de Pâques', from: '2027-03-25', to: '2027-04-04' },
  { label: 'Pause entre les périodes 4 et 5', from: '2027-05-01', to: '2027-05-09' },
]

const EXAMENS = [
  { slug: 'cepe', name: 'CEPE', detail: 'Fin du primaire', date: '2027-06-15', approx: false },
  { slug: 'bepc', name: 'BEPC', detail: 'Fin du collège', date: '2027-07-05', approx: false },
  { slug: 'bac', name: 'Baccalauréat', detail: 'Séries A, C et D', date: '2027-07-12', approx: true },
]

const prisma = new PrismaClient()

async function main(): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.schoolYear.upsert({
      where: { id: YEAR.id },
      update: { label: YEAR.label, from: YEAR.from, to: YEAR.to },
      create: YEAR,
    })

    // Une année fait foi : on remplace ses enfants pour rester idempotent.
    await tx.periode.deleteMany({ where: { yearId: YEAR.id } })
    await tx.pause.deleteMany({ where: { yearId: YEAR.id } })
    await tx.examen.deleteMany({ where: { yearId: YEAR.id } })

    for (const periode of PERIODES) {
      await tx.periode.create({ data: { ...periode, yearId: YEAR.id } })
    }
    for (const pause of PAUSES) {
      await tx.pause.create({ data: { ...pause, yearId: YEAR.id } })
    }
    for (const examen of EXAMENS) {
      await tx.examen.create({ data: { ...examen, yearId: YEAR.id } })
    }
  })

  console.log(`Année ${YEAR.label} semée : ${PERIODES.length} périodes, ${PAUSES.length} pauses, ${EXAMENS.length} examens.`)
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
