import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PARAMS } from '../types'
import { callImageApi } from '../providers/registry'
import { createDefaultOpenAIProfile } from '../providers/profileConfig'
import { normalizeSettings } from '../store/settingsSchema'
import { normalizeParamsForSettings } from '../domain/image'

afterEach(() => vi.restoreAllMocks())

function mockFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({ data: [{ b64_json: 'aW1hZ2U=' }] })))
}

function geminiSettings(model: string) {
  const profile = createDefaultOpenAIProfile({ provider: 'openai', model, baseUrl: 'https://example.com/v1', apiKey: 'test-key' })
  return normalizeSettings({ profiles: [profile], activeProfileId: profile.id })
}

describe('Gemini 兼容接口（OpenAI 形状中转站）', () => {
  it('文生图把比例发 aspect_ratio、分辨率档位发 size', async () => {
    const fetchMock = mockFetch()
    const settings = geminiSettings('nano-banana-2')
    const params = normalizeParamsForSettings({ ...DEFAULT_PARAMS, aspect_ratio: '1:1', resolution: '2K' }, settings)
    await callImageApi({ settings, prompt: '测试', params, inputImageDataUrls: [] })

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain('/v1/images/generations')
    const body = JSON.parse(String(init?.body))
    expect(body.aspect_ratio).toBe('1:1')
    expect(body.size).toBe('2K')
    expect(body).not.toHaveProperty('resolution')
  })

  it('带参考图时仍走 generations 并把图片发 image_urls', async () => {
    const fetchMock = mockFetch()
    const settings = geminiSettings('nano-banana-2')
    const params = normalizeParamsForSettings({ ...DEFAULT_PARAMS, aspect_ratio: '3:4', resolution: '1K' }, settings)
    const inputImageDataUrls = ['data:image/png;base64,aW1hZ2U=']
    await callImageApi({ settings, prompt: '测试', params, inputImageDataUrls })

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain('/v1/images/generations')
    const body = JSON.parse(String(init?.body))
    expect(body.aspect_ratio).toBe('3:4')
    expect(body.size).toBe('1K')
    expect(body.image_urls).toEqual(inputImageDataUrls)
  })

  it('分辨率档位缺失时 size 回退到默认档位 1K', async () => {
    const fetchMock = mockFetch()
    const settings = geminiSettings('gemini-2.5-flash-image')
    const params = { ...DEFAULT_PARAMS, aspect_ratio: '16:9' }
    await callImageApi({ settings, prompt: '测试', params, inputImageDataUrls: [] })

    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body))
    expect(body.aspect_ratio).toBe('16:9')
    expect(body.size).toBe('1K')
  })
})
