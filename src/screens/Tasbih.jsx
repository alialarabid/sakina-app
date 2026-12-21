import { useEffect, useState } from 'react'
import { load, save, todayKey } from '../lib/storage.js'
import { promptForToday } from '../data/gratitude.js'
import CounterRing from '../components/CounterRing.jsx'
import { useT } from '../lib/i18n.js'
import { useSettings } from '../lib/settings.jsx'
import { readWidget, syncTasbih } from '../lib/widgets.js'
import { PHRASES } from '../data/tasbih.js'
import { App as CapApp } from '@capacitor/app'

const CYCLE = 33
const dayStoreKey = () => 'tasbih:' + todayKey()

export default function Tasbih() {
  const { t, lang, num } = useT()
  const { settings } = useSettings()
  const [phrase, setPhrase] = useState(() => load('tasbih:phrase', PHRASES[0].key))
  const [byPhrase, setByPhrase] = useState(() => load(dayStoreKey(), {}))

  // Every change goes to the app's storage and to the home screen widget.
  const commit = (counts, p = phrase) => {
    setByPhrase(counts)
    setPhrase(p)
    save(dayStoreKey(), counts)
    save('tasbih:phrase', p)
    const a = PHRASES.find((x) => x.key === p)
    syncTasbih(settings, { day: todayKey(), phrase: p, counts, ar: a.ar, en: a.en })
  }

  // Take in what was counted on the widget while the app was closed.
  useEffect(() => {
    const pull = async () => {
      const w = await readWidget('tasbih')
      if (!w || w.day !== todayKey() || !PHRASES.some((x) => x.key === w.phrase)) return
      setByPhrase(w.counts)
      setPhrase(w.phrase)
      save(dayStoreKey(), w.counts)
      save('tasbih:phrase', w.phrase)
    }
    pull()
    const sub = CapApp.addListener('resume', pull)
    return () => { sub.then((h) => h.remove()) }
  }, [])

  const count = byPhrase[phrase] || 0
  const total = Object.values(byPhrase).reduce((a, b) => a + b, 0)
  const cycles = Math.floor(count / CYCLE)
  const inCycle = count % CYCLE
  const progress = count > 0 && inCycle === 0 ? 1 : inCycle / CYCLE

  const tap = () => {
    const nextCount = count + 1
    if (nextCount % CYCLE === 0 && navigator.vibrate) navigator.vibrate([12, 40, 12])
    commit({ ...byPhrase, [phrase]: nextCount })
  }
  const reset = () => commit({ ...byPhrase, [phrase]: 0 })
  const active = PHRASES.find((p) => p.key === phrase)
  const label = (p) => (lang === 'ar' ? p.ar : p.en)

  return (
    <div className="tasbih">
      <div className="phrase-ar ar">{active.ar}</div>
      <div className="phrase-en">{lang === 'en' && active.en}</div>

      <CounterRing
        size={244}
        stroke={7}
        progress={progress}
        onTap={tap}
        ariaLabel={t('a11y.count', { x: label(active), n: inCycle, c: CYCLE })}
        center={
          <span className="tasbih-num">
            {num(count)}
            <small>{cycles > 0 ? t('tasbih.cycles', { n: cycles, c: CYCLE }) : t('tasbih.ofCycle', { c: CYCLE })}</small>
          </span>
        }
      />

      <div className="tasbih-controls">
        {PHRASES.map((p) => (
          <button key={p.key} className={'chip' + (p.key === phrase ? ' on' : '')} onClick={() => commit(byPhrase, p.key)}>
            {label(p)}
          </button>
        ))}
      </div>

      <button className="link-btn" onClick={reset} disabled={!count}>{t('tasbih.reset', { x: label(active) })}</button>
      <div className="daily-total">{t('tasbih.today', { n: total })}</div>

      <div className="gratitude">
        <div className="label">{t('tasbih.shukr')}</div>
        <p>{promptForToday(lang)}</p>
      </div>
    </div>
  )
}
