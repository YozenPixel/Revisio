import { useEffect, useState } from 'react'

import { fetchCalendar } from './api'
import { bundledCalendar, type Calendar } from './calendrier'

/**
 * Returns the bundled calendar immediately, then replaces it with the backend's
 * copy when it arrives. A failed request is silent: offline is a normal state.
 */
export function useCalendar(): Calendar {
  const [calendar, setCalendar] = useState<Calendar>(bundledCalendar)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    void fetchCalendar(controller.signal).then((next) => {
      if (active && next) setCalendar(next)
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return calendar
}
