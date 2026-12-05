import type { PrismaClient } from '@prisma/client'

import type { Calendar } from './shared/calendar.js'

/** Indirection volontaire : les tests injectent une source sans base. */
export interface CalendarSource {
  load(): Promise<Calendar | null>
}

export function createPrismaCalendarSource(prisma: PrismaClient): CalendarSource {
  return {
    async load(): Promise<Calendar | null> {
      // La dernière année connue fait foi (une seule en pratique).
      const year = await prisma.schoolYear.findFirst({
        orderBy: { from: 'desc' },
        include: {
          periodes: { orderBy: { n: 'asc' } },
          pauses: { orderBy: { from: 'asc' } },
          examens: { orderBy: { date: 'asc' } },
        },
      })

      if (!year) return null

      return {
        schoolYear: { label: year.label, from: year.from, to: year.to },
        periodes: year.periodes.map((p) => ({ n: p.n, from: p.from, to: p.to })),
        pauses: year.pauses.map((p) => ({ label: p.label, from: p.from, to: p.to })),
        examens: year.examens.map((e) => ({
          id: e.slug,
          name: e.name,
          detail: e.detail,
          date: e.date,
          ...(e.approx ? { approx: true } : {}),
        })),
        updatedAt: year.updatedAt.toISOString(),
      }
    },
  }
}
