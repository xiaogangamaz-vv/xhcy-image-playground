# 星火生图部署说明

本目录是 ai.xhcyai.org「纯生图」网页的部署文件，基于 gpt_image_playground 的预置配置机制，不改动应用本身的部署方式。

## 文件

- `xhcy-preset.json`：预置配置。三个配置的接口地址都指向 `https://ai.xhcyai.org`，不含 API Key，用户打开页面后在「设置 → 当前配置」中填入自己的平台令牌（令牌需包含图像模型权限）。
  - 「星火 · GPT Image」（默认）：`openai` 供应商，gpt-image-2.5 / 2.6-flare / 2.6-sunburst，走 Images API。
  - 「星火 · Gemini 图像」：`openai` 供应商，nano-banana-2 / nano-banana-pro / gemini-nano-banana-2.1 / gemini-2.5-flash-image，按模型族走兼容接口（比例发 `aspect_ratio`、分辨率档位发 `size`）。
  - 「星火 · Seedream」：`new-api` 供应商，seedream-v5.5，走兼容接口的 seedream 形状。
- `build-xhcy.mjs`：构建脚本。把预置配置编码为 `embedded-config:` 形式的 `VITE_DEFAULT_API_URL`，并开启 `VITE_SHOW_PRESET_CONFIG_ONLY`（只显示预置配置）与 `VITE_LOCK_PRESET_CONFIG_PARAMS`（锁定预置参数，API Key 仍可编辑），然后执行生产构建。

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

用户侧流程：打开页面 → 在设置中粘贴自己的 ai.xhcyai.org 令牌 → 选择模型出图。令牌保存在用户浏览器本地，重新部署不会覆盖。
