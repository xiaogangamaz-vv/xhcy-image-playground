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
    const licenseRow = [...container.querySelectorAll('button')].find((el) => el.textContent?.includes('第三方许可'))
    expect(licenseRow).toBeDefined()
    expect(licenseRow?.getAttribute('href')).toBeNull()
  })

  it('星火网页构建的关于页不留下游仓库入口，第三方许可和赞助仍在', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    const openLicenses = vi.fn()
    render(<AboutSettingsTab onOpenFontLicenses={openLicenses} />)
    expect(upstreamHrefs()).toEqual([])
    expect(container.querySelector('a[aria-label="GitHub 仓库"]')).toBeNull()
    expect(container.textContent).not.toContain('GitHub 仓库')
    expect(container.textContent).not.toContain('反馈问题')
    expect(container.textContent).not.toContain('开源协议')
    expect(container.textContent).toContain('GPT Image Playground')
    expect(container.textContent).toContain('@CookSleep')
    expect(container.querySelector('h4 a')).toBeNull()
    const author = [...container.querySelectorAll('p')].find((el) => el.textContent === '@CookSleep')
    expect(author?.querySelector('a')).toBeNull()
    expect(container.querySelector(`a[href="${SPONSOR_URL}"]`)?.textContent).toContain('赞助作者')
    const licenseRow = [...container.querySelectorAll('button')].find((el) => el.textContent?.includes('第三方许可'))
    expect(licenseRow).toBeDefined()
    act(() => licenseRow?.click())
    expect(openLicenses).toHaveBeenCalledOnce()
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

  it('星火网页构建的感谢弹窗只保留赞助，不保留反馈问题', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_REPO_LINKS', 'true')
    useStore.setState({ supportPromptOpen: true })
    render(<SupportPromptModal />)
    expect(upstreamHrefs()).toEqual([])
    expect(document.body.textContent).not.toContain('反馈问题')
    expect(document.body.querySelector(`a[href="${SPONSOR_URL}"]`)?.textContent).toContain('赞助作者')
    expect(document.body.textContent).toContain('感谢使用')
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
