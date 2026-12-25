import { useSettings } from '../lib/settings.jsx'
import { useT } from '../lib/i18n.js'
import { isNative, ensurePermission } from '../lib/notifications.js'
import { DAILY_DEFAULTS } from '../lib/daily.js'

// Asked once, on Home, until the user answers.
export default function DailyPrompt() {
  const { settings, update } = useSettings()
  const { t } = useT()
  if (!isNative() || settings.dailyAsked) return null

  const yes = async () => {
    const ok = await ensurePermission()
    update({ dailyAsked: true, ...(ok && { remindDaily: true, dailyTimes: DAILY_DEFAULTS }) })
  }
  return (
    <section className="daily-prompt">
      <div className="pp-title">{t('daily.ask')}</div>
      <div className="pp-sub">{t('daily.askSub')}</div>
      <div className="daily-actions">
        <button className="btn-primary" onClick={yes}>{t('daily.yes')}</button>
        <button className="link-btn" onClick={() => update({ dailyAsked: true })}>{t('daily.no')}</button>
      </div>
    </section>
  )
}
