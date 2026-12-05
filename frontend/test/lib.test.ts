import { describe, expect, test } from 'bun:test'

import type { Item, LogEntry } from '../src/data'
import { addDays, diffDays, isISODate } from '../src/lib/dates'
import { countdown, readiness, rebalance, streak } from '../src/lib/insights'
import { buildPlan } from '../src/lib/plan'

const session = (over: Partial<Item> & Pick<Item, 'id' | 'date'>): Item => ({
  kind: 'session',
  subject: 'maths',
  title: 'Séance',
  minutes: 30,
  order: 0,
  ...over,
})

describe('buildPlan', () => {
  test('la dernière séance tombe la veille de l’épreuve', () => {
    const plan = buildPlan({
      subject: 'maths',
      subjectName: 'Mathématiques',
      title: '',
      testDate: '2026-12-20',
      totalMinutes: 120,
      sessionMinutes: 30,
      today: '2026-12-10',
    })
    expect(plan.sessions).toHaveLength(4)
    expect(plan.sessions.at(-1)?.date).toBe('2026-12-19')
    expect(plan.test.date).toBe('2026-12-20')
    expect(plan.test.title).toBe('Mathématiques — épreuve')
  })

  test('plus de séances que de jours : un jour en prend plusieurs', () => {
    const plan = buildPlan({
      subject: 'maths',
      subjectName: 'Mathématiques',
      title: 'Contrôle',
      testDate: '2026-12-20',
      totalMinutes: 90,
      sessionMinutes: 30,
      today: '2026-12-19',
    })
    expect(plan.days).toEqual(['2026-12-19'])
    expect(plan.sessions.map((s) => s.date)).toEqual(['2026-12-19', '2026-12-19', '2026-12-19'])
  })

  test('épreuve aujourd’hui ou passée : aucune séance', () => {
    const plan = buildPlan({
      subject: 'maths',
      subjectName: 'Mathématiques',
      title: '',
      testDate: '2026-12-10',
      totalMinutes: 120,
      sessionMinutes: 30,
      today: '2026-12-10',
    })
    expect(plan.sessions).toHaveLength(0)
    expect(plan.days).toHaveLength(0)
  })
})

describe('dates', () => {
  test('addDays traverse correctement le nouvel an', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-12-31', -31)).toBe('2026-11-30')
    expect(diffDays('2027-01-01', '2026-12-31')).toBe(1)
  })

  test('isISODate refuse les jours qui n’existent pas', () => {
    expect(isISODate('2026-02-31')).toBe(false)
    expect(isISODate('2026-13-01')).toBe(false)
    expect(isISODate('2027-02-29')).toBe(false)
    expect(isISODate('2026-2-01')).toBe(false)
    expect(isISODate(null)).toBe(false)
  })

  test('isISODate accepte une vraie date, année bissextile comprise', () => {
    expect(isISODate('2026-12-05')).toBe(true)
    expect(isISODate('2028-02-29')).toBe(true)
  })
})

describe('insights', () => {
  test('rebalance déplace les dernières séances d’un jour trop chargé', () => {
    const items = [
      session({ id: 'a', date: '2026-12-10', order: 0 }),
      session({ id: 'b', date: '2026-12-10', order: 1 }),
      session({ id: 'c', date: '2026-12-10', order: 2 }),
    ]
    const { moves, left } = rebalance(items, '2026-12-10', 60, '2026-12-10')
    // La dernière séance part la première, vers le jour suivant libre.
    expect(moves).toEqual([{ id: 'c', to: '2026-12-11' }])
    expect(left).toBe(0)
  })

  test('rebalance signale le reste quand aucune séance ne peut descendre sous la limite', () => {
    const items = [
      session({ id: 'a', date: '2026-12-10', order: 0, minutes: 40 }),
      session({ id: 'b', date: '2026-12-10', order: 1, minutes: 40 }),
    ]
    const { moves, left } = rebalance(items, '2026-12-10', 30, '2026-12-10')
    expect(moves).toEqual([])
    expect(left).toBe(50)
  })

  test('streak compte les jours consécutifs jusqu’à aujourd’hui', () => {
    const log: LogEntry[] = [
      { id: '1', date: '2026-12-10', subject: 'maths', minutes: 20, source: 'focus' },
      { id: '2', date: '2026-12-09', subject: 'maths', minutes: 20, source: 'focus' },
      { id: '3', date: '2026-12-07', subject: 'maths', minutes: 20, source: 'focus' },
    ]
    expect(streak(log, '2026-12-10')).toEqual({ days: 2, studiedToday: true })
  })

  test('streak garde la série d’hier tant qu’aujourd’hui est vide', () => {
    const log: LogEntry[] = [{ id: '1', date: '2026-12-09', subject: 'maths', minutes: 20, source: 'focus' }]
    expect(streak(log, '2026-12-10')).toEqual({ days: 1, studiedToday: false })
  })

  test('readiness sépare le déjà étudié du reste planifié', () => {
    const test: Item = {
      id: 't1',
      kind: 'test',
      subject: 'maths',
      title: 'Épreuve',
      minutes: 0,
      date: '2026-12-20',
      order: 0,
      target: 60,
    }
    const planned = session({ id: 's1', date: '2026-12-18', testId: 't1', minutes: 60 })
    const log: LogEntry[] = [{ id: 'l1', date: '2026-12-05', subject: 'maths', minutes: 30, source: 'focus' }]
    const r = readiness(test, [planned], log, '2026-12-10')
    expect(r).toEqual({ done: 0.5, planned: 1, target: 60, studied: 30 })
  })

  test('countdown parle en français', () => {
    expect(countdown('2026-12-10', '2026-12-10')).toBe('aujourd’hui')
    expect(countdown('2026-12-11', '2026-12-10')).toBe('demain')
    expect(countdown('2026-12-09', '2026-12-10')).toBe('hier')
    expect(countdown('2026-12-15', '2026-12-10')).toBe('dans 5 jours')
    expect(countdown('2026-12-05', '2026-12-10')).toBe('il y a 5 jours')
  })
})
