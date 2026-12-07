import { describe, expect, it } from 'vitest'
import { imageReferenceRoute } from './refRouting'

describe('imageReferenceRoute', () => {
  it.each([
    'gpt-image-2.6-flare',
    'gpt-image-2.6-sunburst',
    'GPT-IMAGE-2.6-FLARE',
    'openai/gpt-image-2.6/flare',
    'openai/gpt-image-2.6/sunburst',
  ])('%s 有参考图时走 edits', (model) => {
    expect(imageReferenceRoute(model)).toBe('edits')
  })

  it.each([
    'gpt-image-2',
    'gpt-image-2-vip',
    'gpt-image-2.5',
    'gpt-image-2.5-flare',
    'gpt-image-2.5-sunburst',
    'gpt-image-2.6',
    'nano-banana-2',
    'nano-banana-pro',
    'gemini-nano-banana-2.1',
    'gemini-2.5-flash-image',
    'seedream-v5-flash',
    'seedream-v5-pro',
    'seedream-v5-flash/layer-decomposition',
    'seedream-v5-pro/layer-decomposition',
    'seedream-v5.5',
  ])('%s 有参考图时走 generations', (model) => {
    expect(imageReferenceRoute(model)).toBe('generations')
  })
})
