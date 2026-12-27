import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({
    viewport: { width: 960, height: 600 },
    deviceScaleFactor: 2,
  })
  await p.addInitScript(() => {
    let seed = 9
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  })
  await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  await p.waitForSelector('.menu #globe')
  await p.addStyleTag({
    content:
      '#ui{display:none}#globe{width:635px;left:50%;top:54.5%}#sky:after{background-size:auto 50%}#sky:before{opacity:1}#sky{background:radial-gradient(ellipse at 50% 62%,#7ef5df 0,#387fa4 38%,#203f70 63%,#152043 93%)}',
  })
  await p.waitForTimeout(500)
  const png = await p.screenshot()
  execFileSync(
    'convert',
    ['png:-', '-resize', '960x600', '-quality', '92', 'public/cover.webp'],
    { input: png },
  )
} finally {
  await b.close()
  await server.close()
}
