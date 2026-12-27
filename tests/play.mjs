import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { strict as assert } from 'node:assert'
import { mkdirSync } from 'node:fs'

const output = 'test-results'
mkdirSync(output, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function check(width, height) {
  const touch = width < 800
  const page = await browser.newPage({
    viewport: { width, height },
    locale: 'ru-RU',
    hasTouch: touch,
    isMobile: touch,
  })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const read = () =>
    page.evaluate(() => JSON.parse(window.render_game_to_text()))
  const button = (name) => page.locator('[data-action="' + name + '"]')
  const choose = async (name) =>
    touch ? button(name).tap() : button(name).click()
  const key = (k) => page.keyboard.press(k)
  const snap = async (id) => {
    await page.evaluate(() => document.fonts.ready)
    const bad = await page
      .locator('button, h1, .card, .hint, .intro, .checks')
      .evaluateAll((nodes) =>
        nodes.flatMap((node) => {
          const r = node.getBoundingClientRect()
          return r.left < -0.1 ||
            r.top < -0.1 ||
            r.right > innerWidth + 0.1 ||
            r.bottom > innerHeight + 0.1 ||
            (node.tagName === 'BUTTON' && (r.width < 43.98 || r.height < 43.98))
            ? [node.dataset.action || node.className]
            : []
        }),
      )
    assert.deepEqual(bad, [], width + ' ' + id + ' layout ' + bad)
    await page.screenshot({ path: output + '/' + width + '-' + id + '.png' })
  }
  await page.goto(url, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  await snap('menu')
  await choose('mute')
  if (!touch) {
    await button('language').focus()
    await key('Enter')
    await button('ru').focus()
    await key('Enter')
  } else {
    await choose('language')
    await choose('ru')
  }
  await snap('menu-ru')
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await page.locator('html').getAttribute('lang'), 'ru')
  await choose('start')
  await choose('pick0')
  await choose('spot0')
  await snap('play-ru')
  await choose('pause')
  const before = await read()
  assert.equal(before.mode, 'pause')
  await choose('language')
  await snap('pause-ru')
  await choose('en')
  assert.deepEqual(await read(), before)
  await choose('resume')
  assert.ok((await read()).board[0])
  await choose('undo')
  assert.equal((await read()).board[0], null)
  await choose('pause')
  await choose('start')
  await snap('play')
  // Solve directly from rendered postcard content, without importing game code.
  for (let round = 0; round < 6; round++) {
    const plan = await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('.toy'), (el) =>
        el.getAttribute('aria-label'),
      )
      return Array.from(document.querySelectorAll('.stencil'), (el) => {
        const i = labels.indexOf(el.querySelector('img').alt)
        const turns = '↓←↑→'.indexOf(el.innerText.trim().slice(-1))
        return { i, turns }
      })
    })
    assert.ok(plan.length >= 3 && plan.length <= 5)
    if (plan.some((p) => p.turns === -1)) {
      await choose('view')
      const alt = await page.locator('.stencil b').allTextContents()
      plan.forEach((p, i) => {
        if (p.turns < 0) {
          const other = '↓←↑→'.indexOf(alt[i].slice(-1))
          assert.ok(other === 1 || other === 3)
          p.turns = other - 1
        }
      })
      await choose('view')
      await page.waitForTimeout(600)
    }
    for (const [spot, { i, turns }] of plan.entries()) {
      assert.ok(i >= 0 && turns >= 0)
      if (touch) await page.locator('.toy').nth(i).tap()
      else await key(String(i + 1))
      for (let j = 0; j <= turns; j++) {
        if (touch) await choose('spot' + spot)
        else await key('abcde'[spot])
      }
    }
    assert.equal(await button('snow').count(), 0)
    if (round === 5) await snap('front')
    if (touch) await choose('view')
    else await key('v')
    assert.equal((await read()).ready, true)
    if (round === 5) {
      await page.waitForTimeout(950)
      await snap('right')
      if (touch) {
        await choose('spot3')
        assert.equal((await read()).ready, false)
        await choose('undo')
        assert.equal((await read()).ready, true)
      }
    }
    await choose('snow')
    assert.equal((await read()).mode, round === 5 ? 'won' : 'snow')
    if (round === 0) await snap('snow')
    if (round < 5) await choose('next')
  }
  await snap('won')
  const score = (await read()).score
  assert.ok(score >= 600 && score <= 750)
  await page.reload({ waitUntil: 'networkidle' })
  assert.match(
    await page.locator('.best').innerText(),
    new RegExp(String(score)),
  )
  if (!touch) {
    await page.clock.install()
    await choose('start')
    await page.clock.fastForward(151000)
    await page.waitForSelector('.lost')
    assert.equal((await read()).mode, 'lost')
    await snap('lost')
    await choose('start')
    assert.equal((await read()).score, 0)
  }
  console.log(width, height, 'passed, all six solved, score', score)
  await page.close()
}
try {
  for (const [w, h] of [
    [360, 640],
    [640, 360],
    [1280, 800],
  ])
    await check(w, h)
  const blocked = await browser.newPage()
  await blocked.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('disabled')
      },
    }),
  )
  await blocked.goto(url, { waitUntil: 'networkidle' })
  await blocked.click('[data-action=language]')
  await blocked.click('[data-action=ru]')
  assert.equal(await blocked.locator('html').getAttribute('lang'), 'ru')
  assert.deepEqual(errors, [])
  console.log(
    'Blocked storage and language change passed. No page errors or failed assets.',
  )
} finally {
  await browser.close()
  await server.close()
}
