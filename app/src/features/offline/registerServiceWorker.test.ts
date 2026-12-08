import { describe, expect, it, vi } from 'vitest'
import { registerServiceWorker } from './registerServiceWorker'

describe('registerServiceWorker', () => {
  it('registers sw.js under the base path in production', async () => {
    const register = vi.fn(async () => ({}) as ServiceWorkerRegistration)
    const ok = await registerServiceWorker({
      production: true,
      baseUrl: '/ar-ceramic-designer/',
      serviceWorker: { register },
    })
    expect(ok).toBe(true)
    expect(register).toHaveBeenCalledWith('/ar-ceramic-designer/sw.js', {
      scope: '/ar-ceramic-designer/',
    })
  })

  it('does nothing outside production', async () => {
    const register = vi.fn()
    const ok = await registerServiceWorker({
      production: false,
      baseUrl: '/',
      serviceWorker: { register },
    })
    expect(ok).toBe(false)
    expect(register).not.toHaveBeenCalled()
  })

  it('does nothing without service worker support', async () => {
    expect(
      await registerServiceWorker({ production: true, baseUrl: '/' }),
    ).toBe(false)
  })

  it('reports a failed registration', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const register = vi.fn(async () => {
      throw new Error('blocked')
    })
    expect(
      await registerServiceWorker({
        production: true,
        baseUrl: '/',
        serviceWorker: { register },
      }),
    ).toBe(false)
  })
})
