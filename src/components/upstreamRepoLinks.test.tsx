// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useReleaseUpdates } from '../hooks/useReleaseUpdates'
import { LICENSE_URL } from '../lib/releaseUpdates'
import { useStore } from '../store'
import HelpModal from './HelpModal'
import SupportPromptModal from './SupportPromptModal'
import UpdateModal from './UpdateModal'
import AboutSettingsTab from './settings/AboutSettingsTab'

const REPO_URL = 'https://github.com/CookSleep/gpt_image_playground'
const PROFILE_URL = 'https://github.com/CookSleep'
const ISSUES_URL = 'https://github.com/CookSleep/gpt_image_playground/issues'
const SPONSOR_URL = 'https://www.ifdian.net/a/cooksleep'

function upstreamHrefs(root: ParentNode = document.body) {
  return [...root.querySelectorAll('a')]
    .map((el) => el.getAttribute('href') ?? '')
    .filter((href) => /github\.com\/cooksleep/i.test(href))
}

describe('指向上游仓库的入口', () => {
  let root: Root
  let container: HTMLDivElement
  const initial = useStore.getState()
  const initialRelease = useReleaseUpdates.getState()

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }))
    container = document.createElement('div')
    document.body.append(container)
    const dialogs = document.createElement('div')
    dialogs.id = 'app-dialogs'
    document.body.append(dialogs)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    document.getElementById('app-dialogs')?.remove()
    useStore.setState(initial, true)
    useReleaseUpdates.setState(initialRelease, true)
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  function render(node: ReactNode) {
    act(() => root.render(node))
  }

  function openUpdateModal() {
    useReleaseUpdates.setState({
      modalOpen: true,
      releases: [{
        tag: 'v9.9.9',
        version: '9.9.9',
        body: '说明',
        publishedAt: '2026-01-01T00:00:00.000Z',
        url: `${REPO_URL}/releases/tag/v9.9.9`,
      }],
      pages: 1,
      hasMore: false,
      checkError: '',
    })
    render(<UpdateModal />)
  }

  it('未关闭时，关于页仍显示仓库、作者、反馈和协议入口', () => {
    render(<AboutSettingsTab onOpenFontLicenses={() => {}} />)
    expect(upstreamHrefs()).toEqual(expect.arrayContaining([REPO_URL, PROFILE_URL, ISSUES_URL, LICENSE_URL]))
    expect(container.querySelector('a[aria-label="GitHub 仓库"]')).not.toBeNull()
    expect(container.textContent).toContain('反馈问题')
    expect(container.textContent).toContain('开源协议')
    expect(container.textContent).toContain('本软件以 MIT 协议开源')
    expect(container.querySelector(`a[href="${SPONSOR_URL}"]`)?.textContent).toContain('赞助作者')
    expect(container.textContent).toContain('第三方许可')
    expect(container.textContent).toContain('GPT Image Playground')
    expect(container.textContent).toContain('@CookSleep')
    expect(container.textContent).toContain('本项目的成长离不开每一位用户的使用、反馈、贡献与支持，感谢一路有你。')
    const licenseRow = [...container.querySelectorAll('button')].find((el) => el.textContent?.includes('第三方许可'))
    expect(licenseRow).toBeDefined()
    expect(licenseRow?.getAttribute('href')).toBeNull()
  })

  it('星火网页构建的关于页不留下游仓库、赞助和第三方许可入口', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', 'true')
    const openLicenses = vi.fn()
    render(<AboutSettingsTab onOpenFontLicenses={openLicenses} />)
    expect(upstreamHrefs()).toEqual([])
    expect(container.querySelector('a[aria-label="GitHub 仓库"]')).toBeNull()
    expect(container.textContent).not.toContain('GitHub 仓库')
    expect(container.textContent).not.toContain('反馈问题')
    expect(container.textContent).not.toContain('开源协议')
    expect(container.textContent).not.toContain('赞助作者')
    expect(container.textContent).not.toContain('第三方许可')
    expect(container.textContent).not.toContain('支持与反馈')
    expect(container.querySelector(`a[href="${SPONSOR_URL}"]`)).toBeNull()
    expect(container.textContent).toContain('GPT Image Playground')
    expect(container.textContent).toContain('@CookSleep')
    expect(container.querySelector('h4 a')).toBeNull()
    const author = [...container.querySelectorAll('p')].find((el) => el.textContent === '@CookSleep')
    expect(author?.querySelector('a')).toBeNull()
    expect(openLicenses).not.toHaveBeenCalled()
  })

  it('星火网页构建不显示关于页的署名卡片，版本信息仍在', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', 'true')
    vi.stubEnv('VITE_DISABLE_ABOUT_ATTRIBUTION', 'true')
    render(<AboutSettingsTab onOpenFontLicenses={() => {}} />)
    expect(container.textContent).not.toContain('GPT Image Playground')
    expect(container.textContent).not.toContain('@CookSleep')
    expect(container.textContent).not.toContain('感谢一路有你')
    expect(container.textContent).not.toContain('赞助作者')
    expect(container.textContent).not.toContain('第三方许可')
    expect(container.textContent).toContain('版本与更新')
    expect(container.textContent).toContain('当前版本')
  })

  it('只关闭署名时，关于页仍保留反馈、协议和赞助', () => {
    vi.stubEnv('VITE_DISABLE_ABOUT_ATTRIBUTION', 'true')
    render(<AboutSettingsTab onOpenFontLicenses={() => {}} />)
    expect(container.textContent).not.toContain('GPT Image Playground')
    expect(container.textContent).not.toContain('@CookSleep')
    expect(container.textContent).not.toContain('感谢一路有你')
    expect(container.querySelector('a[aria-label="GitHub 仓库"]')).toBeNull()
    expect(container.querySelector(`a[href="${ISSUES_URL}"]`)?.textContent).toContain('反馈问题')
    expect(container.querySelector(`a[href="${LICENSE_URL}"]`)?.textContent).toContain('开源协议')
    expect(container.textContent).toContain('赞助作者')
  })

  it('只关闭赞助和第三方许可时，关于页仍保留反馈和开源协议', () => {
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', 'true')
    render(<AboutSettingsTab onOpenFontLicenses={() => {}} />)
    expect(container.textContent).not.toContain('赞助作者')
    expect(container.textContent).not.toContain('第三方许可')
    expect(container.querySelector(`a[href="${SPONSOR_URL}"]`)).toBeNull()
    expect(container.querySelector(`a[href="${ISSUES_URL}"]`)?.textContent).toContain('反馈问题')
    expect(container.querySelector(`a[href="${LICENSE_URL}"]`)?.textContent).toContain('开源协议')
  })

  it('未关闭时，操作指南底部仍链到上游仓库', () => {
    render(<HelpModal appMode="gallery" onClose={() => {}} />)
    const link = document.body.querySelector(`a[href="${REPO_URL}"]`)
    expect(link?.textContent).toContain('@CookSleep')
    expect(document.body.textContent).toContain('操作指南')
  })

  it('星火网页构建的操作指南不显示 @CookSleep', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    render(<HelpModal appMode="gallery" onClose={() => {}} />)
    expect(upstreamHrefs()).toEqual([])
    expect(document.body.textContent).not.toContain('@CookSleep')
    expect(document.body.textContent).not.toContain('GitHub')
    expect(document.body.textContent).toContain('操作指南')
    expect(document.body.textContent).toContain('多选任务')
    expect(document.body.textContent).toContain('批量操作')
  })

  it('未关闭时，感谢弹窗仍有反馈问题入口', () => {
    useStore.setState({ supportPromptOpen: true })
    render(<SupportPromptModal />)
    expect(document.body.querySelector(`a[href="${ISSUES_URL}"]`)?.textContent).toContain('反馈问题')
    expect(document.body.querySelector(`a[href="${SPONSOR_URL}"]`)?.textContent).toContain('赞助作者')
  })

  it('只关闭仓库入口时，感谢弹窗仍保留赞助作者', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    useStore.setState({ supportPromptOpen: true })
    render(<SupportPromptModal />)
    expect(upstreamHrefs()).toEqual([])
    expect(document.body.textContent).not.toContain('反馈问题')
    expect(document.body.querySelector(`a[href="${SPONSOR_URL}"]`)?.textContent).toContain('赞助作者')
    expect(document.body.textContent).toContain('欢迎赞助作者。')
    expect(document.body.textContent).toContain('感谢使用')
  })

  it('只关闭赞助时，感谢弹窗仍保留反馈问题', () => {
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', 'true')
    useStore.setState({ supportPromptOpen: true })
    render(<SupportPromptModal />)
    expect(document.body.querySelector(`a[href="${SPONSOR_URL}"]`)).toBeNull()
    expect(document.body.textContent).not.toContain('赞助作者')
    expect(document.body.querySelector(`a[href="${ISSUES_URL}"]`)?.textContent).toContain('反馈问题')
    expect(document.body.textContent).toContain('欢迎反馈分享你的建议。')
    expect(useStore.getState().supportPromptOpen).toBe(true)
  })

  it('星火网页构建不弹出没有操作的感谢弹窗', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    vi.stubEnv('VITE_DISABLE_SPONSOR_AND_LICENSES', 'true')
    useStore.setState({ supportPromptOpen: true, supportPromptDismissed: false })
    render(<SupportPromptModal />)
    expect(document.body.textContent).not.toContain('感谢使用')
    expect(document.body.textContent).not.toContain('赞助作者')
    expect(document.body.textContent).not.toContain('反馈问题')
    expect(document.body.querySelector(`a[href="${SPONSOR_URL}"]`)).toBeNull()
    expect(document.body.querySelector(`a[href="${ISSUES_URL}"]`)).toBeNull()
    expect(useStore.getState().supportPromptOpen).toBe(false)
    expect(useStore.getState().supportPromptDismissed).toBe(true)
  })

  it('未关闭时，更新弹窗仍可前往 GitHub', () => {
    openUpdateModal()
    expect(document.body.textContent).toContain('前往 GitHub 查看')
    expect(document.body.textContent).not.toContain('在 GitHub 打开')
  })

  it('星火网页构建的更新弹窗不显示前往 GitHub 的按钮', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    openUpdateModal()
    expect(document.body.textContent).not.toContain('前往 GitHub 查看')
    expect(document.body.textContent).not.toContain('在 GitHub 打开')
    expect(document.body.textContent).toContain('关闭')
    expect(document.body.textContent).toContain('版本更新')
    expect(upstreamHrefs()).toEqual([])
  })
})
