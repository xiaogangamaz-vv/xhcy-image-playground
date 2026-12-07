# 星火生图部署说明

本目录是 ai.xhcyai.org「纯生图」网页的部署文件，基于 gpt_image_playground 的预置配置机制，不改动应用本身的部署方式。

## 文件

- `xhcy-preset.json`：预置配置。三个配置的接口地址都指向 `https://ai.xhcyai.org`，不含 API Key，也不写死模型名单。用户打开页面后在「设置 → 当前配置」中填入自己的平台令牌（令牌需包含图像模型权限）。
  - 「星火 · GPT Image」（默认）：`openai` 供应商。公开目录里的 GPT Image 模型归到这里。有参考图时，只有 `gpt-image-2.6-flare` 和 `gpt-image-2.6-sunburst` 走 `/v1/images/edits`；其余（含 `gpt-image-2.5`）走 `/v1/images/generations`，参考图放在 JSON `image`。
  - 「星火 · Gemini 图像」：`openai` 供应商。nano-banana 与 Gemini 图像模型归到这里，按模型族走兼容接口（比例发 `aspect_ratio`、分辨率档位发 `size`，参考图走 generations 的 `image_urls`）。
  - 「星火 · Seedream」：`new-api` 供应商。Seedream 模型（含 flash、pro、layer-decomposition）归到这里，走兼容接口的 generations。
- `build-xhcy.mjs`：构建脚本。把预置配置编码为 `embedded-config:` 形式的 `VITE_DEFAULT_API_URL`，并开启 `VITE_SHOW_PRESET_CONFIG_ONLY`（只显示预置配置）与 `VITE_LOCK_PRESET_CONFIG_PARAMS`（锁定接口地址等预置参数，API Key 仍可编辑）。同时打开 `VITE_SYNC_PUBLIC_IMAGE_CATALOG`（启动和刷新时请求同源 `GET /api/public-image-models`）、`VITE_DISABLE_RELEASE_CHECK`（不请求 GitHub Releases）、`VITE_DISABLE_STARTUP_CLOUD_SYNC`（启动时不请求 S3 / WebDAV）和 `VITE_BUILTIN_FONT_SOURCE=local`（内置字体不走 jsDelivr / zeoseven）。目录请求失败时提示错误，不退回构建时的模型名单。

## 构建

```sh
npm install
node deploy/build-xhcy.mjs
```

产物在 `dist/`。

## 部署

把 `dist/` 作为静态文件同源挂载到平台域名下：

```text
https://ai.xhcyai.org/image
```

同源是硬要求：平台接口不接受跨域浏览器预检，页面与 `/v1/*` 接口同域才能直连。应用构建使用相对路径（`base: './'`），子路径挂载不需要改构建配置；服务器需把 `/image` 下未命中的路径回退到 `index.html`（SPA 回退）。

用户侧流程：打开页面 → 在设置中粘贴自己的 ai.xhcyai.org 令牌 → 选择模型出图。令牌保存在用户浏览器本地，重新部署不会覆盖。模型名单每次打开或刷新页面时从平台的公开图像目录更新，后台改动公开模型后无需重新构建前端。

生产环境只把 `dist/` 作为静态文件挂到 `/image/`。不要使用本目录的 `nginx.conf` 或镜像里的 `/api-proxy` 作为这套页面的反代。
