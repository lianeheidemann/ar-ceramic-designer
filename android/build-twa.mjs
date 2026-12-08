// Generates the Android (Trusted Web Activity) project for the APK in
// android/build/twa, from the app's web manifest and icons. CI then builds it
// with Gradle (see .github/workflows/deploy.yml).
//
// Usage: VERSION_CODE=12 VERSION_NAME=1.0.12 node build-twa.mjs
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ConsoleLog,
  TwaGenerator,
  TwaManifest,
  fetchUtils,
} from '@bubblewrap/core'

const here = dirname(fileURLToPath(import.meta.url))
const publicDir = join(here, '..', 'app', 'public')
const outDir = join(here, 'build', 'twa')

// Where the app is published (GitHub Pages).
const SITE = 'https://lianeheidemann.github.io/ar-ceramic-designer/'
const PACKAGE_ID = 'io.github.lianeheidemann.arceramicdesigner'

const versionCode = Number(process.env.VERSION_CODE ?? 1)
const versionName = process.env.VERSION_NAME ?? `1.0.${versionCode}`

// Bubblewrap downloads the icons and the web manifest from URLs. Serve them
// from app/public, so the APK always gets the ones in this commit.
const server = createServer(async (req, res) => {
  const path = normalize(
    decodeURIComponent(new URL(req.url, 'http://x').pathname),
  )
  try {
    const body = await readFile(join(publicDir, path))
    const type = path.endsWith('.png') ? 'image/png' : 'application/json'
    res.writeHead(200, { 'Content-Type': type }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const local = `http://127.0.0.1:${server.address().port}/`

try {
  const webManifest = JSON.parse(
    await readFile(join(publicDir, 'manifest.webmanifest'), 'utf8'),
  )
  const twa = TwaManifest.fromWebManifestJson(
    new URL('manifest.webmanifest', SITE),
    webManifest,
  )
  const toLocal = (url) => url && url.replace(SITE, local)
  twa.packageId = PACKAGE_ID
  twa.iconUrl = toLocal(twa.iconUrl)
  twa.maskableIconUrl = toLocal(twa.maskableIconUrl)
  twa.webManifestUrl = new URL('manifest.webmanifest', local)
  twa.appVersionCode = versionCode
  twa.appVersionName = versionName
  twa.signingKey = {
    path: join(here, 'build', 'release.keystore'),
    alias: 'release',
  }
  // Without Digital Asset Links on the site, open in Chrome (Custom Tab) rather
  // than a WebView, which has no WebXR.
  twa.fallbackType = 'customtabs'
  twa.enableNotifications = false

  const error = twa.validate()
  if (error) throw new Error(error)

  fetchUtils.setFetchEngine('node-fetch')
  await new TwaGenerator().createTwaProject(outDir, twa, new ConsoleLog('twa'))
  await twa.saveToFile(join(outDir, 'twa-manifest.json'))
  console.log(
    `Android project for ${versionName} (${versionCode}) in ${outDir}`,
  )
} finally {
  server.close()
}
