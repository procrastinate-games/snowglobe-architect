import test from 'node:test'
import assert from 'node:assert/strict'
import { Round } from '../src/core/GameState.js'
import { cards } from '../src/core/Constants.js'
import { matches } from '../src/gameplay/Projection.js'
import { locales } from '../src/ui/Locale.js'

test('two projections uniquely determine every site, piece and quarter turn', () => {
  assert.equal(cards.length, 6)
  for (const card of cards) {
    assert.ok(card.length >= 3 && card.length <= 5)
    assert.equal(new Set(card.map((p) => p.id)).size, card.length)
    for (const p of card) {
      assert.ok(card.some((q) => q.x === -p.x && q.z === p.z))
      for (const q of card)
        for (const { id } of card)
          for (let d = 0; d < 4; d++) {
            const pose = { ...q, id, d }
            assert.equal(
              matches(p, pose, 0) && matches(p, pose, 1),
              p === q && id === p.id && d === p.d,
            )
          }
    }
  }
})
function solve(s) {
  for (let i = 0; i < s.goal.length; i++) {
    const p = s.goal[i]
    s.select(p.id)
    s.tap(i)
    for (let n = 0; n < p.d; n++) s.tap(i)
  }
}
test('all six snowfalls require both views, edits invalidate prior checks', () => {
  const s = new Round()
  s.reset()
  for (let n = 0; n < 6; n++) {
    solve(s)
    s.snow()
    assert.equal(s.mode, 'play')
    s.view()
    assert.equal(s.ready, true)
    s.tap(0)
    assert.equal(s.ready, false)
    s.undo()
    assert.equal(s.ready, true)
    s.snow()
    assert.equal(s.score, (n + 1) * 100 + (n === 5 ? 150 : 0))
    s.tick(5000)
    assert.equal(s.left, 150000)
    if (n < 5) s.next()
  }
  assert.equal(s.mode, 'won')
  s.reset()
  assert.equal(s.score, 0)
})
test('swap, move, multi-undo, pause and timeout', () => {
  const s = new Round()
  s.reset()
  const [a, b] = s.goal
  s.select(a.id)
  s.tap(1)
  s.select(b.id)
  s.tap(1)
  assert.equal(s.board[1].id, b.id)
  s.undo()
  assert.equal(s.board[1].id, a.id)
  s.select(a.id)
  s.tap(0)
  assert.ok(!s.board[1])
  s.undo()
  s.undo()
  assert.ok(s.board.every((x) => !x))
  s.tick(140000)
  s.pause()
  s.tick(20000)
  assert.equal(s.left, 10000)
  s.pause()
  s.tick(10000)
  assert.equal(s.mode, 'lost')
  assert.equal(s.score, 0)
})
test('English and Russian have the same complete entries', () => {
  assert.deepEqual(
    Object.keys(locales.en).sort(),
    Object.keys(locales.ru).sort(),
  )
  for (const key in locales.en)
    for (const lang of Object.values(locales)) {
      assert.ok(lang[key].length)
      if (Array.isArray(lang[key]))
        assert.equal(lang[key].length, locales.en[key].length)
    }
})
