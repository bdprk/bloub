// @vitest-environment happy-dom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, onTestFinished, vi } from 'vitest'
import { PlushBody } from './body'
import { transitionFrame } from './transition'
import * as warp from './warp'

const change = {
  before: { url: 'first.webp', radii: [1] },
  after: { url: 'next.webp', radii: [1.2] },
  startTime: 0,
  textures: {
    before: new Image(),
    after: new Image(),
  },
}

const avatar = (
  <svg>
    <PlushBody change={change} transition="warp" frame={transitionFrame('warp', 0.1)} />
  </svg>
)

async function mountWarp(strict = false) {
  const host = document.createElement('div')
  const root = createRoot(host)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)

  onTestFinished(async () => {
    try {
      await act(async () => root.unmount())
    } finally {
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
    }
  })

  await act(async () => root.render(strict ? <StrictMode>{avatar}</StrictMode> : avatar))
  return { root, host }
}

it('reuses the canvas during Strict Mode replay and releases WebGL on unmount', async () => {
  const dispose = vi.fn()

  const create = vi.spyOn(warp, 'createWarp').mockReturnValue({
    draw: vi.fn(),
    dispose,
  })

  const { root } = await mountWarp(true)
  expect(create).toHaveBeenCalledTimes(1)
  expect(dispose).not.toHaveBeenCalled()

  await act(async () => root.render(null))
  expect(dispose).toHaveBeenCalledTimes(1)
})

it('recreates the warp renderer when textures change on the same startTime', async () => {
  const disposeFirst = vi.fn()
  const disposeSecond = vi.fn()

  const create = vi
    .spyOn(warp, 'createWarp')
    .mockReturnValueOnce({
      draw: vi.fn(),
      dispose: disposeFirst,
    })
    .mockReturnValueOnce({
      draw: vi.fn(),
      dispose: disposeSecond,
    })

  const { root } = await mountWarp()
  expect(create).toHaveBeenCalledTimes(1)
  expect(disposeFirst).not.toHaveBeenCalled()

  const updated = {
    ...change,
    after: { url: 'third.webp', radii: [1.4] },
    textures: {
      before: new Image(),
      after: new Image(),
    },
  }

  await act(async () =>
    root.render(
      <svg>
        <PlushBody change={updated} transition="warp" frame={transitionFrame('warp', 0.2)} />
      </svg>,
    ),
  )

  expect(disposeFirst).toHaveBeenCalledTimes(1)
  expect(create).toHaveBeenCalledTimes(2)
  expect(disposeSecond).not.toHaveBeenCalled()

  await act(async () => root.render(null))
  expect(disposeSecond).toHaveBeenCalledTimes(1)
})

it.each(['context', 'compile', 'link'])(
  'uses the destination image when warp fails at %s',
  async (stage) => {
    const loseContext = vi.fn()
    const gl = {
      isContextLost: () => false,
      getExtension: () => ({ loseContext }),
      createProgram: vi.fn(),
      createShader: vi.fn(),
      shaderSource: vi.fn(),
      compileShader: vi.fn(),
      attachShader: vi.fn(),
      linkProgram: vi.fn(),
      getShaderParameter: () => stage !== 'compile',
      getProgramParameter: () => false,
      getShaderInfoLog: () => 'compile failure',
      getProgramInfoLog: () => 'link failure',
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      if (stage === 'context') {
        throw new Error('unavailable')
      }

      return gl as unknown as WebGL2RenderingContext
    })

    const { host } = await mountWarp()
    expect(host.querySelector('image')?.getAttribute('href')).toBe('next.webp')
    expect(loseContext).toHaveBeenCalledTimes(stage === 'context' ? 0 : 1)
  },
)
