import type { Config, EndId, MaterialId } from '../types'

const STORAGE_KEY = 'noomaa-opgeslagen-ontwerpen-v1'

export interface SavedDesign {
  id: string
  config: Config
  createdAt: number
}

const isConfig = (value: unknown): value is Config => {
  if (!value || typeof value !== 'object') return false
  const config = value as Partial<Config>
  return (config.seats === 2 || config.seats === 3)
    && (['open', 'arm', 'head'] as EndId[]).includes(config.left as EndId)
    && (['open', 'arm', 'head'] as EndId[]).includes(config.right as EndId)
    && typeof config.stool === 'boolean'
    && (['basis', 'comfort', 'luxe', 'exclusief'] as MaterialId[]).includes(config.material as MaterialId)
    && typeof config.color === 'string'
}

export function readSavedDesigns(): SavedDesign[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is SavedDesign =>
      Boolean(item) && typeof item.id === 'string' && typeof item.createdAt === 'number' && isConfig(item.config),
    )
  } catch {
    return []
  }
}

export function saveDesign(config: Config): SavedDesign {
  const existing = readSavedDesigns().find((item) => JSON.stringify(item.config) === JSON.stringify(config))
  if (existing) return existing
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const design = { id, config, createdAt: Date.now() }
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify([design, ...readSavedDesigns()].slice(0, 30))) } catch { /* storage can be disabled */ }
  return design
}

export function deleteSavedDesign(id: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(readSavedDesigns().filter((item) => item.id !== id)))
  } catch { /* storage can be disabled */ }
}
