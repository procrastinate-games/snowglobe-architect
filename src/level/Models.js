import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const white = 0xfffaf1,
  red = 0xd53940,
  dark = 0x422a40,
  gold = 0xffb641,
  light = 0xffed91,
  fir = 0x167665,
  blue = 0x204675
// Build individual painted pieces once. Bake local transforms and vertex colors
// together so every miniature costs a single draw in both cameras.
function sculpt(build) {
  const parts = []
  function add(geometry, c, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.deleteAttribute('uv')
    g.rotateX(rx)
    g.rotateY(ry)
    g.rotateZ(rz)
    g.translate(x, y, z)
    const color = new T.Color(c),
      rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(g)
  }
  const box = (c, x, y, z, w, h, d, r = 0, angle = 0) =>
    add(new RoundedBoxGeometry(w, h, d, 1, r || 0.016), c, x, y, z, 0, 0, angle)
  const ball = (c, x, y, z, w, h = w, d = w) =>
    add(new T.SphereGeometry(1, 16, 10).scale(w, h, d), c, x, y, z)
  const tub = (c, x, y, z, t, b, h, n = 32, rx = 0) =>
    add(new T.CylinderGeometry(t, b, h, n), c, x, y, z, rx)
  const ring = (c, x, y, z, r, w, rx = Math.PI / 2, rz = 0) =>
    add(new T.TorusGeometry(r, w, 8, 36), c, x, y, z, rx, 0, rz)
  const star = (x, y, z, s, c = gold) => {
    const shape = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? s * 0.48 : s
      shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
    }
    shape.closePath()
    add(
      new T.ExtrudeGeometry(shape, {
        depth: 0.045,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 1,
      }),
      c,
      x,
      y,
      z,
    )
  }
  build({ ball, box, tub, ring, star })
  const all = mergeGeometries(parts)
  for (const p of parts) p.dispose()
  return all
}
function cottage({ ball, box, tub, ring }) {
  box(red, 0, 0.49, 0, 1.22, 0.96, 1.1, 0.07)
  box(red, 0, 0.94, 0, 0.8, 0.8, 1.04, 0.02, Math.PI / 4)
  box(0xb4453d, 0.39, 1.4, -0.23, 0.26, 0.68, 0.26, 0.03)
  box(white, 0.39, 1.74, -0.23, 0.34, 0.13, 0.34, 0.05)
  for (const k of [-1, 1]) {
    box(dark, 0.36 * k, 1.2, 0, 1.06, 0.17, 1.45, 0.04, -k * 0.68)
    box(white, 0.39 * k, 1.29, 0, 1.1, 0.16, 1.49, 0.065, -k * 0.68)
    box(white, 0.39 * k, 0.64, 0.56, 0.295, 0.355, 0.06)
    box(light, 0.39 * k, 0.64, 0.6, 0.23, 0.28, 0.035)
    box(0xb45a31, 0.39 * k, 0.64, 0.62, 0.03, 0.29, 0.02)
    box(0xb45a31, 0.39 * k, 0.64, 0.62, 0.23, 0.03, 0.02)
    box(light, k * 0.612, 0.52, 0, 0.05, 0.38, 0.43)
    box(0x865240, k * 0.644, 0.52, 0, 0.04, 0.39, 0.04)
    box(0x865240, k * 0.644, 0.52, 0, 0.04, 0.04, 0.44)
    for (let i = 0; i < 5; i++)
      ball(white, k * 0.765, 0.94, -0.57 + 0.28 * i, 0.072, 0.1, 0.15)
  }
  box(0xffda8c, 0, 0.34, 0.56, 0.37, 0.7, 0.07, 0.045)
  box(fir, 0, 0.32, 0.61, 0.29, 0.63, 0.045, 0.04)
  ring(0x73bc57, 0, 0.52, 0.65, 0.085, 0.03, 0)
  ball(red, 0.04, 0.46, 0.675, 0.036)
  ball(gold, 0.088, 0.26, 0.65, 0.033)
  tub(light, 0, 1.11, 0.54, 0.117, 0.117, 0.05, 20, Math.PI / 2)
  ring(white, 0, 1.11, 0.574, 0.12, 0.028, 0)
  box(white, 0, 0.06, 0.65, 0.58, 0.12, 0.28, 0.04)
}
function tree({ tub, ball, star }) {
  tub(dark, 0, 0.23, 0, 0.12, 0.18, 0.45)
  for (let i = 0; i < 3; i++) {
    const y = 0.62 + i * 0.4,
      r = 0.73 - i * 0.13
    tub([0x146055, 0x13806a, 0x25a87e][i], 0, y, 0, 0.045, r, 0.84, 12)
    tub(white, 0, y + 0.18, 0, 0.03, r * 0.69, 0.6, 12)
    for (let j = 0; j < 9; j++) {
      const a = (j * 2 * Math.PI) / 9 + i
      ball(
        white,
        Math.sin(a) * r * 0.57,
        y - 0.115,
        Math.cos(a) * r * 0.57,
        0.114,
        0.08,
        0.113,
      )
      if (j % 2 === 0)
        ball(
          j % 4 === 0 ? red : gold,
          Math.sin(a) * r * 0.9,
          y - 0.3,
          Math.cos(a) * r * 0.9,
          0.078,
        )
    }
  }
  star(0, 1.94, 0, 0.219)
  ball(red, 0, 0.69, 0.525, 0.125)
}
function snowman({ ball, tub, box, ring }) {
  ball(white, 0, 0.47, 0, 0.55, 0.53, 0.55)
  ball(white, 0, 1.13, 0, 0.414)
  for (const k of [-1, 1]) {
    ball(dark, k * 0.132, 1.17, 0.386, 0.044)
    ball(0xff9473, k * 0.235, 1.07, 0.343, 0.066, 0.044, 0.03)
    box(0x885230, k * 0.56, 0.75, 0, 0.067, 0.56, 0.07, 0.03, -k * 0.99)
    ball(red, k * 0.79, 0.914, 0, 0.105, 0.139, 0.11)
  }
  for (let i = 0; i < 3; i++) ball(blue, 0, 0.28 + 0.165 * i, 0.535, 0.049)
  tub(0xf47119, 0, 1.088, 0.54, 0.014, 0.1, 0.325, 14, Math.PI / 2)
  ring(red, 0, 0.854, 0, 0.361, 0.115)
  box(red, 0.23, 0.694, 0.425, 0.17, 0.456, 0.113, 0.048, 0.224)
  box(white, 0.254, 0.555, 0.437, 0.178, 0.073, 0.12, 0.025, 0.224)
  tub(blue, 0, 1.465, 0, 0.477, 0.477, 0.09)
  tub(blue, 0, 1.668, 0, 0.337, 0.289, 0.381)
  tub(red, 0, 1.573, 0, 0.324, 0.308, 0.112)
  ball(white, 0, 1.864, 0, 0.33, 0.06, 0.33)
}
function clock({ box, tub, ring, star }) {
  box(0x377e96, 0, 0.806, 0, 0.93, 1.56, 0.923, 0.06)
  for (const y of [0.14, 0.81, 1.5])
    box(gold, 0, y, 0, 1.019, 0.096, 1.02, 0.04)
  for (const k of [-1, 1]) {
    box(light, k * 0.468, 1.14, 0, 0.04, 0.33, 0.23)
    box(light, k * 0.204, 0.47, 0.47, 0.14, 0.369, 0.05)
  }
  tub(white, 0, 1.149, 0.49, 0.285, 0.285, 0.08, 32, Math.PI / 2)
  ring(0x935135, 0, 1.149, 0.536, 0.269, 0.032, 0)
  box(dark, 0, 1.233, 0.562, 0.037, 0.196, 0.035)
  box(dark, 0.07, 1.105, 0.562, 0.04, 0.18, 0.039, 0.015, 1.04)
  tub(blue, 0, 1.884, 0, 0.05, 0.875, 0.701, 4)
  tub(white, 0, 1.98, 0, 0.015, 0.714, 0.593, 4)
  star(0, 2.31, 0, 0.163)
}
function gift({ box, ring, ball, star }) {
  box(0xff993a, 0, 0.48, 0, 1.108, 0.96, 1.108, 0.096)
  box(0xffcc66, 0, 0.94, 0, 1.221, 0.253, 1.221, 0.075)
  box(red, 0, 0.546, 0, 0.201, 1.086, 1.236, 0.042)
  box(red, 0, 0.546, 0, 1.236, 1.086, 0.201, 0.042)
  for (const k of [-1, 1])
    ring(red, k * 0.196, 1.237, 0, 0.172, 0.07, 0, k * 0.46)
  ball(0xbf1936, 0, 1.17, 0, 0.126)
  star(0.18, 0.67, 0.595, 0.151, white)
}
function base({ ball, tub, ring, box }) {
  tub(0x5f2331, 0, -0.58, 0, 2.96, 2.87, 0.59, 96)
  tub(0xb54237, 0, -0.55, 0, 2.97, 2.97, 0.329, 96)
  for (const [y, r, w, c] of [
    [-0.925, 2.96, 0.069, 0x762636],
    [-0.81, 2.98, 0.067, gold],
    [-0.7, 2.974, 0.025, light],
    [-0.39, 2.982, 0.036, gold],
    [-0.324, 2.981, 0.083, 0x842f2b],
    [-0.218, 3.012, 0.077, gold],
  ])
    ring(c, 0, y, 0, r, w)
  for (let i = 0; i < 56; i++) {
    const a = (i * Math.PI) / 28
    ball(
      gold,
      2.963 * Math.sin(a),
      -0.544,
      2.963 * Math.cos(a),
      0.046,
      i % 2 === 0 ? 0.112 : 0.042,
      0.046,
    )
  }
  tub(0xd0eaff, 0, -0.125, 0, 3.033, 3.018, 0.183, 96)
  tub(white, 0, -0.034, 0, 2.972, 3.033, 0.132, 96)
  for (let i = 0; i < 52; i++) {
    const a = (i * Math.PI) / 26,
      r = 2.835
    ball(
      white,
      r * Math.sin(a),
      -0.035,
      r * Math.cos(a),
      0.205,
      0.141 + 0.054 * Math.sin(i * 3),
      0.207,
    )
    if (i % 4 === 0)
      ball(
        white,
        (r - 0.2) * Math.sin(a),
        0.055,
        (r - 0.2) * Math.cos(a),
        0.094,
      )
  }
}
export function geometrySet() {
  return {
    toys: [cottage, tree, snowman, clock, gift].map(sculpt),
    base: sculpt(base),
    pad: sculpt(({ tub, ring }) => {
      tub(0xaccfe8, 0, 0.04, 0, 0.748, 0.78, 0.104, 40)
      tub(0xe5f9ff, 0, 0.106, 0, 0.722, 0.747, 0.05, 40)
      ring(0x82b9d1, 0, 0.129, 0, 0.696, 0.027)
    }),
  }
}
