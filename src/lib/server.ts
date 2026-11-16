import { applyServer, type ServerData } from '../data/sofa'

// netlify, the one-file build and a dev server without laravel get no json here, data/sofa.ts stays then
export async function loadServer() {
  try {
    const response = await fetch('/api/site', { signal: AbortSignal.timeout(1500) })
    if (response.ok && response.headers.get('content-type')?.includes('application/json')) applyServer((await response.json()) as ServerData)
  } catch {
    // the built-in data
  }
}
