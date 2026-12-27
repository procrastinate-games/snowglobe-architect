import { faces } from '../core/Constants.js'
import { locales } from './Locale.js'
import { version } from '../../package.json'

const originalTitle = document.title
const paths = {
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  undo: '<path d="M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-2"/>',
  view: '<path d="M7 6C-1 8 1 16 15 16h6l-4-4M21 16l-4 4M13 6c5 0 8 2 8 4"/>',
  play: '<path d="M6 4v16l13-8z" fill="currentColor"/>',
  snow: '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3"/>',
  on: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  off: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6M16 15l6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
}
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths[k] + '</svg>'
const btn = (action, body, cls = '', label = '', props = '') =>
  '<button data-action="' +
  action +
  '" class="' +
  cls +
  '" ' +
  (label ? 'aria-label="' + label + '" ' : '') +
  props +
  '>' +
  body +
  '</button>'
const $ = (q) => document.querySelector(q)
const num = (i) => String.fromCharCode(65 + i)
export function time(left) {
  const n = Math.ceil(left / 1000),
    clock = $('#time')
  if (clock) {
    clock.textContent =
      Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
    clock.classList.toggle('low', n <= 15)
  }
}
export function draw(game) {
  const { s, locale, best, muted, open, globe } = game
  const l = locales[locale],
    mode = s.mode
  const focus = document.activeElement?.dataset.action
  document.documentElement.lang = locale
  document.title = locale === 'en' ? originalTitle : l.title.join(' ')
  $('#app').className = mode
  const language = btn(
    'language',
    icon('globe') + locale.toUpperCase(),
    'chip',
    'Language / Язык',
    'aria-expanded="' + open + '"',
  )
  const settings =
    '<div class="settings">' +
    btn(
      'mute',
      icon(muted ? 'off' : 'on'),
      'chip',
      l.sound + ' · ' + (muted ? l.off : l.on),
    ) +
    language +
    (open
      ? '<div class="options">' +
        ['English', 'Русский']
          .map((name, i) =>
            btn(
              i ? 'ru' : 'en',
              name + ((i ? 'ru' : 'en') === locale ? icon('check') : ''),
            ),
          )
          .join('') +
        '</div>'
      : '') +
    '</div>'
  const play = mode === 'play'
  const bestLine = '<div class="best">' + l.best + ' · ' + best + '</div>'
  const title = (t) => '<h2>' + t + '</h2>'
  const panel = (t) => '<div class="panel">' + t + '</div>'
  const start = btn('start', icon('play') + l.start, 'main')
  const again = btn('start', l.again, 'main')
  const home = btn('menu', l.menu, 'plain')
  let html = ''
  if (mode === 'menu') {
    html =
      settings +
      '<div class="welcome"><div class="ornament">✦ ' +
      icon('snow') +
      ' ✦</div><h1>' +
      l.title.join('<br>') +
      '</h1><p class="intro">' +
      l.intro +
      '</p><p>' +
      l.how +
      '</p>' +
      start +
      bestLine +
      '</div><small class="version">v' +
      (import.meta.env.VITE_GAME_VERSION || version) +
      '</small>'
  } else if (mode === 'pause') {
    html =
      settings +
      panel(
        title(l.paused) +
          btn('resume', l.resume, 'main') +
          btn('start', l.restart) +
          home +
          '<p class="keys">' +
          l.help +
          '</p>',
      )
  } else if (play) {
    const allMatch = s.board.every((p) => p?.checked & (1 << s.angle))
    const hint = s.ready
      ? 4
      : allMatch
        ? 3
        : s.selected !== null
          ? 1
          : s.board.some((p) => !p)
            ? s.index >= 2
              ? 6
              : 0
            : s.board.some((p, i) => p.id !== s.goal[i].id)
              ? 5
              : 2
    const side = s.angle
    const tiles = s.goal
      .map(({ id, d }, i) => {
        const a = (d + side) % 4
        const clue = s.index >= 2 && a % 2 === 0 ? '↕' : faces[a]
        return (
          '<div class="stencil" aria-label="' +
          l.pieces[id] +
          '"><img alt="' +
          l.pieces[id] +
          '" src="' +
          globe.silhouettes[id][a] +
          '"><b>' +
          (i + 1) +
          ' ' +
          clue +
          '</b></div>'
        )
      })
      .join('')
    const tray = s.toys
      .map((id, i) =>
        btn(
          'pick' + id,
          '<img alt="" src="' +
            globe.icons[id][0] +
            '"><small>' +
            (i + 1) +
            '</small>' +
            (s.board.some((p) => p?.id === id) ? '<i>✓</i>' : ''),
          'toy ' + (s.selected === id ? 'active' : ''),
          l.pieces[id],
          'aria-pressed="' + (s.selected === id) + '"',
        ),
      )
      .join('')
    const checks = l.views
      .map(
        (v, i) =>
          '<span class="' +
          (side === i ? 'current' : '') +
          '">' +
          v +
          ' ' +
          s.board.filter((p) => p?.checked & (1 << i)).length +
          '/' +
          s.goal.length +
          '</span>',
      )
      .join('')
    html =
      '<header><b>' +
      l.card +
      ' ' +
      (s.index + 1) +
      '/6</b><strong id="time"></strong>' +
      btn('pause', icon('pause'), 'chip', l.pause) +
      '</header>' +
      '<aside><div class="card"><div class="caption">✦ &nbsp;' +
      l.names[s.index] +
      '&nbsp; ✦</div><div class="guide">' +
      tiles +
      '</div></div>' +
      '<div class="checks">' +
      checks +
      '</div><div class="hint" role="status">' +
      l.hints[hint] +
      '</div>' +
      '<div class="tray">' +
      tray +
      '</div><div class="actions">' +
      btn(
        'undo',
        icon('undo') + l.undo,
        '',
        '',
        s.history.length ? '' : 'disabled',
      ) +
      (s.ready
        ? btn('snow', icon('snow') + l.snow, 'main')
        : btn('view', icon('view') + l.view, allMatch ? 'main' : '')) +
      '</div></aside><div class="hotkeys">' +
      l.help +
      '</div>'
  } else if (mode === 'snow') {
    html =
      '<div class="celebrate">' +
      title(l.names[s.index]) +
      '<p>✦ +100 ✦</p></div><div class="continue">' +
      btn('next', l.next + ' →', 'main') +
      '</div>'
  } else {
    html = panel(
      title(mode === 'won' ? l.won : l.lost) +
        '<p>' +
        l.done +
        ' · ' +
        Math.min(6, s.index + (mode === 'won' ? 1 : 0)) +
        '/6</p><div class="points">' +
        l.score +
        ' · ' +
        s.score +
        '</div>' +
        bestLine +
        again +
        home,
    )
  }
  $('#ui').innerHTML = html
  time(s.left)
  $('#spots').innerHTML = play
    ? s.board
        .map((p, i) => {
          const checked = p?.checked === 3,
            ok = p?.checked & (1 << s.angle)
          return btn(
            'spot' + i,
            '<span>' +
              (i + 1) +
              (p ? ' ' + faces[(p.d + s.angle) % 4] : '') +
              '</span><small>' +
              num(i) +
              '</small>',
            'spot ' +
              (checked
                ? 'verified'
                : ok
                  ? 'correct'
                  : p
                    ? 'wrong'
                    : s.selected !== null
                      ? 'choose'
                      : 'empty'),
            l.spot +
              ' ' +
              (i + 1) +
              (p
                ? ' · ' + l.pieces[p.id] + ' ' + faces[(p.d + s.angle) % 4]
                : ''),
          )
        })
        .join('')
    : ''
  globe.targets = [...document.querySelectorAll('.spot')]
  globe.layout(s)
  globe.render(0)
  if (focus) $('[data-action="' + focus + '"]')?.focus({ preventScroll: true })
}
