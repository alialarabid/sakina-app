// Run: node scripts/check-prayer.mjs
// Dubai, 20 Dec 2026, Dubai (IACAD) timetable: Fajr 05:37, Dhuhr 12:19, Maghrib 17:37, Isha 18:56.
import assert from 'node:assert'
process.env.TZ = 'Asia/Dubai'
const { autoMethod, computeTimes } = await import('../src/lib/prayer.js')

assert.equal(autoMethod(), 'Dubai')
assert.equal(autoMethod('Asia/Riyadh'), 'UmmAlQura')
assert.equal(autoMethod('Europe/London'), 'MuslimWorldLeague')

const pt = computeTimes({ lat: 25.2048, lng: 55.2708 }, 'auto', 'shafi', new Date(2026, 11, 20))
const want = { fajr: 5 * 60 + 37, dhuhr: 12 * 60 + 19, maghrib: 17 * 60 + 37, isha: 18 * 60 + 56 }
for (const [k, min] of Object.entries(want)) {
  const got = pt[k].getHours() * 60 + pt[k].getMinutes()
  assert.ok(Math.abs(got - min) <= 1, `${k}: got ${pt[k]}`)
}
console.log('prayer times ok')
