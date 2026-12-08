// 星火生图部署构建：把 deploy/xhcy-preset.json 内嵌为预置配置后执行生产构建。
// 用法：node deploy/build-xhcy.mjs
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const preset = JSON.parse(readFileSync(resolve(root, 'deploy/xhcy-preset.json'), 'utf-8'))
if (!Array.isArray(preset.profiles) || preset.profiles.length === 0) {
  console.error('deploy/xhcy-preset.json 缺少 profiles')
  process.exit(1)
}

const embedded = `embedded-config:${Buffer.from(JSON.stringify(preset), 'utf-8').toString('base64')}`
const env = {
  ...process.env,
  VITE_DEFAULT_API_URL: embedded,
  VITE_SHOW_PRESET_CONFIG_ONLY: 'true',
  VITE_LOCK_PRESET_CONFIG_PARAMS: 'true',
  // 只锁定接口地址。模型名单在页面里向同源 /api/public-image-models 要，不打进包。
  VITE_SYNC_PUBLIC_IMAGE_CATALOG: 'true',
  VITE_DISABLE_RELEASE_CHECK: 'true',
  VITE_DISABLE_STARTUP_CLOUD_SYNC: 'true',
  // 网页版不提供上游客户端下载，顶栏标题也不链到上游仓库
  VITE_DISABLE_CLIENT_DOWNLOAD: 'true',
  VITE_DISABLE_UPSTREAM_TITLE_LINK: 'true',
  // 关于、操作指南、感谢弹窗和更新弹窗也不留指向上游仓库的入口
  VITE_DISABLE_UPSTREAM_REPO_LINKS: 'true',
  // 不显示第三方许可，也不显示爱发电赞助入口
  VITE_DISABLE_SPONSOR_AND_LICENSES: 'true',
  // 不显示关于页顶部的项目名、作者和感谢文案
  VITE_DISABLE_ABOUT_ATTRIBUTION: 'true',
  VITE_BUILTIN_FONT_SOURCE: 'local',
}

const result = spawnSync('npm', ['run', 'build'], { cwd: root, env, stdio: 'inherit', shell: process.platform === 'win32' })
process.exit(result.status ?? 1)
