// Small building kit for the toy world: palette, cached materials, primitives, canvas labels, springs.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const P = {
  ink: 0x17141a,
  paper: 0xfff4dc,
  tomato: 0xff5436,
  sun: 0xffc531,
  azure: 0x2e8bff,
  mint: 0x19c9a3,
  white: 0xffffff,
  grey: 0xb9b2a6,
}
export const css = (c: number) => '#' + c.toString(16).padStart(6, '0')

const cache = new Map<string, THREE.MeshStandardMaterial>()
/** Shared clay material. Pass own=true when the colour will be animated. */
export function M(color: number, rough = 0.62, metal = 0, own = false) {
  const key = `${color}|${rough}|${metal}`
  if (!own && cache.has(key)) return cache.get(key)!
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })
  if (!own) cache.set(key, m)
  return m
}
export const gold = () => M(0xffb81f, 0.28, 0.75)

type Mat = number | THREE.Material | THREE.Material[]
export function mesh(geo: THREE.BufferGeometry, mat: Mat) {
  const m = new THREE.Mesh(geo, typeof mat === 'number' ? M(mat) : mat)
  m.castShadow = m.receiveShadow = true
  return m
}
export const box = (w: number, h: number, d: number, c: Mat, r = 0.1) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) / 2 - 0.001)), c)
export const cyl = (r: number, h: number, c: Mat, rTop = r, seg = 36) => mesh(new THREE.CylinderGeometry(rTop, r, h, seg), c)
export const sph = (r: number, c: Mat, seg = 32) => mesh(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.6)), c)
export const tor = (R: number, r: number, c: Mat, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, 16, 48, arc), c)
export const cone = (r: number, h: number, c: Mat, seg = 28) => mesh(new THREE.ConeGeometry(r, h, seg), c)
export const cap = (r: number, len: number, c: Mat) => mesh(new THREE.CapsuleGeometry(r, len, 8, 20), c)

export function put<T extends THREE.Object3D>(parent: THREE.Object3D, o: T, x = 0, y = 0, z = 0) {
  o.position.set(x, y, z)
  parent.add(o)
  return o
}

/** Floating pebble-shaped island; its top surface sits at y = 0. */
export function island(parent: THREE.Object3D, r: number, color: number) {
  const pts = [
    [0, 0],
    [r - 0.35, 0],
    [r - 0.1, -0.1],
    [r, -0.35],
    [r - 0.15, -0.75],
    [r * 0.62, -1.25],
    [0, -1.5],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const m = mesh(new THREE.LatheGeometry(pts, 64), M(color, 0.8))
  m.castShadow = false
  parent.add(m)
  return m
}

export function tex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!, w, h)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
/** Centred text label, auto-shrunk to fit. */
export function textTex(text: string, o: { w?: number; h?: number; bg?: string; fg?: string; size?: number; mono?: boolean } = {}) {
  const { w = 512, h = 256, bg = css(P.paper), fg = css(P.ink), mono = false } = o
  return tex(w, h, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let size = o.size ?? h * 0.6
    const font = () => (c.font = mono ? `500 ${size}px "DM Mono", monospace` : `800 ${size}px Bricolage, sans-serif`)
    font()
    while (c.measureText(text).width > w * 0.86 && size > 10) {
      size *= 0.94
      font()
    }
    c.fillText(text, w / 2, h / 2 + size * 0.04)
  })
}
export const texMat = (map: THREE.Texture, rough = 0.7) => new THREE.MeshStandardMaterial({ map, roughness: rough })

/** Damped spring that chases a target; bouncy by default. */
export class Spring {
  x = 0
  v = 0
  constructor(
    public k = 130,
    public d = 12,
  ) {}
  step(target: number, dt: number) {
    this.v += (this.k * (target - this.x) - this.d * this.v) * dt
    this.x += this.v * dt
    return this.x
  }
}
export const springs = (n: number, k?: number, d?: number) => Array.from({ length: n }, () => new Spring(k, d))

const UP = new THREE.Vector3(0, 1, 0)
const _d = new THREE.Vector3()
/** Stretch a unit-height cylinder between two points. */
export function link(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  _d.subVectors(b, a)
  const len = _d.length()
  m.position.copy(a).addScaledVector(_d, 0.5)
  m.scale.set(1, Math.max(len, 1e-4), 1)
  m.quaternion.setFromUnitVectors(UP, _d.divideScalar(len || 1))
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
