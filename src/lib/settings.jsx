import { createContext, useContext, useEffect, useState } from 'react'
import { load, save } from './storage.js'
import { DAILY_DEFAULTS } from './daily.js'

const SettingsContext = createContext(null)

// Before v2 the default was Umm al-Qura and it got saved for everyone, so a
// saved 'UmmAlQura' is almost always the old default, not a choice. Move it to auto once.
function loadSettings() {
  const saved = load('settings', {})
  if (!saved.v && saved.calcMethod === 'UmmAlQura') delete saved.calcMethod
  // v3: the Arabic interface hides the English translation unless turned on.
  if (!(saved.v >= 3) && saved.uiLang === 'ar') saved.display = 'arabic'
  // The old 8pm dhikr nudge became one of four: keep only that one on, at 8pm.
  if (saved.remindDhikr) {
    saved.remindDaily = true
    saved.dailyTimes = { morning: null, quran: null, evening: null, sleep: '20:00' }
  }
  delete saved.remindDhikr
  return { ...DEFAULTS, ...saved, v: DEFAULTS.v }
}

// display: 'arabic' (Arabic only) | 'translit' (+ transliteration) | 'full' (+ translation)
const DEFAULTS = {
  theme: 'system',   // 'light' | 'dark' | 'system'
  uiLang: 'en',      // 'en' | 'ar' — interface language (drives RTL)
  display: 'full',
  fontScale: 1,      // 0.9 – 1.4, multiplies Arabic size
  // Prayer times
  coords: null,      // { lat, lng } once the user shares location
  calcMethod: 'auto', // or a CALC_METHODS key
  v: 3,
  madhhab: 'shafi',  // 'shafi' | 'hanafi' (Asr calculation)
  // Reminders (fire only in the installed native app)
  remindPrayers: false,
  remindDaily: false,
  dailyTimes: DAILY_DEFAULTS, // 'HH:MM', or null = that one is off
  dailyAsked: false, // Home offers the daily reminders once
}

function resolveTheme(theme) {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings)

  // Persist + apply theme to the document element.
  useEffect(() => {
    save('settings', settings)
    document.documentElement.setAttribute('data-theme', resolveTheme(settings.theme))
    document.documentElement.style.setProperty('--ar-scale', String(settings.fontScale))
    // Interface language + direction
    const ar = settings.uiLang === 'ar'
    document.documentElement.lang = ar ? 'ar' : 'en'
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
  }, [settings])

  // React to OS theme changes while on 'system'.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (settings.theme === 'system') {
        document.documentElement.setAttribute('data-theme', resolveTheme('system'))
      }
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [settings.theme])

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }))

  return (
    <SettingsContext.Provider value={{ settings, update }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
