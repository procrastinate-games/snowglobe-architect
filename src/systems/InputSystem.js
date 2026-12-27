import { events } from '../core/Constants.js'
import { send } from '../core/EventBus.js'

export function bind(s, globe) {
  const act = (a) => send(events.input, a)
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button')
    if (button) act(button.dataset.action)
    else if (s.mode === 'play' && e.target.closest('#globe')) {
      const i = globe.pick(e)
      if (i !== undefined) act('spot' + i)
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
    let a
    if (e.code === 'Escape') a = s.mode === 'play' ? 'pause' : 'resume'
    else if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON')
      a = {
        menu: 'start',
        snow: 'next',
        play: 'snow',
        pause: 'resume',
        lost: 'start',
        won: 'start',
      }[s.mode]
    else if (s.mode === 'play') {
      if (/^Digit[1-5]$/.test(e.code))
        a = 'pick' + s.toys[Number(e.code[5]) - 1]
      if (/^Key[A-E]$/.test(e.code)) a = 'spot' + (e.code.charCodeAt(3) - 65)
      if (e.code === 'KeyZ') a = 'undo'
      if (e.code === 'KeyV') a = 'view'
      if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON')
        a = 'snow'
    }
    if (a) {
      e.preventDefault()
      act(a)
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && s.mode === 'play') act('pause')
  })
}
