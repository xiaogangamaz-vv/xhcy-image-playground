import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('星火网页构建的顶栏开关', () => {
  it('未设置时仍显示下载入口，标题仍链到上游仓库', async () => {
    vi.resetModules()
    const { isClientDownloadDisabled, isUpstreamTitleLinkDisabled } = await import('./xhcyWebBuild')
    expect(isClientDownloadDisabled()).toBe(false)
    expect(isUpstreamTitleLinkDisabled()).toBe(false)
  })

  it('关闭后隐藏下载入口，标题不再是链接', async () => {
    vi.stubEnv('VITE_DISABLE_CLIENT_DOWNLOAD', ' true ')
    vi.stubEnv('VITE_DISABLE_UPSTREAM_TITLE_LINK', 'true')
    vi.resetModules()
    const { isClientDownloadDisabled, isUpstreamTitleLinkDisabled } = await import('./xhcyWebBuild')
    expect(isClientDownloadDisabled()).toBe(true)
    expect(isUpstreamTitleLinkDisabled()).toBe(true)
  })

  it('其他取值不关闭', async () => {
    vi.stubEnv('VITE_DISABLE_CLIENT_DOWNLOAD', 'false')
    vi.stubEnv('VITE_DISABLE_UPSTREAM_TITLE_LINK', '1')
    vi.resetModules()
    const { isClientDownloadDisabled, isUpstreamTitleLinkDisabled } = await import('./xhcyWebBuild')
    expect(isClientDownloadDisabled()).toBe(false)
    expect(isUpstreamTitleLinkDisabled()).toBe(false)
  })
})
