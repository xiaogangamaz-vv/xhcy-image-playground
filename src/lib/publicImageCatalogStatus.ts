export interface PublicImageCatalogStatus {
  phase: 'idle' | 'loading' | 'ready' | 'error' | 'stale'
  error: string
}

let status: PublicImageCatalogStatus = { phase: 'idle', error: '' }
const listeners = new Set<() => void>()

export function getPublicImageCatalogStatus() {
  return status
}

export function subscribePublicImageCatalog(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function applyPublicImageCatalogStatus(next: PublicImageCatalogStatus) {
  status = next
  for (const listener of listeners) listener()
}
