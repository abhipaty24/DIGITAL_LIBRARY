// Regenerates the downloadable lab PDFs from the pages themselves.
// Run after editing a lab:  npm run build && npx vite preview --base /DIGITAL_LIBRARY/ &
//   then: npm i --no-save playwright && node scripts/make-lab-pdfs.mjs
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { cloudLabs } from '../src/data/cloudLabs/index.js'

const base = process.env.BASE_URL || 'http://localhost:4173/DIGITAL_LIBRARY'
mkdirSync('public/assets/cloud-labs/pdf', { recursive: true })
const browser = await chromium.launch()
for (const lab of cloudLabs.filter((l) => l.pdf)) {
  const page = await browser.newPage()
  await page.goto(`${base}/cloud-lab/${lab.id}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.cloud-lab')
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
  await page.emulateMedia({ media: 'print' })
  await page.pdf({ path: `public/${lab.pdf}`, format: 'A4', printBackground: true, preferCSSPageSize: true })
  await page.close()
}
await browser.close()
