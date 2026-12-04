import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Code,
  Dna,
  Drama,
  Dumbbell,
  Feather,
  FlaskConical,
  Globe,
  Hourglass,
  Landmark,
  Languages,
  Leaf,
  Lightbulb,
  type LucideIcon,
  Microscope,
  Music,
  Palette,
  PenTool,
  Scale,
  Sigma,
  Telescope,
} from 'lucide-react'

import { addDays, type ISODate } from './lib/dates'

// Every string, subject, option and seed card in the app lives here. Start editing here.
// The app is written for Malagasy secondary school pupils: French is the language
// of lessons and exams, so the interface, the subjects and the exam vocabulary follow it.

export const copy = {
  brand: 'Mianatra',
  headline: 'Mianatra',
  subcopy: 'Répartis tes révisions sur les jours qui précèdent chaque épreuve.',
  cta: 'Commencer mon planning',
  planTitle: 'Planifier une épreuve',
  planIntro: 'Choisis la matière et la date : les séances de révision se placent sur les jours d’avant.',
  planConfirm: 'Ajouter au planning',
  addSession: 'Ajouter une séance',
  resetDemo: 'Revenir à l’exemple',
  emptyDay: 'Rien de prévu',
  onboardingTitle: 'Ton planning est encore vide',
  onboardingBody: 'Dis quand tombe ta prochaine épreuve et les séances de révision se placent à ta place. Ensuite, concentre-toi, coche-les et regarde tes progrès s’additionner.',
  statsTitle: 'Progrès',
  statsIntro: 'Ce que ton travail donne, jour après jour.',
  subjectsTitle: 'Matières',
  subjectsIntro: 'Les couleurs et les icônes de tes cartes. Renomme, recolore ou ajoute tes matières.',
  styleguideTitle: 'Guide de style',
}

/**
 * Brand-new visitors see the sample plan so the template looks alive. Set this
 * to false to open on the onboarding empty state instead.
 */
export const seedForNewUsers = true

/** Icons a subject can wear. Keys are stored, so add new ones at the end. */
export const subjectIcons = {
  flask: FlaskConical,
  calculator: Calculator,
  book: BookOpen,
  hourglass: Hourglass,
  leaf: Leaf,
  atom: Atom,
  languages: Languages,
  globe: Globe,
  music: Music,
  palette: Palette,
  dumbbell: Dumbbell,
  code: Code,
  brain: Brain,
  microscope: Microscope,
  landmark: Landmark,
  pen: PenTool,
  sigma: Sigma,
  dna: Dna,
  telescope: Telescope,
  feather: Feather,
  scale: Scale,
  lightbulb: Lightbulb,
  drama: Drama,
} satisfies Record<string, LucideIcon>

export type IconKey = keyof typeof subjectIcons

