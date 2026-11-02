import type { Config } from '../types'

// Laravel backend. Zet in .env van de webshop: VITE_API_URL=http://localhost:8000
// zonder VITE_API_URL werkt alleen de dev-server (localhost); in productie moet hij gezet zijn
const API = (import.meta.env.VITE_API_URL as string | undefined) ?? (import.meta.env.DEV ? 'http://localhost:8000' : '')

// stuurt alleen de keuzes, de server rekent het bedrag uit
export async function startCheckout(config: Config) {
  const res = await fetch(`${API}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ config }),
  })
  const data: { message?: string; url?: string } = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message ?? 'Er ging iets mis')
  // alleen doorsturen naar Mollie zelf
  if (!data.url || new URL(data.url).origin !== 'https://www.mollie.com') throw new Error('Er ging iets mis')
  window.location.href = data.url
}

// na terugkomst van Mollie: ?order=<id>
export async function orderStatus(publicId: string): Promise<string> {
  const res = await fetch(`${API}/api/orders/${encodeURIComponent(publicId)}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error('Er ging iets mis')
  const data: { status?: string } = await res.json().catch(() => ({}))
  return data.status ?? 'open'
}