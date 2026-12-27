// Run on a locally stamped publisher artifact. Portal responses are supplied
// entirely by Playwright routes. Nothing leaves the browser during this test.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const website = 'https://procrastinate.games',
  game = 'https://snowglobe-architect.procrastinate.games'
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(14000)
  await page.context().setOffline(true)
  await page.setContent(fs.readFileSync('test-results/Snowglobe-Architect.html', 'utf8'))
  await page.click('[data-action=start]')
  await page.click('[data-action=pick0]')
  await page.click('[data-action=spot0]')
  const rect = await page.locator('[data-action=spot0]').boundingBox()
  await page.mouse.click(rect.x + rect.width / 2, rect.y - 28)
  assert.equal(
    await page.evaluate(() => JSON.parse(render_game_to_text()).board[0].d),
    1,
  )
  await page.waitForFunction(() => navigator.onLine === false)
  console.log('Offline file opens and a click on the 3D cottage rotates it')
  await page.close()
  const p = await browser.newPage({
    viewport: { width: 360, height: 555 },
    isMobile: true,
    hasTouch: true,
  })
  p.on('pageerror', (err) => errors.push(err.message))
  p.setDefaultTimeout(14000)
  await p.route('**/*', (route) => {
    const u = new URL(route.request().url())
    if (u.origin === website && u.pathname === '/pg-save/v1.js')
      return route.fulfill({
        path: process.env.PG_SAVE || '../pg-website/public/pg-save/v1.js',
      })
    if (u.origin === website && u.pathname === '/fixture/')
      return route.fulfill({
        contentType: 'text/html',
        body: `<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
   <body style="margin:0"><script>window.snapshots=[];addEventListener('message',ev=>{
      if(ev.origin!=='${game}')return;
      if(ev.data.type==='pg-save:hello')ev.source.postMessage({type:'pg-save:mode',v:1,mode:'cloud'},ev.origin)
      if(ev.data.type==='pg-save:snapshot')window.snapshots.push(ev.data.data)
   })</script><button onclick="this.replaceWith(document.querySelector('template').content.cloneNode(true))">Let’s play</button>
   <template><iframe title="Play Snowglobe Architect" style="border:0;width:100vw;height:100dvh" allow="fullscreen; autoplay" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="${game}/"></iframe></template></body>`,
      })
    if (u.origin === game)
      return route.fulfill({
        path: 'dist' + (u.pathname === '/' ? '/index.html' : u.pathname),
      })
    errors.push('Unexpected request ' + u.origin)
    return route.abort()
  })
  await p.goto(website + '/fixture/')
  await p.getByText('Let’s play').tap()
  const f = p.frameLocator('iframe'),
    tap = (action) => f.locator('[data-action=' + action + ']').tap()
  await f.locator('h1').waitFor()
  const frame = p.frames().find((frame) => frame.url() === game + '/')
  assert.equal(await frame.evaluate(() => window.__pgSaveLoader), 1)
  await frame.waitForFunction(() => window.__pgSave?.v === 1)
  assert.equal(
    await f.locator('link[rel=canonical]').getAttribute('href'),
    game + '/',
  )
  assert.equal(
    await f.locator('meta[name=robots]').getAttribute('content'),
    'index, follow',
  )
  assert.equal(
    JSON.parse(await f.locator('#platform-game-schema').textContent())['@type'],
    'VideoGame',
  )
  assert.equal(
    await f.locator('meta[property="og:image"]').getAttribute('content'),
    game + '/cover.webp',
  )
  await frame.evaluate(() => localStorage.setItem('test:unrelated', 'excluded'))
  await tap('language')
  await tap('ru')
  await p.screenshot({ path: 'test-results/embed-menu.png' })
  await tap('start')
  await tap('pick0')
  await tap('spot0')
  await p.screenshot({ path: 'test-results/embed-portrait.png' })
  await p.setViewportSize({ width: 640, height: 272 })
  await tap('pick1')
  await tap('spot1')
  await p.screenshot({ path: 'test-results/embed-landscape.png' })
  await tap('pick2')
  await tap('spot2')
  await tap('view')
  await tap('snow')
  await f.locator('.snow').waitFor()
  await p.waitForFunction(() =>
    window.snapshots.some((s) => s['pg:snowglobe-architect:best'] === '100'),
  )
  const snap = await p.evaluate(() => window.snapshots.at(-1))
  assert.equal(snap['pg:snowglobe-architect:locale'], 'ru')
  assert.ok(!('test:unrelated' in snap))
  assert.deepEqual(errors, [])
  console.log(
    'Local iframe fixture, Russian touch and resize, v8 SEO, loader and filtered snapshot passed',
  )
} finally {
  await browser.close()
}
