import assert from 'node:assert/strict'
import test from 'node:test'

import { buildServer } from '../src/app.js'
import type { CalendarSource } from '../src/calendar.js'
import type { Calendar } from '../src/shared/calendar.js'

const fixture: Calendar = {
  schoolYear: { label: '2026 – 2027', from: '2026-09-07', to: '2027-06-30' },
  periodes: [{ n: 1, from: '2026-09-07', to: '2026-10-30' }],
  pauses: [{ label: 'Vacances de la Toussaint', from: '2026-10-31', to: '2026-11-08' }],
  examens: [{ id: 'cepe', name: 'CEPE', detail: 'Fin du primaire', date: '2027-06-15' }],
  updatedAt: '2026-09-01T00:00:00.000Z',
}

function stubSource(calendar: Calendar | null): CalendarSource {
  return { load: async () => calendar }
}

test('GET /api/health répond sans base de données', async (t) => {
  const app = await buildServer({ logger: false, calendarSource: stubSource(fixture) })
  t.after(() => app.close())

  const response = await app.inject({ method: 'GET', url: '/api/health' })

  assert.equal(response.statusCode, 200)
  assert.equal(response.headers['cache-control'], 'no-store')
  assert.deepEqual(Object.keys(response.json()).sort(), ['service', 'status', 'timestamp', 'uptime', 'version'])
  assert.equal(response.json().status, 'ok')
})

test('GET /api/calendar renvoie le contrat et un ETag', async (t) => {
  const app = await buildServer({ logger: false, calendarSource: stubSource(fixture) })
  t.after(() => app.close())

  const response = await app.inject({ method: 'GET', url: '/api/calendar' })

  assert.equal(response.statusCode, 200)
  assert.match(response.headers['cache-control'] ?? '', /max-age=300/)
  assert.match(response.headers.etag ?? '', /^"[A-Za-z0-9_-]{22}"$/)
  assert.deepEqual(response.json(), fixture)
})

test('GET /api/calendar honore If-None-Match', async (t) => {
  const app = await buildServer({ logger: false, calendarSource: stubSource(fixture) })
  t.after(() => app.close())

  const first = await app.inject({ method: 'GET', url: '/api/calendar' })
  const etag = first.headers.etag
  assert.equal(typeof etag, 'string')

  const second = await app.inject({
    method: 'GET',
    url: '/api/calendar',
    headers: { 'if-none-match': etag as string },
  })

  assert.equal(second.statusCode, 304)
  assert.equal(second.body, '')
})

test('GET /api/calendar renvoie 503 quand la source est vide', async (t) => {
  const app = await buildServer({ logger: false, calendarSource: stubSource(null) })
  t.after(() => app.close())

  const response = await app.inject({ method: 'GET', url: '/api/calendar' })

  assert.equal(response.statusCode, 503)
  assert.equal(response.headers['cache-control'], 'no-store')
  assert.equal(response.json().error, 'calendar_unavailable')
})

test('CORS : origine autorisée seulement', async (t) => {
  const app = await buildServer({ logger: false, calendarSource: stubSource(fixture) })
  t.after(() => app.close())

  const allowed = await app.inject({
    method: 'GET',
    url: '/api/calendar',
    headers: { origin: 'http://localhost:5182' },
  })
  assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5182')

  const rejected = await app.inject({
    method: 'GET',
    url: '/api/calendar',
    headers: { origin: 'https://exemple.invalid' },
  })
  assert.equal(rejected.headers['access-control-allow-origin'], undefined)
})

test('/api/health/ready est absent sans base branchée', async (t) => {
  const app = await buildServer({ logger: false, calendarSource: stubSource(fixture) })
  t.after(() => app.close())

  const response = await app.inject({ method: 'GET', url: '/api/health/ready' })
  assert.equal(response.statusCode, 404)
})
