import { Hono } from 'hono'

// The Worker in front of the static app. The planner keeps its personal data in
// the browser (localStorage); the only server-side content is the shared school
// calendar. /api is proxied to the Fastify backend when API_ORIGIN is set (see
// .dev.vars.example), and the frontend silently falls back to its bundled copy
// when it is not. Unknown /api paths stay a JSON 404; everything else falls
// through to the built assets, which answer any app path with index.html.
type Env = {
  ASSETS: Fetcher
  /** Backend origin, e.g. http://localhost:3000. Empty disables the proxy. */
  API_ORIGIN?: string
}

const app = new Hono<{ Bindings: Env }>()

app.all('/api/*', async (c) => {
  const origin = c.env.API_ORIGIN?.trim()

  if (!origin) {
    if (c.req.method === 'GET' && c.req.path === '/api/health') {
      return c.json({ ok: true })
    }
    return c.json({ error: 'Not found' }, 404)
  }

  // The backend is read-only: no request body to forward, no cookies.
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    return c.json({ error: 'Method not allowed' }, 405, { allow: 'GET, HEAD' })
  }

  const headers = new Headers()
  for (const name of ['accept', 'accept-language', 'if-none-match', 'user-agent']) {
    const value = c.req.header(name)
    if (value) headers.set(name, value)
  }

  const url = new URL(c.req.url)
  const target = new URL(url.pathname + url.search, origin)

  return fetch(target, { method: c.req.method, headers, redirect: 'manual' })
})

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
