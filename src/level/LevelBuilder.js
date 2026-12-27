import * as T from 'three'
import { geometrySet } from './Models.js'
import { sites } from '../core/Constants.js'

function light(scene) {
  scene.add(new T.HemisphereLight(0xfffaff, 0xd7bde8, 1.62))
  for (const [color, x, y, z, p] of [
    [0xffeed1, -4, 7, 5, 2.24],
    [0x9feaff, 5, 3, -4, 2.47],
  ]) {
    const sun = new T.DirectionalLight(color, p)
    sun.position.set(x, y, z)
    scene.add(sun)
  }
}
function sprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32)
  for (const [p, a] of [
    [0, 1],
    [0.55, 0.72],
    [1, 0],
  ])
    g.addColorStop(p, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
const span = 7.6
export class Globe {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    this.r.setClearColor(0, 0)
    this.scene = new T.Scene()
    light(this.scene)
    this.cam = new T.OrthographicCamera(
      -span / 2,
      span / 2,
      span / 2,
      -span / 2,
      0.1,
      65,
    )
    const { toys, base, pad } = geometrySet()
    const paint = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
    })
    this.scene.add(new T.Mesh(base, paint))
    this.pieces = toys.map((g) => new T.Mesh(g, paint))
    this.icons = this.photos()
    this.silhouettes = this.photos(true)
    this.scene.add(...this.pieces)
    const blur = sprite()
    const shadowMat = new T.MeshBasicMaterial({
      transparent: true,
      map: blur,
      color: 0x355572,
      opacity: 0.38,
      depthWrite: false,
    })
    this.pads = sites.map(() => {
      const group = new T.Group()
      const shadow = new T.Mesh(new T.PlaneGeometry(1.81, 1.81), shadowMat)
      shadow.rotation.x = -Math.PI / 2
      shadow.position.set(0.03, 0.166, 0.031)
      group.add(new T.Mesh(pad, paint), shadow)
      this.scene.add(group)
      return group
    })
    const pos = []
    for (let i = 0; i < 380; i++) {
      let x, z
      do {
        x = Math.random() * 6.4 - 3.2
        z = Math.random() * 6.4 - 3.2
      } while (x * x + z * z > 9.6)
      pos.push(x, Math.random() * 4, z)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    this.flakes = new T.Points(
      geo,
      new T.PointsMaterial({
        map: blur,
        color: 0xffffff,
        size: 0.078,
        transparent: true,
        opacity: 0.97,
        depthWrite: false,
      }),
    )
    this.flakes.frustumCulled = false
    this.scene.add(this.flakes)
    this.angle = 0
    this.targets = []
  }
  photos(shadow = false) {
    const scene = new T.Scene()
    light(scene)
    const cam = new T.OrthographicCamera(-1.22, 1.22, 1.22, -1.22, 0.1, 22)
    this.r.setSize(180, 180, false)
    if (shadow)
      scene.overrideMaterial = new T.MeshBasicMaterial({ color: 0x2a4663 })
    const out = this.pieces.map((model, id) => {
      const y = [0.84, 1, 0.95, 1.17, 0.73][id]
      const scale = id === 3 ? 0.91 : 1
      const clone = model.clone()
      clone.position.y = -y * scale
      clone.scale.setScalar(scale)
      scene.add(clone)
      const imgs = (shadow ? [0, 1, 2, 3] : [0]).map((d) => {
        const a = shadow ? (d * Math.PI) / 2 : 0.38
        cam.position.set(Math.sin(a) * 8, shadow ? 1.65 : 2.55, Math.cos(a) * 8)
        cam.lookAt(0, 0, 0)
        this.r.render(scene, cam)
        return this.r.domElement.toDataURL()
      })
      scene.remove(clone)
      return imgs
    })
    scene.overrideMaterial?.dispose()
    return out
  }
  layout(state) {
    const hero = state.mode === 'menu',
      festive = hero || state.mode === 'won' || state.mode === 'snow'
    this.target = festive ? 0.32 : (state.angle * Math.PI) / 2
    this.pitch = festive ? 0.34 : 0.553
    this.height = festive ? 0.97 : 0.74
    if (hero || this.hero !== hero) this.angle = this.target
    this.hero = hero
    this.clickable = []
    this.flakes.visible = festive
    this.flakes.geometry.setDrawRange(0, hero ? 125 : 380)
    this.pieces.forEach((p) => (p.visible = false))
    this.pads.forEach((p) => (p.visible = false))
    const arrangement = hero
      ? [
          [3, -0.24, -1.32, 0.16, 1.26],
          [1, -1.7, -0.36, 0.15, 1.39],
          [4, 1.63, -0.31, -0.23, 1.06],
          [0, -0.62, 1, 0.1, 1.24],
          [2, 1.27, 1.17, 0.04, 1.06],
        ]
      : state.goal.map(({ x, z }, i) => [
          state.board[i]?.id,
          x,
          z,
          (-(state.board[i]?.d || 0) * Math.PI) / 2,
          1,
        ])
    arrangement.forEach(([id, x, z, rotation, scale], i) => {
      const pad = this.pads[i]
      pad.visible = true
      pad.position.set(x, 0, z)
      pad.children[0].visible = !festive
      pad.children[1].visible = id !== undefined
      pad.children[1].position.y = festive ? 0.048 : 0.164
      if (id === undefined) return
      const model = this.pieces[id]
      model.userData.spot = i
      this.clickable.push(model)
      model.visible = true
      model.position.set(x, festive ? 0.045 : 0.15, z)
      model.rotation.y = rotation
      model.scale.setScalar(scale)
    })
    this.dirty = true
  }
  pick(event) {
    const bounds = this.r.domElement.getBoundingClientRect()
    const ray = new T.Raycaster()
    ray.setFromCamera(
      {
        x: (2 * (event.clientX - bounds.left)) / bounds.width - 1,
        y: 1 - (2 * (event.clientY - bounds.top)) / bounds.height,
      },
      this.cam,
    )
    return ray.intersectObjects(this.clickable, false)[0]?.object.userData.spot
  }
  render(dt) {
    const r = this.r,
      canvas = r.domElement
    const size = Math.round(
      Math.min(1550, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    )
    if (!size) return
    if (canvas.width !== size) {
      r.setSize(size, size, false)
      this.dirty = true
    }
    this.flakes.material.size = size * (this.hero ? 0.008 : 0.012)
    if (Math.abs(this.target - this.angle) > 0.0001) {
      this.angle = T.MathUtils.damp(this.angle, this.target, 15, dt)
      if (Math.abs(this.target - this.angle) < 0.002) this.angle = this.target
      this.dirty = true
    }
    if (!this.dirty && !this.flakes.visible) return
    if (this.flakes.visible) {
      const a = this.flakes.geometry.attributes.position
      for (let i = 0; i < a.count; i++) {
        const h = 1.89 + Math.sqrt(9.6 - a.getX(i) ** 2 - a.getZ(i) ** 2) * 0.74
        a.setY(i, (a.getY(i) + h - (0.42 + (i % 11) * 0.082) * dt) % h)
      }
      a.needsUpdate = true
    }
    const cam = this.cam,
      y = this.height
    cam.position.set(
      13 * Math.sin(this.angle),
      y + 13 * Math.tan(this.pitch),
      13 * Math.cos(this.angle),
    )
    cam.lookAt(0, y, 0)
    r.render(this.scene, cam)
    this.targets.forEach((b, i) => {
      const v = this.pads[i].position.clone()
      v.y = 0.16
      v.project(cam)
      b.style.left = 50 + 50 * v.x + '%'
      const extra =
        this.angle === 0 && this.pads[i].position.z > 1
          ? Math.max(0, 47 - 0.118 * canvas.clientWidth)
          : 0
      b.style.top = 'calc(' + (50 - 50 * v.y) + '% + ' + extra + 'px)'
    })
    this.dirty = false
  }
}
