// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RELEASES_PAGE_URL } from '../lib/releaseUpdates'
import { useStore } from '../store'
import Header from './Header'

const UPSTREAM_REPO_URL = 'https://github.com/CookSleep/gpt_image_playground'

vi.hoisted(() => {
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  })
  Object.defineProperty(navigator, 'platform', { configurable: true, value: 'Win32' })
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 0 })
})

describe('顶栏上游入口', () => {
  let root: Root
  let container: HTMLDivElement
  const initial = useStore.getState()

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }))
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    useStore.setState(initial, true)
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  function render(node: ReactNode = <Header />) {
    act(() => root.render(node))
  }

  function brandTitle() {
    return [...container.querySelectorAll('h1 a, h1 span')].find((el) => el.textContent === '星火生图')
  }

  it('Windows 网页版显示上游客户端下载入口', () => {
    render()
    const link = container.querySelector<HTMLAnchorElement>('a[aria-label="下载客户端"]')
    expect(link?.getAttribute('href')).toBe(`${RELEASES_PAGE_URL}/latest`)
    expect(container.querySelector('[aria-label="设置"]')).not.toBeNull()
  })

  it('星火网页构建不显示下载客户端及其链接', () => {
    vi.stubEnv('VITE_DISABLE_CLIENT_DOWNLOAD', 'true')
    render()
    expect(container.querySelector('a[aria-label="下载客户端"]')).toBeNull()
    expect(container.innerHTML).not.toContain(`${RELEASES_PAGE_URL}/latest`)
    expect(container.textContent).not.toContain('下载客户端')
    expect(container.querySelector('[aria-label="安装为应用"]')).toBeNull()
    expect(container.querySelector('[aria-label="设置"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="操作指南"]')).not.toBeNull()
  })

  it('标题默认链到上游仓库', () => {
    render()
    const title = brandTitle()
    expect(title?.tagName).toBe('A')
    expect(title?.getAttribute('href')).toBe(UPSTREAM_REPO_URL)
    expect(title?.textContent).toBe('星火生图')
  })

  it('星火网页构建的标题是纯文本', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_TITLE_LINK', 'true')
    render()
    const title = brandTitle()
    expect(title?.tagName).toBe('SPAN')
    expect(title?.textContent).toBe('星火生图')
    expect(container.querySelector('h1 a')).toBeNull()
    expect(container.querySelector(`a[href="${UPSTREAM_REPO_URL}"]`)).toBeNull()
  })

  it('收藏集标题激活时，桌面标题同样不链到上游仓库', () => {
    vi.stubEnv('VITE_DISABLE_UPSTREAM_TITLE_LINK', 'true')
    useStore.setState({
      appMode: 'gallery',
      activeFavoriteCollectionId: 'scenery',
      favoriteCollections: [{ id: 'scenery', name: '风景', createdAt: 1, updatedAt: 1 }],
    })
    render()
    const title = brandTitle()
    expect(title?.tagName).toBe('SPAN')
    expect(title?.className).toContain('sm:inline')
    expect(title?.textContent).toBe('星火生图')
    expect(container.querySelector('h1')?.textContent).toContain('风景')
    expect(container.querySelector('h1 a')).toBeNull()
    expect(container.querySelector(`a[href="${UPSTREAM_REPO_URL}"]`)).toBeNull()
  })

  it('星火网页构建同时去掉下载入口和两种标题链接', () => {
    vi.stubEnv('VITE_DISABLE_CLIENT_DOWNLOAD', 'true')
    vi.stubEnv('VITE_DISABLE_UPSTREAM_TITLE_LINK', 'true')
    useStore.setState({
      appMode: 'gallery',
      activeFavoriteCollectionId: 'scenery',
      favoriteCollections: [{ id: 'scenery', name: '风景', createdAt: 1, updatedAt: 1 }],
    })
    render()
    expect(container.querySelector('a[aria-label="下载客户端"]')).toBeNull()
    expect(container.querySelector('[aria-label="安装为应用"]')).toBeNull()
    expect(container.innerHTML).not.toContain(RELEASES_PAGE_URL)
    expect(container.querySelector('h1 a')).toBeNull()
    expect(container.querySelector(`a[href="${UPSTREAM_REPO_URL}"]`)).toBeNull()
    const title = brandTitle()
    expect(title?.tagName).toBe('SPAN')
    expect(title?.className).toContain('sm:inline')
    expect(title?.textContent).toBe('星火生图')
    expect(container.querySelector('h1')?.textContent).toContain('风景')
    expect(container.querySelector('[aria-label="设置"]')).not.toBeNull()
  })

  it('收藏集标题激活且未关闭链接时，桌面标题仍指向上游仓库', () => {
    useStore.setState({
      appMode: 'gallery',
      activeFavoriteCollectionId: 'scenery',
      favoriteCollections: [{ id: 'scenery', name: '风景', createdAt: 1, updatedAt: 1 }],
    })
    render()
    const title = brandTitle()
    expect(title?.tagName).toBe('A')
    expect(title?.className).toContain('sm:inline')
    expect(title?.getAttribute('href')).toBe(UPSTREAM_REPO_URL)
    expect(container.querySelector('h1')?.textContent).toContain('风景')
  })
})