/** Chip colours a subject can wear, in picker order. */
export const subjectColors = [
  { name: 'Violet', value: '#7c3aed' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Noir', value: '#0a0a0a' },
  { name: 'Soleil', value: '#fbbf24' },
  { name: 'Vert', value: '#16a34a' },
  { name: 'Bleu', value: '#2563eb' },
  { name: 'Rose', value: '#e11d74' },
  { name: 'Cyan', value: '#0891b2' },
  { name: 'Rouge', value: '#dc2626' },
  { name: 'Sarcelle', value: '#0b8078' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Pierre', value: '#78716c' },
]

export type Subject = {
  id: string
  name: string
  /** Chip background. The glyph colour is worked out from it. */
  color: string
  icon: IconKey
}

/** The subjects of the Malagasy collège and lycée, séries A, C and D. */
export const seedSubjects: Subject[] = [
  { id: 'malagasy', name: 'Malagasy', color: '#e11d74', icon: 'feather' },
  { id: 'francais', name: 'Français', color: '#f97316', icon: 'book' },
  { id: 'anglais', name: 'Anglais', color: '#0a0a0a', icon: 'languages' },
  { id: 'maths', name: 'Mathématiques', color: '#2563eb', icon: 'calculator' },
  { id: 'physique-chimie', name: 'Physique-Chimie', color: '#7c3aed', icon: 'atom' },
  { id: 'svt', name: 'SVT', color: '#16a34a', icon: 'leaf' },
  { id: 'histoire-geo', name: 'Histoire-Géo', color: '#fbbf24', icon: 'landmark' },
  { id: 'philosophie', name: 'Philosophie', color: '#0891b2', icon: 'brain' },
]

/** Shown when a card points at a subject that has since been deleted. */
export const missingSubject: Subject = { id: '?', name: 'Aucune matière', color: '#94a3a2', icon: 'book' }

export type Item = {
  id: string
  kind: 'session' | 'test'
  subject: string
  title: string
  subtitle?: string
  /** Sessions only. Tests do not count towards a day's total. */
  minutes: number
  date: ISODate
  /** Position within the day. */
  order: number
  /** Sessions made by the planner point at their test. */
  testId?: string
  /** Tests only: how much study the test needs, for the readiness meter. */
  target?: number
  done?: boolean
}

/** One stretch of real study: a ticked-off session or time in the focus timer. */
export type LogEntry = {
  id: string
  date: ISODate
  subject: string
  minutes: number
  itemId?: string
  source: 'done' | 'focus'
}

export type Settings = {
  /** Most minutes a day should hold. 0 turns the limit off. */
  dailyLimit: number
  focusMinutes: number
  breakMinutes: number
}

export const defaultSettings: Settings = { dailyLimit: 120, focusMinutes: 25, breakMinutes: 5 }

export const dailyLimitOptions = [0, 60, 90, 120, 180, 240]
export const focusOptions = [15, 25, 45, 50]
export const breakOptions = [5, 10, 15]

/** Tests without a planned total aim for this much study. */
export const defaultTarget = 180
/** Study in the weeks before a test counts towards its readiness. */
export const readinessWindowDays = 21

/** Techniques de révision que le planificateur enchaîne, de la première séance à la dernière. */
export const techniques = {
  first: 'relire le cours',
  middle: ['exercices', 'questions de cours', 'vocabulaire', 'carte mentale'],
  last: ['annales', 'révision finale'],
}

export const durationOptions = [15, 20, 30, 45, 60, 90]
export const totalOptions = [60, 120, 180, 240, 300, 360]

/** The sample plan, laid out around today. */
export function seedItems(today: ISODate): Item[] {
  const d = (n: number) => addDays(today, n)
  const testId = 'seed-pc-test'
  const rows: Array<Omit<Item, 'order'>> = [
    { id: 'seed-1', kind: 'session', subject: 'svt', title: 'Génétique : la méiose', subtitle: 'Chapitre 4', minutes: 40, date: d(-2) },
    { id: 'seed-2', kind: 'session', subject: 'francais', title: 'Français : commentaire', subtitle: 'Poème de Rabearivelo', minutes: 20, date: d(-2) },
    { id: 'seed-3', kind: 'session', subject: 'physique-chimie', title: 'Physique : exercices', subtitle: 'Lois de Newton', minutes: 30, date: d(-1), testId },
    { id: 'seed-4', kind: 'session', subject: 'maths', title: 'Annales bac', subtitle: 'Série C, 2023, épreuve 1', minutes: 60, date: d(0) },
    { id: 'seed-5', kind: 'session', subject: 'anglais', title: 'Vocabulaire anglais', minutes: 20, date: d(0) },
    { id: 'seed-6', kind: 'session', subject: 'philosophie', title: 'Plan de dissertation', subtitle: 'La liberté — trois parties', minutes: 60, date: d(1) },
    { id: 'seed-7', kind: 'session', subject: 'svt', title: 'SVT : révision', minutes: 45, date: d(2) },
    { id: testId, kind: 'test', subject: 'physique-chimie', title: 'Bac blanc Physique-Chimie', minutes: 0, date: d(2), target: 150 },
    { id: 'seed-8', kind: 'session', subject: 'malagasy', title: 'Malagasy : famakafakana', subtitle: 'Fanazavana lahatsoratra', minutes: 30, date: d(3) },
    { id: 'seed-9', kind: 'session', subject: 'histoire-geo', title: 'Histoire : la colonisation', minutes: 25, date: d(4) },
    { id: 'seed-10', kind: 'session', subject: 'maths', title: 'Maths : formules', subtitle: 'Suites et limites', minutes: 20, date: d(5) },
    { id: 'seed-11', kind: 'test', subject: 'maths', title: 'Devoir surveillé de Maths', minutes: 0, date: d(6), target: 240 },
    { id: 'seed-12', kind: 'session', subject: 'histoire-geo', title: 'Géographie : croquis', subtitle: 'L’urbanisation à Madagascar', minutes: 45, date: d(8) },
    { id: 'seed-13', kind: 'test', subject: 'francais', title: 'Bac blanc Français', minutes: 0, date: d(12), target: 240 },
  ]
  const perDay = new Map<string, number>()
  return rows.map((r) => {
    const order = perDay.get(r.date) ?? 0
    perDay.set(r.date, order + 1)
    return { ...r, order }
  })
}

/**
 * Study already done before today, so the progress page has a streak and a
 * chart on the first visit. It is history only: no cards on the board.
 */
export function seedLog(today: ISODate): LogEntry[] {
  const rows: Array<[number, string, number]> = [
    [-1, 'physique-chimie', 35], [-1, 'maths', 25],
    [-2, 'svt', 40], [-2, 'francais', 20],
    [-3, 'physique-chimie', 30], [-3, 'histoire-geo', 45],
    [-4, 'maths', 50],
    [-5, 'anglais', 30], [-5, 'physique-chimie', 25],
    [-6, 'malagasy', 30],
    [-7, 'maths', 25], [-7, 'histoire-geo', 30],
    [-9, 'svt', 30], [-11, 'maths', 40], [-12, 'physique-chimie', 20], [-15, 'philosophie', 25],
  ]
  return rows.map(([n, subject, minutes], i) => ({ id: `seed-log-${i}`, date: addDays(today, n), subject, minutes, source: 'focus' }))
}
