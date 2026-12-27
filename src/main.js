import '@fontsource/lora/latin-700.css'
import '@fontsource/lora/cyrillic-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/cyrillic-800.css'
import './style.css'
import { Game } from './core/Game.js'
import { bus } from './core/EventBus.js'
import { events } from './core/Constants.js'

const game = new Game(),
  s = game.s
window.render_game_to_text = () =>
  JSON.stringify({
    mode: s.mode,
    score: s.score,
    left: s.left,
    card: s.index + 1,
    angle: s.angle,
    board: s.board,
    selected: s.selected,
    ready: s.ready,
    coordinates:
      'x right, z towards front, d clockwise quarter turns from front',
  })
if (import.meta.env.DEV) {
  Object.assign(window, {
    __GAME__: game,
    __GAME_STATE__: s,
    __EVENT_BUS__: bus,
    __EVENTS__: events,
    advanceTime: (ms) => {
      game.last -= ms
      game.update(performance.now())
    },
  })
}
