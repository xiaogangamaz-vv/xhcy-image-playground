import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/db', async () => (await import('../test/storeTestHarness')).dbMock)

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('applyPublicImageCatalog', () => {
  it('用目录替换锁定预置里的内置模型，失败时空列表不会留下未上架模型', async () => {
    vi.stubEnv('VITE_SYNC_PUBLIC_IMAGE_CATALOG', 'true')
    vi.stubEnv('VITE_LOCK_PRESET_CONFIG_PARAMS', 'true')
    vi.stubEnv('VITE_SHOW_PRESET_CONFIG_ONLY', 'true')
    vi.resetModules()
    const { createDefaultOpenAIProfile } = await import('../providers/profileConfig')
    const { setPresetConfig } = await import('./presetRegistry')
    const { useStore } = await import('../store/state')
    const { applyPublicImageCatalog } = await import('./publicImageCatalogSync')
    const { parsePublicImageCatalog } = await import('./publicImageCatalog')

    const profiles = [
      createDefaultOpenAIProfile({ id: 'xhcy-gpt-image', name: '星火 · GPT Image', provider: 'openai', baseUrl: 'https://ai.xhcyai.org', model: '', isDefault: true, showInModelList: true }),
      createDefaultOpenAIProfile({ id: 'xhcy-gemini-image', name: '星火 · Gemini 图像', provider: 'openai', baseUrl: 'https://ai.xhcyai.org', model: 'gemini-2.5-flash-image', showInModelList: true }),
      createDefaultOpenAIProfile({ id: 'xhcy-seedream', name: '星火 · Seedream', provider: 'new-api', baseUrl: 'https://ai.xhcyai.org', model: 'seedream-v5.5', showInModelList: true }),
    ]
    setPresetConfig({ customProviders: [], profiles: profiles.map((profile) => ({ ...profile, model: '' })) })
    useStore.getState().setSettings({ profiles, activeProfileId: 'xhcy-gpt-image' })

    applyPublicImageCatalog(parsePublicImageCatalog({
      success: true,
      data: [
        { id: 'gpt-image-2.5', displayName: 'gpt-image-2.5', tags: ['image'] },
        { id: 'nano-banana-2', displayName: 'nano-banana-2', tags: ['image'] },
        { id: 'seedream-v5-flash', displayName: 'seedream-v5-flash', tags: ['image'] },
      ],
    }))
    const applied = useStore.getState().settings.profiles.map((profile) => ({ id: profile.id, model: profile.model }))
    expect(applied).toEqual([
      { id: 'xhcy-gpt-image', model: 'gpt-image-2.5' },
      { id: 'xhcy-gemini-image', model: 'nano-banana-2' },
      { id: 'xhcy-seedream', model: 'seedream-v5-flash' },
    ])
    expect(JSON.stringify(applied)).not.toContain('gemini-2.5-flash-image')

    applyPublicImageCatalog([])
    const cleared = useStore.getState().settings.profiles.map((profile) => profile.model)
    expect(cleared).toEqual(['', '', ''])
  })
})
