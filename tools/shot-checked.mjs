#!/usr/bin/env node
/** 확인까지 누른 문제 화면(형광펜: 노랑=문제 조건·정답, 빨강=오답)을 폰 크기로 찍는다.
 *  일부러 오답을 골라서 빨간 형광펜과 오답 이유가 보이게 한다.
 *  사용: node tools/shot-checked.mjs 900 887 710  (로컬 서버 4873 포트, BASE로 바꿀 수 있음) */
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'shots')
const BASE = process.env.BASE ?? 'http://localhost:4873'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
mkdirSync(OUT, { recursive: true })
const bank = JSON.parse(readFileSync(join(ROOT, 'public/data/questions.json'), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
for (const n of process.argv.slice(2)) {
  const q = byId.get(`q${n}`)
  if (!q) throw new Error(`q${n} 없음`)
  const labels = q.choices.map((c) => c.label)
  const wrong = labels.filter((l) => !q.answer.includes(l))
  // 오답 하나 + (2개 고르기면) 정답 하나를 고른다
  const pick = q.pick > 1 ? [wrong[0], q.answer[0]] : [wrong[0]]
  await page.goto(`${BASE}/#/single?q=q${n}`, { waitUntil: 'networkidle0' })
  await page.waitForSelector('[role="group"][aria-label="보기"]', { timeout: 10000 })
  for (const l of pick) {
    await page.keyboard.press(String(labels.indexOf(l) + 1))
    await new Promise((r) => setTimeout(r, 150))
  }
  await page.keyboard.press('Enter')
  await page.waitForSelector('mark.hl', { timeout: 10000 })
  await new Promise((r) => setTimeout(r, 700))
  const full = join(OUT, `checked-q${n}-phone.png`)
  await page.screenshot({ path: full, fullPage: true })
  const bad = await page.$$eval('mark.hl-bad', (m) => m.length)
  const hl = await page.$$eval('mark.hl', (m) => m.length)
  console.log(`${full}  노랑 ${hl} · 빨강 ${bad}`)
}
await browser.close()
