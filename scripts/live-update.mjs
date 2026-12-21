// Publish the current web code to phones already on a store version, without a store release.
//   node scripts/live-update.mjs        → builds, zips, writes updates/<store version>.json
// Then merge to main: Vercel serves updates/ on the Sakina site and phones pick it up
// the next time the app opens. Only web code (src/) changes this way; native changes still
// need a store release. Never run it for a version that is still in store review.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'

const SITE = process.env.VITE_UPDATE_SITE || 'https://sakina-app-mu.vercel.app'
const store = readFileSync('android/app/build.gradle', 'utf8').match(/versionName "([^"]+)"/)[1]
const ios = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8').match(/MARKETING_VERSION = ([^;]+);/)[1]
if (ios !== store) throw new Error(`iOS ${ios} and Android ${store} versions differ: fix that first`)

const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 12)
const version = `${store}.${stamp}`
execFileSync('npx', ['vite', 'build'], { stdio: 'inherit' })
for (const f of readdirSync('updates')) if (f.startsWith(store + '.')) rmSync('updates/' + f) // keep one zip per store version
const zip = `updates/${version}.zip`
execFileSync('zip', ['-qrX', '../' + zip, '.', '-x', '.*', '*/.*'], { cwd: 'dist' })
const checksum = createHash('sha256').update(readFileSync(zip)).digest('hex')
writeFileSync(`updates/${store}.json`, JSON.stringify({ version, url: `${SITE}/${zip}`, checksum }, null, 2) + '\n')
console.log(`Ready: ${version} for store version ${store}. Merge to main to publish.`)
