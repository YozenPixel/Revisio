/** Pilule de carte : « 30 min », « 1 h », « 1 h 30 ». */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} h` : `${h} h ${m}`
}

/** Pied de colonne : la même chose, mais une journée vide affiche « Libre ». */
export function formatTotal(minutes: number): string {
  return minutes === 0 ? 'Libre' : formatDuration(minutes)
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}
