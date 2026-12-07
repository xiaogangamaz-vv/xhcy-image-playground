import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PARAMS } from '../types'
import { callImageApi } from '../providers/registry'
import { createDefaultOpenAIProfile } from '../providers/profileConfig'
import { normalizeSettings } from '../store/settingsSchema'

const PNG = 'data:image/png;base64,aW1hZ2U='

afterEach(() => vi.restoreAllMocks())

function settings(patch: Parameters<typeof createDefaultOpenAIProfile>[0]) {
  const profile = createDefaultOpenAIProfile({ apiKey: 'test-key', baseUrl: 'https://example.com/v1', streamImages: false, ...patch })
  return normalizeSettings({ profiles: [profile], activeProfileId: profile.id })
}

function mockFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({ data: [{ b64_json: 'aW1hZ2U=' }] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  }))
}

describe('按模型选择 generations 或 edits', () => {
  it.each(['gpt-image-2.6-flare', 'gpt-image-2.6-sunburst'])('%s 带参考图走 edits', async (model) => {
    const fetchMock = mockFetch()
    await callImageApi({ settings: settings({ model }), prompt: 'edit', params: DEFAULT_PARAMS, inputImageDataUrls: [PNG] })
    const call = fetchMock.mock.calls.find(([url]) => String(url).includes('/images/edits'))
    expect(call?.[0]).toBe('https://example.com/v1/images/edits')
    expect((call?.[1] as RequestInit).body).toBeInstanceOf(FormData)
  })

  it.each([
    'gpt-image-2',
    'gpt-image-2-vip',
    'gpt-image-2.5',
    'gpt-image-2.5-flare',
    'gpt-image-2.5-sunburst',
  ])('%s 带参考图走 generations，并把图片放进 JSON image', async (model) => {
    const fetchMock = mockFetch()
    await callImageApi({ settings: settings({ model }), prompt: 'edit', params: DEFAULT_PARAMS, inputImageDataUrls: [PNG, PNG] })
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toBe('https://example.com/v1/images/generations')
    const body = JSON.parse(String((init as RequestInit).body))
    expect(body.model).toBe(model)
    expect(body.image).toEqual([PNG, PNG])
    expect((init as RequestInit).body).not.toBeInstanceOf(FormData)
  })

  it('没有参考图时 gpt-image-2.5 不带 image 字段', async () => {
    const fetchMock = mockFetch()
    await callImageApi({ settings: settings({ model: 'gpt-image-2.5' }), prompt: 'draw', params: DEFAULT_PARAMS, inputImageDataUrls: [] })
    const body = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))
    expect(String(fetchMock.mock.calls[0][0])).toContain('/images/generations')
    expect(body).not.toHaveProperty('image')
  })

  it.each(['openai', 'new-api'])('%s 上的 seedream-v5-flash 带参考图走 generations', async (provider) => {
    const fetchMock = mockFetch()
    await callImageApi({
      settings: settings({ provider, model: 'seedream-v5-flash' }),
      prompt: 'edit',
      params: DEFAULT_PARAMS,
      inputImageDataUrls: [PNG],
    })
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toBe('https://example.com/v1/images/generations')
    expect(JSON.parse(String((init as RequestInit).body)).image).toEqual([PNG])
  })
})
