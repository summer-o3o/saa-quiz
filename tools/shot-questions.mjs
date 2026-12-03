#!/usr/bin/env node
/** 특정 문제 화면을 폰 크기(390×844)로 찍는다. 사용: node tools/shot-questions.mjs 477 710  (로컬 서버 4873 포트) */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'shots')
const BASE = process.env.BASE ?? 'http://localhost:4873'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
mkdirSync(OUT, { recursive: true })
const nums = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
for (const n of nums) {
  await page.goto(`${BASE}/#/q/q${n}`, { waitUntil: 'networkidle0' })
  await page.waitForSelector('[data-mark]', { timeout: 10000 })
  await new Promise((r) => setTimeout(r, 600))
  const full = join(OUT, `q${n}-phone.png`)
  await page.screenshot({ path: full, fullPage: true })
  console.log(full)
  const zoom = await page.$('button[aria-label^="보기 A 원본 그림"]')
  if (zoom) {
    await zoom.click()
    await new Promise((r) => setTimeout(r, 400))
    const z = join(OUT, `q${n}-phone-zoom-A.png`)
    await page.screenshot({ path: z })
    console.log(z)
    await page.keyboard.press('Escape')
  }
}
await browser.close()
