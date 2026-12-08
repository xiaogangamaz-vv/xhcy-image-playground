import { readRuntimeEnv } from './runtimeEnv'

/** 星火网页构建锁定的三个预置配置：模型名单由公开目录填充，不在构建时写死 */
export const PUBLIC_IMAGE_CATALOG_PROFILE_IDS = ['xhcy-gpt-image', 'xhcy-gemini-image', 'xhcy-seedream'] as const

export type PublicImageCatalogProfileId = typeof PUBLIC_IMAGE_CATALOG_PROFILE_IDS[number]

export function isPublicImageCatalogEnabled() {
  return readRuntimeEnv(import.meta.env?.VITE_SYNC_PUBLIC_IMAGE_CATALOG) === 'true'
}

export function isPublicImageCatalogProfile(id: unknown): id is PublicImageCatalogProfileId {
  if (!isPublicImageCatalogEnabled() || typeof id !== 'string') return false
  const configured = readRuntimeEnv(import.meta.env?.VITE_PUBLIC_IMAGE_CATALOG_PROFILES)
  const ids = configured
    ? configured.split(',').map((item) => item.trim()).filter(Boolean)
    : PUBLIC_IMAGE_CATALOG_PROFILE_IDS
  return (ids as readonly string[]).includes(id)
}

/** 星火网页构建不在启动时请求 GitHub Releases */
export function isReleaseCheckDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_RELEASE_CHECK) === 'true'
}

/** 星火网页构建不在启动时请求用户配置的 S3 / WebDAV */
export function isStartupCloudSyncDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_STARTUP_CLOUD_SYNC) === 'true'
}

/** 星火网页构建不显示上游 Windows 客户端下载入口 */
export function isClientDownloadDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_CLIENT_DOWNLOAD) === 'true'
}

/** 星火网页构建的顶栏标题不链到上游仓库 */
export function isUpstreamTitleLinkDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_UPSTREAM_TITLE_LINK) === 'true'
}

/** 星火网页构建不显示指向上游仓库、Issues、协议文件或作者主页的入口 */
export function isUpstreamRepoLinksDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_UPSTREAM_REPO_LINKS) === 'true'
}

/** 星火网页构建不显示「第三方许可」和「赞助作者」 */
export function isSponsorAndLicensesDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_SPONSOR_AND_LICENSES) === 'true'
}

/** 星火网页构建不显示关于页顶部的项目名、作者和感谢文案 */
export function isAboutAttributionDisabled() {
  return readRuntimeEnv(import.meta.env?.VITE_DISABLE_ABOUT_ATTRIBUTION) === 'true'
}
