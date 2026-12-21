import { Capacitor, registerPlugin } from '@capacitor/core'
import { computeTimes } from './prayer.js'
import { STRINGS } from './i18n.js'
import { load, todayKey } from './storage.js'
import { PHRASES } from '../data/tasbih.js'

// Home/Lock Screen widgets are native (WidgetKit, Android AppWidgets). The app
// hands them plain data through this small native plugin; it is a no-op on the web.
const Bridge = registerPlugin('WidgetBridge')
const native = () => Capacitor.isNativePlatform()

const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']
// ponytail: the widget shows times for 30 days; after a month without opening the app it asks to open it.
const DAYS = 30

const strings = (lang) => ({ ...STRINGS.en, ...STRINGS[lang] })
const langOf = (settings) => (settings.uiLang === 'ar' ? 'ar' : 'en')

async function put(key, value) {
  if (!native()) return
  try { await Bridge.set({ key, value: JSON.stringify(value) }) } catch { /* widget data is best effort */ }
}

export async function readWidget(key) {
  if (!native()) return null
  try {
    const { value } = await Bridge.get({ key })
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

// Prayer times for the next 30 days, as epoch ms per day: [fajr, sunrise, dhuhr, asr, maghrib, isha].
export function syncPrayer(settings) {
  const lang = langOf(settings)
  const S = strings(lang)
  const days = []
  if (settings.coords) {
    const now = new Date()
    for (let d = 0; d < DAYS; d++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12)
      const pt = computeTimes(settings.coords, settings.calcMethod, settings.madhhab, date)
      days.push(KEYS.map((k) => pt[k].getTime()))
    }
  }
  return put('prayer', {
    lang,
    names: KEYS.map((k) => S['p.' + k]),
    next: S['prayer.next'],
    in: S['prayer.in'],
    empty: S['prayer.share'],
    days,
  })
}

// Tasbih state the widget counts on. `ar`/`en` are the app's own phrase text.
export function syncTasbih(settings, { day, phrase, counts, ar, en }) {
  const lang = langOf(settings)
  return put('tasbih', {
    lang, day, phrase, counts, ar, en,
    title: strings(lang)['tasbih.title'],
    t: Date.now(),
  })
}

// On app start and language change: keep what the widget counted today, refresh its labels.
export async function refreshTasbih(settings) {
  const w = await readWidget('tasbih')
  const day = todayKey()
  if (w && w.day === day) return syncTasbih(settings, w)
  const key = load('tasbih:phrase', PHRASES[0].key)
  const a = PHRASES.find((x) => x.key === key) || PHRASES[0]
  return syncTasbih(settings, { day, phrase: a.key, counts: load('tasbih:' + day, {}), ar: a.ar, en: a.en })
}
