import { useSyncExternalStore } from 'react'
import { getPublicImageCatalogStatus, subscribePublicImageCatalog } from '../lib/publicImageCatalogStatus'
import { isPublicImageCatalogEnabled } from '../lib/xhcyWebBuild'

/** 目录还在同步，或同步失败时留在页面上，避免把空列表当成「没有模型」 */
export default function PublicImageCatalogNotice() {
  const status = useSyncExternalStore(subscribePublicImageCatalog, getPublicImageCatalogStatus)
  if (!isPublicImageCatalogEnabled() || status.phase === 'idle' || status.phase === 'ready') return null
  const loading = status.phase === 'loading'
  return (
    <div className="fixed top-16 left-1/2 z-[120] -translate-x-1/2" role={loading ? 'status' : 'alert'}>
      <div className={`w-max max-w-[calc(100vw-32px)] rounded-2xl border px-4 py-3 text-[13px] font-medium shadow-float backdrop-blur-xl sm:px-5 sm:text-sm ${loading ? 'border-line bg-chrome/95 text-fg-body' : 'border-amber-200 bg-amber-50/95 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/90 dark:text-amber-200'}`}>
        <span className="leading-5 text-balance">{loading ? '正在同步公开图像模型' : status.error}</span>
      </div>
    </div>
  )
}
