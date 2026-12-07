import { afterEach, describe, expect, it, vi } from 'vitest'
import { PUBLIC_IMAGE_CATALOG_PATH, buildCatalogModelLists, loadPublicImageCatalog, parsePublicImageCatalog, publicImageCatalogUrl } from './publicImageCatalog'

const LIVE = [
  'gpt-image-2',
  'gpt-image-2-vip',
  'gpt-image-2.5',
  'gpt-image-2.5-flare',
  'gpt-image-2.5-sunburst',
  'gpt-image-2.6-flare',
  'gpt-image-2.6-sunburst',
  'nano-banana-2',
  'nano-banana-pro',
  'gemini-nano-banana-2.1',
  'seedream-v5-flash',
  'seedream-v5-pro',
  'seedream-v5-flash/layer-decomposition',
  'seedream-v5-pro/layer-decomposition',
  'seedream-v5.5',
]

const PROFILES = [
  { id: 'xhcy-gpt-image' },
  { id: 'xhcy-gemini-image' },
  { id: 'xhcy-seedream' },
]

function catalog(ids: string[], extra: Record<string, unknown> = {}) {
  return {
    success: true,
    data: ids.map((id) => ({ id, displayName: id, tags: ['image'], ...extra })),
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('parsePublicImageCatalog', () => {
  it('只保留 id、displayName 和 image 标签', () => {
    const models = parsePublicImageCatalog(catalog(['gpt-image-2.5'], { sort: 1 }))
    expect(models).toEqual([{ id: 'gpt-image-2.5', displayName: 'gpt-image-2.5', tags: ['image'] }])
  })

  it('拒绝 public-models 的字符串数组', () => {
    expect(() => parsePublicImageCatalog({ success: true, data: ['gpt-image-2.5', 'gpt-4o'] })).toThrow('格式不正确')
  })

  it('拒绝带定价或用量的 model_provider_meta', () => {
    expect(() => parsePublicImageCatalog({
      success: true,
      data: [{ id: 'gpt-image-2.5', displayName: 'gpt-image-2.5', tags: ['image'], pricing: { input: 1 } }],
    })).toThrow('不应下发')
    expect(() => parsePublicImageCatalog({
      success: true,
      data: [{ name: 'gpt-image-2.5', displayName: 'gpt-image-2.5', tags: ['image'], usage: 'text' }],
    })).toThrow('格式不正确')
  })

  it('拒绝没有 image 标签的条目', () => {
    expect(() => parsePublicImageCatalog({
      success: true,
      data: [{ id: 'magi-2', displayName: 'magi-2', tags: ['video'] }],
    })).toThrow('非图像模型')
  })

  it('success 为 false 时失败', () => {
    expect(() => parsePublicImageCatalog({ success: false, data: [] })).toThrow('不可用')
  })
})

describe('publicImageCatalogUrl', () => {
  it('与预置源站同域时用同源路径', () => {
    expect(publicImageCatalogUrl('https://ai.xhcyai.org', 'https://ai.xhcyai.org')).toBe(`https://ai.xhcyai.org${PUBLIC_IMAGE_CATALOG_PATH}`)
    expect(publicImageCatalogUrl('https://ai.xhcyai.org/v1', 'https://ai.xhcyai.org')).toBe(`https://ai.xhcyai.org${PUBLIC_IMAGE_CATALOG_PATH}`)
  })

  it('页面不在预置源站时仍请求锁定的源站', () => {
    expect(publicImageCatalogUrl('https://ai.xhcyai.org', 'http://localhost:4173')).toBe(`https://ai.xhcyai.org${PUBLIC_IMAGE_CATALOG_PATH}`)
  })
})

describe('buildCatalogModelLists', () => {
  it('按模型族分到三个预置，未上架的模型不会自己出现', () => {
    const lists = buildCatalogModelLists(PROFILES, parsePublicImageCatalog(catalog(LIVE)))
    expect(lists['xhcy-gpt-image'].split(', ')).toEqual([
      'gpt-image-2',
      'gpt-image-2-vip',
      'gpt-image-2.5',
      'gpt-image-2.5-flare',
      'gpt-image-2.5-sunburst',
      'gpt-image-2.6-flare',
      'gpt-image-2.6-sunburst',
    ])
    expect(lists['xhcy-gemini-image'].split(', ')).toEqual([
      'nano-banana-2',
      'nano-banana-pro',
      'gemini-nano-banana-2.1',
    ])
    expect(lists['xhcy-gemini-image']).not.toContain('gemini-2.5-flash-image')
    expect(lists['xhcy-seedream'].split(', ')).toEqual([
      'seedream-v5-flash',
      'seedream-v5-pro',
      'seedream-v5-flash/layer-decomposition',
      'seedream-v5-pro/layer-decomposition',
      'seedream-v5.5',
    ])
  })

  it('目录返回 gemini-2.5-flash-image 时才放进 Gemini 配置', () => {
    const lists = buildCatalogModelLists(PROFILES, parsePublicImageCatalog(catalog(['gemini-2.5-flash-image'])))
    expect(lists['xhcy-gemini-image']).toBe('gemini-2.5-flash-image')
    expect(lists['xhcy-gpt-image']).toBe('')
  })
})

describe('loadPublicImageCatalog', () => {
  it('成功时写入缓存并返回目录', async () => {
    const models = parsePublicImageCatalog(catalog(['gpt-image-2.5']))
    const writeCache = vi.fn()
    const loaded = await loadPublicImageCatalog('https://ai.xhcyai.org', {
      fetchCatalog: async () => models,
      readCache: () => null,
      writeCache,
    })
    expect(loaded).toEqual({ models, error: '', stale: false })
    expect(writeCache).toHaveBeenCalledWith(models)
  })

  it('失败且没有缓存时返回空列表，不夹带内置模型', async () => {
    const loaded = await loadPublicImageCatalog('https://ai.xhcyai.org', {
      fetchCatalog: async () => { throw new Error('HTTP 404') },
      readCache: () => null,
      writeCache: () => {},
    })
    expect(loaded.models).toEqual([])
    expect(loaded.stale).toBe(false)
    expect(loaded.error).toContain('HTTP 404')
    expect(loaded.error).toContain('已停止使用内置列表')
    expect(JSON.stringify(loaded.models)).not.toContain('gemini-2.5-flash-image')
  })

  it('失败但有上次成功结果时标明过期，仍不使用内置名单', async () => {
    const cached = parsePublicImageCatalog(catalog(['gpt-image-2.6-flare']))
    const loaded = await loadPublicImageCatalog('https://ai.xhcyai.org', {
      fetchCatalog: async () => { throw new Error('Failed to fetch') },
      readCache: () => cached,
      writeCache: () => {},
    })
    expect(loaded.models).toEqual(cached)
    expect(loaded.stale).toBe(true)
    expect(loaded.error).toContain('上次成功同步')
    expect(loaded.models.map((model) => model.id)).not.toContain('gemini-2.5-flash-image')
  })
})

describe('目录配置的空模型', () => {
  it('开启同步时预置配置可以没有模型，其他配置仍回退默认模型', async () => {
    vi.stubEnv('VITE_SYNC_PUBLIC_IMAGE_CATALOG', 'true')
    vi.resetModules()
    const { normalizeApiProfile } = await import('../providers/profileConfig')
    expect(normalizeApiProfile({ id: 'xhcy-gemini-image', provider: 'openai', model: '', baseUrl: 'https://ai.xhcyai.org' }).model).toBe('')
    expect(normalizeApiProfile({ id: 'xhcy-gpt-image', provider: 'openai', model: 'gpt-image-2.5' }).model).toBe('gpt-image-2.5')
    expect(normalizeApiProfile({ id: 'other', provider: 'openai', model: '' }).model).toBe('gpt-image-2.6-sunburst')
  })
})
