import { applyServer, type ServerData } from '../data/sofa'

// longer and the first page waits too long, the built-in prices are the same anyway
const SERVER_WAIT_MS = 1500

// netlify, the one-file build and a dev server without laravel get no json here, data/sofa.ts stays then
export async function loadServer() {
  try {
    const response = await fetch('/api/site', { signal: AbortSignal.timeout(SERVER_WAIT_MS) })
    if (response.ok && response.headers.get('content-type')?.includes('application/json'))
      applyServer((await response.json()) as ServerData)
  } catch {
    // the built-in data
  }
}
