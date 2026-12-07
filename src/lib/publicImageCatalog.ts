import { getImageModelFamily } from '../domain/image/modelCatalog'
import { isRecord } from './isRecord'
import { readLocal, writeLocal } from './localRecord'
import { apiFetch } from './platform'
import { PUBLIC_IMAGE_CATALOG_PROFILE_IDS, type PublicImageCatalogProfileId } from './xhcyWebBuild'

export const PUBLIC_IMAGE_CATALOG_PATH = '/api/public-image-models'
const CACHE_KEY = 'public-image-catalog-v1'

export interface PublicImageModel {
  id: string
  displayName: string
  tags: string[]
}

export interface PublicImageCatalogLoad {
  models: PublicImageModel[]
  /** 非空表示这次没有拿到新目录 */
  error: string
  /** 使用上次成功同步的结果，并已带上 error */
  stale: boolean
}

type CatalogKind = 'gpt' | 'gemini' | 'seedream'

const PROFILE_KIND: Record<PublicImageCatalogProfileId, CatalogKind> = {
  'xhcy-gpt-image': 'gpt',
  'xhcy-gemini-image': 'gemini',
  'xhcy-seedream': 'seedream',
}

export function catalogModelKind(modelId: string): CatalogKind {
  const family = getImageModelFamily({ provider: 'openai', apiMode: 'images', model: modelId })
  if (family === 'seedream') return 'seedream'
  if (family === 'gemini') return 'gemini'
  return 'gpt'
}

/**
 * 只接受 `{ id, displayName, tags }`。
 * 字符串数组是 `/api/public-models`（对话、图像、视频、语音混在一起）；
 * 带 pricing / usage 的是 `/api/model_provider_meta`。这两种都不拿来当图像目录。
 */
export function parsePublicImageCatalog(payload: unknown): PublicImageModel[] {
  if (!isRecord(payload) || !Array.isArray(payload.data)) throw new Error('公开图像目录格式不正确')
  if (payload.success === false) throw new Error('公开图像目录不可用')
  const models: PublicImageModel[] = []
  const seen = new Set<string>()
  for (const item of payload.data) {
    if (!isRecord(item) || typeof item.id !== 'string' || !item.id.trim()) throw new Error('公开图像目录格式不正确')
    if ('pricing' in item || 'usage' in item) throw new Error('公开图像目录包含不应下发的字段')
    const tags = Array.isArray(item.tags) ? item.tags.filter((tag): tag is string => typeof tag === 'string') : []
    if (!tags.includes('image')) throw new Error('公开图像目录包含非图像模型')
    const id = item.id.trim()
    if (seen.has(id)) continue
    seen.add(id)
    const displayName = typeof item.displayName === 'string' && item.displayName.trim() ? item.displayName.trim() : id
    models.push({ id, displayName, tags: ['image'] })
  }
  return models
}

/** 页面与预置地址同域时用同源路径；否则用锁定的预置源站，不跟随用户改过的主机 */
export function publicImageCatalogUrl(baseUrl: string, pageOrigin = typeof window === 'undefined' ? '' : window.location.origin) {
  let presetOrigin = ''
  try {
    presetOrigin = new URL(baseUrl).origin
  } catch {
    presetOrigin = ''
  }
  if (pageOrigin && presetOrigin && pageOrigin === presetOrigin) return `${pageOrigin}${PUBLIC_IMAGE_CATALOG_PATH}`
  if (presetOrigin) return `${presetOrigin}${PUBLIC_IMAGE_CATALOG_PATH}`
  return PUBLIC_IMAGE_CATALOG_PATH
}

export function buildCatalogModelLists(profiles: Array<{ id: string }>, models: PublicImageModel[]) {
  const available = new Set(profiles.flatMap((profile) => {
    const kind = PROFILE_KIND[profile.id as PublicImageCatalogProfileId]
    return kind ? [kind] : []
  }))
  const buckets: Record<CatalogKind, string[]> = { gpt: [], gemini: [], seedream: [] }
  for (const model of models) {
    const kind = catalogModelKind(model.id)
    const target = available.has(kind) ? kind : 'gpt'
    buckets[target].push(model.id)
  }
  const lists: Record<string, string> = {}
  for (const id of PUBLIC_IMAGE_CATALOG_PROFILE_IDS) {
    if (!profiles.some((profile) => profile.id === id)) continue
    lists[id] = buckets[PROFILE_KIND[id]].join(', ')
  }
  return lists
}

export function readPublicImageCatalogCache(): PublicImageModel[] | null {
  const raw = readLocal(CACHE_KEY)
  if (!raw) return null
  try {
    return parsePublicImageCatalog(JSON.parse(raw))
  } catch {
    return null
  }
}

export function writePublicImageCatalogCache(models: PublicImageModel[]) {
  writeLocal(CACHE_KEY, JSON.stringify({ success: true, data: models }))
}

export async function fetchPublicImageCatalog(baseUrl: string, pageOrigin?: string): Promise<PublicImageModel[]> {
  const res = await apiFetch(publicImageCatalogUrl(baseUrl, pageOrigin), { cache: 'no-store', signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  let payload: unknown
  try {
    payload = await res.json()
  } catch {
    throw new Error('响应不是 JSON')
  }
  return parsePublicImageCatalog(payload)
}

export interface PublicImageCatalogDeps {
  fetchCatalog?: (baseUrl: string) => Promise<PublicImageModel[]>
  readCache?: () => PublicImageModel[] | null
  writeCache?: (models: PublicImageModel[]) => void
}

/** 失败时不返回内置名单。有上次成功结果时标明过期，否则返回空列表。 */
export async function loadPublicImageCatalog(baseUrl: string, deps: PublicImageCatalogDeps = {}): Promise<PublicImageCatalogLoad> {
  const fetchCatalog = deps.fetchCatalog ?? ((url: string) => fetchPublicImageCatalog(url))
  const readCache = deps.readCache ?? readPublicImageCatalogCache
  const writeCache = deps.writeCache ?? writePublicImageCatalogCache
  try {
    const models = await fetchCatalog(baseUrl)
    writeCache(models)
    return { models, error: '', stale: false }
  } catch (err) {
    console.warn('同步公开图像目录失败', err)
    const reason = err instanceof Error ? err.message : '请求失败'
    const cached = readCache()
    if (cached) return { models: cached, error: `无法刷新公开图像模型（${reason}），当前显示上次成功同步的列表`, stale: true }
    return { models: [], error: `无法获取公开图像模型（${reason}），已停止使用内置列表`, stale: false }
  }
}
