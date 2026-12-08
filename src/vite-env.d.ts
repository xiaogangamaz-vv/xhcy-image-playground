/// <reference types="vite/client" />

declare const __APP_VERSION__: string
declare const __DEV_PROXY_CONFIG__: import('./lib/devProxy').DevProxyConfig | null

interface ImportMetaEnv {
  readonly VITE_DEFAULT_API_URL?: string
  readonly VITE_API_PROXY_AVAILABLE?: string
  readonly VITE_API_PROXY_LOCKED?: string
  readonly VITE_DOCKER_DEPLOYMENT?: string
  readonly VITE_DOCKER_LEGACY_API_URL_USED?: string
  readonly VITE_SHOW_PRESET_CONFIG_ONLY?: string
  readonly VITE_SHOW_CONFIG_CHANGE_DIALOG?: string
  readonly VITE_LOCK_PRESET_CONFIG_PARAMS?: string
  readonly VITE_PREVENT_PRESET_CONFIG_DELETION?: string
  readonly VITE_SHOW_DEFAULT_CONFIG_ONLY?: string
  readonly VITE_DEFAULT_UI_FONT?: string
  readonly VITE_DEFAULT_MONO_FONT?: string
  readonly VITE_BUILTIN_FONT_SOURCE?: string
  readonly VITE_WEB_APP_URL?: string
  readonly VITE_DISABLE_CLIENT_DOWNLOAD?: string
  readonly VITE_DISABLE_UPSTREAM_TITLE_LINK?: string
  readonly VITE_DISABLE_UPSTREAM_REPO_LINKS?: string
  readonly VITE_DISABLE_SPONSOR_AND_LICENSES?: string
  readonly VITE_DISABLE_ABOUT_ATTRIBUTION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
