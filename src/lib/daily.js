// The four daily reminders: default time and the page a tap opens.
// Sakina has no Quran page, so that one opens Home.
export const DAILY = {
  morning: { id: 901, time: '07:00', open: ['adhkar', 'morning'] },
  quran: { id: 902, time: '13:30', open: ['home'] },
  evening: { id: 903, time: '16:30', open: ['adhkar', 'evening'] },
  sleep: { id: 904, time: '21:30', open: ['duas', 28] }, // 28 = "Before sleeping"
}
export const DAILY_DEFAULTS = Object.fromEntries(Object.entries(DAILY).map(([k, d]) => [k, d.time]))

// Repeating notifications, worded from s: the app language's STRINGS. A null time means that one is off.
export function dailyNotifications({ remindDaily, dailyTimes }, s) {
  if (!remindDaily) return []
  return Object.entries(DAILY).filter(([k]) => dailyTimes[k]).map(([k, d]) => {
    const [hour, minute] = dailyTimes[k].split(':').map(Number)
    return {
      id: d.id,
      title: s[`daily.${k}`],
      body: s[`daily.${k}Body`],
      smallIcon: 'ic_stat_sakina',
      sound: 'default', // iOS stays silent unless a sound is named
      schedule: { on: { hour, minute, second: 0 }, allowWhileIdle: true },
      extra: { open: d.open },
    }
  })
}
