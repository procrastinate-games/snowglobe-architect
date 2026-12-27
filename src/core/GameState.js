import { cards, duration } from './Constants.js'
import { matches } from '../gameplay/Projection.js'

export class Round {
  constructor() {
    this.reset()
    this.mode = 'menu'
  }
  reset() {
    this.index = 0
    this.left = duration
    this.score = 0
    this.startCard()
  }
  startCard() {
    this.mode = 'play'
    this.angle = 0
    this.selected = null
    this.board = this.goal.map(() => null)
    this.history = []
  }
  get goal() {
    return cards[this.index]
  }
  get ready() {
    return this.board.every((p) => p?.checked === 3)
  }
  get exact() {
    return this.goal.every(
      (p, i) => matches(p, this.board[i], 0) && matches(p, this.board[i], 1),
    )
  }
  get toys() {
    return this.goal.map((p) => p.id).sort((a, b) => a - b)
  }
  select(id) {
    if (this.mode === 'play' && this.toys.includes(id))
      this.selected = this.selected === id ? null : id
  }
  check() {
    this.board.forEach((p, i) => {
      if (matches(this.goal[i], p, this.angle)) p.checked |= 1 << this.angle
    })
  }
  tap(i) {
    if (this.mode !== 'play' || !this.goal[i]) return
    const old = this.board[i]
    if (!old && this.selected === null) return
    this.history.push(this.board.map((p) => p && { ...p }))
    if (old && (this.selected === null || this.selected === old.id)) {
      old.d = (old.d + 1) % 4
      old.checked = 0
    } else {
      const from = this.board.findIndex((p) => p?.id === this.selected)
      const { x, z } = this.goal[i]
      this.board[i] = {
        x,
        z,
        id: this.selected,
        d: this.board[from]?.d ?? 0,
        checked: 0,
      }
      if (from >= 0) this.board[from] = null
    }
    this.selected = null
    this.check()
  }
  undo() {
    if (this.mode === 'play' && this.history.length) {
      this.board = this.history.pop()
      this.selected = null
      this.check()
    }
  }
  view() {
    if (this.mode === 'play') {
      this.angle = 1 - this.angle
      this.check()
    }
  }
  pause() {
    if (this.mode === 'play') this.mode = 'pause'
    else if (this.mode === 'pause') this.mode = 'play'
  }
  tick(ms) {
    if (this.mode !== 'play') return
    this.left = Math.max(0, this.left - ms)
    if (!this.left) this.mode = 'lost'
  }
  snow() {
    if (!this.ready || this.mode !== 'play') return
    this.score += 100
    this.mode = 'snow'
    if (this.index === cards.length - 1) {
      this.score += Math.floor(this.left / 1000)
      this.mode = 'won'
    }
  }
  next() {
    if (this.mode === 'snow') {
      this.index++
      this.startCard()
    }
  }
}
export const gameState = new Round()
