export type ImageReferenceRoute = 'edits' | 'generations'

/**
 * 有参考图时才查这张表；没有参考图时一律走 generations。
 * 站点只把 gpt-image-2.6-flare / gpt-image-2.6-sunburst 放在 native edits。
 * gpt-image-2.5（含 flare、sunburst）虽已准入 edits，合同仍是 generations + JSON image，上游也不会把 generations 加参考图改道 edits。
 * 其余模型（gpt-image-2、vip、2.5-flare 等）打 edits 会 501，因此默认 generations。
 */
const NATIVE_EDITS_MODEL = /(?:^|\/)gpt-image-2\.6[-/](?:flare|sunburst)(?:$|\/)/i

export function imageReferenceRoute(model: string): ImageReferenceRoute {
  return NATIVE_EDITS_MODEL.test(model.trim()) ? 'edits' : 'generations'
}
