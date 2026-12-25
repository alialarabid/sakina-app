// Run: npx esbuild scripts/check-daily.mjs --bundle --platform=node --format=cjs | node
import assert from 'node:assert'
import { DAILY, DAILY_DEFAULTS, dailyNotifications } from '../src/lib/daily.js'
import { STRINGS } from '../src/lib/i18n.js'
import duas from '../src/data/duas.json'

const base = { remindDaily: true, dailyTimes: DAILY_DEFAULTS }
const en = dailyNotifications(base, STRINGS.en)
const ar = dailyNotifications(base, STRINGS.ar)
const arabic = /[\u0600-\u06FF]/, latin = /[A-Za-z]/

assert.equal(en.length, 4)
assert.deepEqual(en.map((n) => n.schedule.on), [{ hour: 7, minute: 0, second: 0 }, { hour: 13, minute: 30, second: 0 }, { hour: 16, minute: 30, second: 0 }, { hour: 21, minute: 30, second: 0 }])
assert.deepEqual(ar.map((n) => n.id), en.map((n) => n.id)) // same ids: a language change replaces, never doubles
for (const n of en) assert(n.title && n.body && !arabic.test(n.title + n.body), 'English only')
for (const n of ar) assert(n.title && n.body && !latin.test(n.title + n.body), 'Arabic only')
assert.equal(dailyNotifications({ ...base, remindDaily: false }, STRINGS.en).length, 0)
assert.equal(dailyNotifications({ ...base, dailyTimes: { ...DAILY_DEFAULTS, quran: null } }, STRINGS.en).length, 3)
assert(duas.categories.some((c) => c.id === DAILY.sleep.open[1] && c.title === 'Before sleeping'))
console.log('daily reminders ok')
