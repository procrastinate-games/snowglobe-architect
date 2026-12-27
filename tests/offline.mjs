// Bundle local QA artifacts without adding a deployment workflow.
import fs from 'node:fs'
import { join, resolve } from 'node:path'
const read = (path) => fs.readFileSync(path, 'utf8')
function data(path) {
  const type = path.endsWith('.svg')
    ? 'image/svg+xml'
    : path.endsWith('.mp3')
      ? 'audio/mpeg'
      : 'font/woff2'
  return 'data:' + type + ';base64,' + fs.readFileSync(path).toString('base64')
}
const out = resolve('test-results/Snowglobe-Architect.html')
fs.mkdirSync('test-results', { recursive: true })
const html = read('dist/index.html')
const license = fs
  .readdirSync('dist/licenses')
  .map((file) => read(join('dist/licenses', file)))
  .join('\n\n')
const page = html
  .replace('./snow.svg', data('dist/snow.svg'))
  .replace(/<link rel="stylesheet"[^>]+href="(.+?)">/, (_, path) => {
    const css = read(join('dist', path)).replace(
      /url\(\.\/(.*?)\)/g,
      (_, name) => 'url(' + data('dist/assets/' + name) + ')',
    )
    return '<style>' + css + '</style>'
  })
  .replace(/<script type="module"[^>]+src="(.+?)"><\/script>/, (_, path) => {
    const js = read(join('dist', path)).replace(
      './snowlight.mp3',
      data('dist/snowlight.mp3'),
    )
    return (
      '<script type="module">' +
      js.replace(/<\/script/gi, '<\\/script') +
      '</script>'
    )
  })
  .replace(
    '</body>',
    () =>
      '<script type="text/plain" id="license-notices">' +
      license +
      '</script></body>',
  )
fs.writeFileSync(out, page)
console.log('Offline build written to', out)
