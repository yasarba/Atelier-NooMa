import type { Config } from '../types'

// Laravel backend. Zet in .env van de webshop: VITE_API_URL=http://localhost:8000
const API = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000'

// stuurt alleen de keuzes, de server rekent het bedrag uit
export async function startCheckout(config: Config) {
  const res = await fetch(`${API}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ config }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message ?? 'Er ging iets mis')
  window.location.href = data.url
}

// na terugkomst van Mollie: ?order=<id>
export async function orderStatus(publicId: string): Promise<string> {
  const res = await fetch(`${API}/api/orders/${encodeURIComponent(publicId)}`, {
    headers: { Accept: 'application/json' },
  })
  const data = await res.json()
  return data.status as string
}
