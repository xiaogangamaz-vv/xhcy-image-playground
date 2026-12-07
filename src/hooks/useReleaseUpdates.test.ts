import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.resetModules()
})

describe('星火网页构建的更新检查', () => {
  it('关闭后不请求 GitHub，并忽略已保存的自动检查开关', async () => {
    vi.stubEnv('VITE_DISABLE_RELEASE_CHECK', 'true')
    vi.resetModules()
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('should not fetch'))
    const { checkForUpdates, loadOlderReleases } = await import('./useReleaseUpdates')
    const { normalizeSettings } = await import('../store/settingsSchema')
    await expect(checkForUpdates()).resolves.toBeUndefined()
    await expect(loadOlderReleases()).resolves.toBeUndefined()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(normalizeSettings({ autoCheckUpdate: true }).autoCheckUpdate).toBe(false)
  })
})
