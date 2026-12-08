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

describe('星火网页构建的上游仓库入口', () => {
  it('未设置时仍显示指向上游仓库的入口', async () => {
    vi.resetModules()
    const { isUpstreamRepoLinksDisabled } = await import('./xhcyWebBuild')
    expect(isUpstreamRepoLinksDisabled()).toBe(false)
  })

  it('关闭后隐藏指向上游仓库的入口', async () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', ' true ')
    vi.resetModules()
    const { isUpstreamRepoLinksDisabled } = await import('./xhcyWebBuild')
    expect(isUpstreamRepoLinksDisabled()).toBe(true)
  })

  it('其他取值不关闭', async () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', '1')
    vi.resetModules()
    const { isUpstreamRepoLinksDisabled } = await import('./xhcyWebBuild')
    expect(isUpstreamRepoLinksDisabled()).toBe(false)
  })
})

describe('星火网页构建的赞助和第三方许可', () => {
  it('未设置时仍显示', async () => {
    vi.resetModules()
    const { isSponsorAndLicensesDisabled } = await import('./xhcyWebBuild')
    expect(isSponsorAndLicensesDisabled()).toBe(false)
  })

  it('关闭后隐藏', async () => {
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', ' true ')
    vi.resetModules()
    const { isSponsorAndLicensesDisabled } = await import('./xhcyWebBuild')
    expect(isSponsorAndLicensesDisabled()).toBe(true)
  })

  it('其他取值不关闭', async () => {
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', '1')
    vi.resetModules()
    const { isSponsorAndLicensesDisabled } = await import('./xhcyWebBuild')
    expect(isSponsorAndLicensesDisabled()).toBe(false)
  })
})

describe('星火网页构建的关于页署名', () => {
  it('未设置时仍显示', async () => {
    vi.resetModules()
    const { isAboutAttributionDisabled } = await import('./xhcyWebBuild')
    expect(isAboutAttributionDisabled()).toBe(false)
  })

  it('关闭后隐藏', async () => {
    vi.stubEnv('VITE_DISABLE_ABOUT_ATTRIBUTION', ' true ')
    vi.resetModules()
    const { isAboutAttributionDisabled } = await import('./xhcyWebBuild')
    expect(isAboutAttributionDisabled()).toBe(true)
  })

  it('其他取值不关闭', async () => {
    vi.stubEnv('VITE_DISABLE_ABOUT_ATTRIBUTION', '1')
    vi.resetModules()
    const { isAboutAttributionDisabled } = await import('./xhcyWebBuild')
    expect(isAboutAttributionDisabled()).toBe(false)
  })
})
