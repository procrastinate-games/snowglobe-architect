import { gameState } from './GameState.js'
import { events, prefix } from './Constants.js'
import { bus, send } from './EventBus.js'
import { Sound } from '../systems/Audio.js'
import { bind } from '../systems/InputSystem.js'
import { Globe } from '../level/LevelBuilder.js'
import { draw, time } from '../ui/Screen.js'
import { locales } from '../ui/Locale.js'

function storage(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(prefix + key)
    localStorage.setItem(prefix + key, String(value))
  } catch {
    /* Play without persistence when browser storage is blocked. */
  }
}
export class Game {
  constructor() {
    this.s = gameState
    this.locale = storage('locale') === 'ru' ? 'ru' : 'en'
    this.open = false
    this.best = Math.max(0, Number(storage('best')) || 0)
    this.muted = storage('mute') === '1'
    this.audio = new Sound()
    try {
      this.globe = new Globe(document.querySelector('canvas'))
    } catch (e) {
      document.querySelector('#app').textContent = locales[this.locale].webgl
      console.error(e)
      return
    }
    bus.addEventListener(events.input, (e) => this.input(e.detail))
    bus.addEventListener(events.changed, () => draw(this))
    bind(this.s, this.globe)
    draw(this)
    this.last = performance.now()
    this.frame = (now) => {
      this.update(now)
      requestAnimationFrame(this.frame)
    }
    requestAnimationFrame(this.frame)
  }
  update(now) {
    const dt = Math.max(0, now - this.last)
    this.last = Math.max(this.last, now)
    const prev = this.s.mode,
      t = Math.ceil(this.s.left / 1000)
    this.s.tick(dt)
    if (prev !== this.s.mode) this.refresh()
    if (t !== Math.ceil(this.s.left / 1000)) time(this.s.left)
    this.globe.render(Math.min(0.06, dt / 1000))
  }
  input(action) {
    this.update(performance.now())
    const s = this.s
    if (action === 'language') {
      this.open = !this.open
    } else {
      this.open = false
      if (['en', 'ru'].includes(action)) {
        this.locale = action
        storage('locale', action)
      }
      if (action === 'mute') {
        this.muted = !this.muted
        storage('mute', +this.muted)
      }
      if (action === 'start') s.reset()
      if (action === 'menu') s.mode = 'menu'
      if (
        (action === 'pause' && s.mode === 'play') ||
        (action === 'resume' && s.mode === 'pause')
      )
        s.pause()
      if (action.startsWith('pick')) s.select(Number(action.slice(4)))
      if (action.startsWith('spot')) s.tap(Number(action.slice(4)))
      if (['undo', 'view', 'snow', 'next'].includes(action)) s[action]()
      if (s.score > this.best) {
        this.best = s.score
        storage('best', this.best)
      }
    }
    if (!this.muted) this.audio.click(action === 'snow' || s.ready)
    this.refresh()
  }
  refresh() {
    this.audio.sync(
      !this.muted && ['play', 'snow', 'won'].includes(this.s.mode),
    )
    send(events.changed)
  }
}
