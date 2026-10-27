// Use same-origin in production; local development can set VITE_API_URL to the Laravel URL.
const API = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

export interface MaintenanceRequest {
  name: string
  email: string
  order_number?: string
  product: string
  message: string
}

export interface SupportRequest {
  name: string
  email: string
  order_number?: string
  subject: string
  message: string
}

async function postRequest(path: string, payload: MaintenanceRequest | SupportRequest) {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const data: { message?: string } = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message ?? 'request_failed')
  return data
}

export const submitMaintenanceRequest = (payload: MaintenanceRequest) => postRequest('/api/service/maintenance', payload)
export const submitSupportRequest = (payload: SupportRequest) => postRequest('/api/service/support', payload)
