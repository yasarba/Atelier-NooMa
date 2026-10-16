import type { Config } from '../types'

// sends only the choices, the server works out the price
export async function startCheckout(config: Config) {
  const res = await fetch('/api.php?action=checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config }),
  })
  const data = await res.json()
  if (!res.ok || data.error) throw new Error(data.error ?? 'Er ging iets mis')
  window.location.href = data.url
}
