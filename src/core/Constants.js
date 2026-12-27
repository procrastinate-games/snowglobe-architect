export const duration = 150000
export const prefix = 'pg:snowglobe-architect:'
export const events = { input: 'ui:input', changed: 'game:changed' }
export const sites = [
  [0, -1.62],
  [-1.88, -0.23],
  [1.88, -0.23],
  [-1.06, 1.51],
  [1.06, 1.51],
]
const layouts = [
  [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  [
    [2, 0],
    [0, 1],
    [1, 3],
  ],
  [
    [1, 1],
    [3, 3],
    [2, 0],
    [0, 0],
  ],
  [
    [3, 2],
    [0, 0],
    [1, 1],
    [4, 2],
  ],
  [
    [3, 0],
    [1, 3],
    [0, 1],
    [4, 0],
    [2, 2],
  ],
  [
    [1, 2],
    [2, 3],
    [3, 1],
    [0, 3],
    [4, 1],
  ],
]
export const cards = layouts.map((row) =>
  row.map(([id, d], i) => {
    const [x, z] = sites[i + (row.length === 4 ? 1 : 0)]
    return { x, z, id, d }
  }),
)
export const faces = ['↓', '←', '↑', '→']
