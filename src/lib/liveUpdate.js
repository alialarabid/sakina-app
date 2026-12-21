import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { App as CapApp } from '@capacitor/app'
import { CapacitorUpdater } from '@capgo/capacitor-updater'

// New web code without a store release. The Sakina site serves updates/<store version>.json
// (made by scripts/live-update.mjs). No file for a store version = that version gets none,
// so a build under store review keeps the code it was submitted with.
const SITE = import.meta.env.VITE_UPDATE_SITE || 'https://sakina-app-mu.vercel.app' // env only for local tests

export async function checkForUpdate() {
  if (!Capacitor.isNativePlatform()) return
  try {
    await CapacitorUpdater.notifyAppReady() // this code runs, so keep it (else the plugin rolls back)
    const { version: store } = await CapApp.getInfo()
    // Native request: no CORS needed on the site.
    const res = await CapacitorHttp.get({ url: `${SITE}/updates/${store}.json?t=${Date.now()}` })
    if (res.status !== 200 || !res.data?.version) return
    const { version, url, checksum } = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
    const { bundle } = await CapacitorUpdater.current()
    if (bundle.version === version) return
    const { bundles } = await CapacitorUpdater.list()
    const ready = bundles.find((b) => b.version === version && b.status === 'success')
    const b = ready || (await CapacitorUpdater.download({ version, url, checksum }))
    await CapacitorUpdater.next({ id: b.id }) // applies when the app is next closed or backgrounded
  } catch {
    /* offline or a bad file: keep the current code */
  }
}
