interface Env {
  production: boolean
  baseUrl: string
  serviceWorker?: Pick<ServiceWorkerContainer, 'register'>
}

/**
 * Registers the service worker that keeps the app working offline (see
 * build/serviceWorker.ts). Production builds only: the dev server and the
 * end-to-end tests run without it.
 */
export async function registerServiceWorker(
  env: Env = {
    production: import.meta.env.PROD,
    baseUrl: import.meta.env.BASE_URL,
    serviceWorker: navigator.serviceWorker,
  },
): Promise<boolean> {
  if (!env.production || !env.serviceWorker) return false
  try {
    await env.serviceWorker.register(`${env.baseUrl}sw.js`, {
      scope: env.baseUrl,
    })
    return true
  } catch (error) {
    console.warn('Service worker registration failed', error)
    return false
  }
}
