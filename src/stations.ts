// The ten toy contraptions the bead passes through, one per chapter (same order as chapters.ts).
// Each returns its group, camera framing, the wire's waypoints (local coords) and an update(k):
// k runs 0 → 1 while the chapter is pinned, so every contraption scrubs forwards and backwards.
import * as THREE from 'three'
import { experience, hackathons, skills } from './data'
import { P, M, css, gold, mesh, box, cyl, sph, tor, cone, cap, put, island, tex, textTex, texMat, Spring, springs, link, clamp, smooth, lerp } from './kit'

const V = THREE.Vector3
const BALL_R = 0.42
type Way = [number, number, number, boolean?] // x, y, z, true = no wire on the stretch leading here

export interface Ctx {
  cam: THREE.Vector3 // camera, world space
  ball: THREE.Vector3 // bead, world space
  ptr: THREE.Vector3 // pointer, world space
  ptrOn: boolean
  time: number
  dt: number
  squash: number
  sync(kind: string, n: number): void
}
export interface Station {
  g: THREE.Group
  R: number // radius the camera should frame
  fit?: number
  az: number
  pol: number // degrees from straight up
  fy: number // focus height
  drift?: number // camera swings this many radians across the chapter
  way: Way[]
  frac: number[] // filled by the world: where each waypoint falls in 0..1 along this station
  pace?: (k: number) => number
  ballAt?: (k: number, out: THREE.Vector3) => boolean
  transit?: 'loop' | 'helix'
  pokes?: THREE.Object3D[]
  hits?: { o: THREE.Object3D; href: string; r: number }[] // clickable: o's screen position, within r (share of the screen's short side)
  update(k: number, f: number, c: Ctx): void
}

const _l = new V()
const local = (c: Ctx, g: THREE.Object3D) => _l.copy(c.ball).sub(g.position)
const pop = (o: THREE.Object3D, s: number) => o.scale.setScalar(Math.max(0.0001, s))
const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => put(parent, new THREE.Group(), x, y, z)

// ───────────────────────── 0 · start: lettered blocks, the bead waits on top ─────────────────────────
function hero(): Station {
  const g = new THREE.Group()
  island(g, 4.3, P.paper)
  const block = (ch: string, col: number, size: number) =>
    box(
      size,
      size,
      size,
      texMat(
        tex(256, 256, (c) => {
          c.fillStyle = css(col)
          c.fillRect(0, 0, 256, 256)
          c.strokeStyle = 'rgba(255,244,220,.85)'
          c.lineWidth = 9
          c.beginPath()
          c.roundRect(30, 30, 196, 196, 30)
          c.stroke()
          c.fillStyle = css(P.paper)
          c.font = '800 150px Bricolage, sans-serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.fillText(ch, 128, 136)
        }),
        0.5,
      ),
      size * 0.1,
    )
  const n = put(g, block('N', P.tomato, 2.4), -0.1, 1.2, 0)
  n.rotation.y = 0.32
  const r = put(g, block('R', P.azure, 2), 0.12, 3.4, 0.05)
  r.rotation.y = -0.24
  put(g, cyl(0.66, 0.26, P.sun), 0.12, 4.53, 0.05)
  put(g, tor(0.6, 0.09, P.ink), 0.12, 4.66, 0.05).rotation.x = Math.PI / 2

  // loose toys drifting around the tower; they shy away from the cursor
  const defs: [THREE.Mesh, number, number, number][] = [
    [tor(0.55, 0.22, P.mint), -3.4, 4.6, 0.6],
    [cone(0.5, 1, P.tomato), 3.3, 5.4, -1.2],
    [sph(0.5, P.azure), -2.6, 2.2, 2.4],
    [box(0.8, 0.8, 0.8, P.ink, 0.14), 2.9, 1.5, 2.2],
    [cap(0.3, 0.7, P.paper), -3.6, 6.6, -1.6],
    [tor(0.42, 0.16, P.tomato), 2.2, 6.9, 0.8],
    [cyl(0.42, 0.42, P.mint), 4.3, 3.4, -0.4],
    [sph(0.32, P.ink), -1.8, 6.2, 1.6],
    [box(0.6, 0.6, 0.6, P.azure, 0.1), -4.4, 3.2, -0.8],
    [cone(0.36, 0.7, P.ink), 0.6, 7.4, -1.4],
    [sph(0.26, P.tomato), 3.9, 7.2, 1.2],
    [cap(0.2, 0.5, P.azure), -0.9, 8, 0.6],
  ]
  const toys = defs.map(([m, x, y, z], i) => {
    put(g, m, x, y, z)
    m.rotation.set(i, i * 2.1, i * 0.7)
    return { m, home: new V(x, y, z), v: new V(), spin: 0.25 + (i % 4) * 0.12 }
  })
  const d = new V()
  return {
    g,
    R: 5.2,
    az: 0.52,
    pol: 70,
    fy: 3.5,
    frac: [],
    way: [
      [0.12, 5.02, 0.05],
      [1.5, 5.1, 0.7],
      [3.1, 4.0, 1.5],
      [4.6, 2.6, 2.0],
      [6.0, 1.9, 2.2],
    ],
    pace: (k) => clamp((k - 0.3) / 0.7) ** 2,
    transit: 'loop',
    update(_k, _f, c) {
      for (const [i, t] of toys.entries()) {
        d.copy(t.home)
        d.y += Math.sin(c.time * 0.8 + i * 1.7) * 0.28
        t.v.addScaledVector(d.sub(t.m.position), 7 * c.dt)
        if (c.ptrOn) {
          d.copy(t.m.position).add(g.position).sub(c.ptr)
          const dist = d.length()
          if (dist < 2.6) t.v.addScaledVector(d.normalize(), (2.6 - dist) * 42 * c.dt)
        }
        t.v.multiplyScalar(Math.exp(-2.6 * c.dt))
        t.m.position.addScaledVector(t.v, c.dt)
        t.m.rotation.x += c.dt * t.spin * (1 + t.v.length())
        t.m.rotation.y += c.dt * t.spin * 0.7
      }
    },
  }
}

// ───────────────────────── 1 · who: books, a cap, and a flag per organisation ─────────────────────────
function about(): Station {
  const g = new THREE.Group()
  island(g, 5, P.paper)
  // study corner
  const books = group(g, -3.1, 0, -1.6)
  ;[P.tomato, P.azure, P.sun].forEach((col, i) => {
    const b = put(books, box(1.9 - i * 0.15, 0.36, 1.35, col, 0.06), 0, 0.18 + i * 0.36, 0)
    b.rotation.y = (i - 1) * 0.22
    put(b, box(1.7 - i * 0.15, 0.24, 1.37, P.paper, 0.02), 0.12, 0, 0)
  })
  const hat = group(g, -3.1, 1.08, -1.6)
  put(hat, cyl(0.5, 0.34, P.ink), 0, 0.17, 0)
  const board = put(hat, box(1.5, 0.1, 1.5, P.ink, 0.03), 0, 0.4, 0)
  board.rotation.y = 0.6
  put(hat, sph(0.09, P.sun), 0, 0.5, 0)
  put(hat, cyl(0.03, 0.6, P.sun), 0.62, 0.18, 0.3)
  // scoreboard: the one number worth a billboard
  put(g, cyl(0.07, 2.6, P.ink), -0.9, 1.3, -3.1)
  put(g, cyl(0.07, 2.6, P.ink), 0.9, 1.3, -3.1)
  put(g, box(3, 1.5, 0.2, texMat(textTex('9.39', { w: 512, h: 256, bg: css(P.ink), fg: css(P.sun), size: 210 })), 0.06), 0, 2.9, -3.1)
  // flags
  const cols = [P.tomato, P.azure, P.mint, P.sun, P.tomato]
  const xs = experience.map((_, i) => -1.7 + i * 1.3)
  const flags = experience.map((e, i) => {
    const pole = group(g, xs[i], 0, -0.9 - (i % 2) * 0.5)
    put(pole, cyl(0.06, 2.4 + (i % 2) * 0.5, P.ink), 0, 1.2 + (i % 2) * 0.25, 0)
    put(pole, sph(0.12, P.ink), 0, 2.45 + (i % 2) * 0.5, 0)
    const flag = group(pole, 0, 2.0 + (i % 2) * 0.5, 0)
    const fg = cols[i] === P.sun ? css(P.ink) : css(P.paper)
    const cloth = box(1.25, 0.62, 0.05, texMat(textTex(e.org.replace(/\s*\(.*\)/, ''), { w: 384, h: 192, bg: css(cols[i]), fg, size: 92 })), 0.02)
    put(flag, cloth, 0.68, 0, 0)
    return flag
  })
  const sp = springs(flags.length)
  const hatSp = new Spring(90, 7)
  const way: Way[] = [
    [-5.6, 1.5, 1.2],
    [-3.6, 0.75, 0.9],
    ...xs.map((x, i): Way => [x, 0.62, 0.5 + (i % 2 ? 0.45 : -0.1)]),
    [5.2, 0.7, 0.2],
  ]
  const st: Station = {
    g,
    R: 5.3,
    az: -0.3,
    pol: 62,
    fy: 1.5,
    frac: [],
    way,
    pokes: [hat, books],
    update(k, _f, c) {
      let lit = 0
      flags.forEach((fl, i) => {
        const on = k >= st.frac[2 + i] - 0.01 && k > 0
        if (on) lit++
        const s = sp[i].step(on ? 1 : 0, c.dt)
        fl.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1)
        fl.rotation.y = Math.sin(c.time * 2.2 + i) * 0.16 * s - (1 - s) * 1.5
      })
      hat.rotation.y = hatSp.step(k > st.frac[1] ? 1 : 0, c.dt) * Math.PI * 2
      c.sync('org', lit)
    },
  }
  return st
}

// ───────────────────────── 2 · eight wins: a spiral of trophies around a golden 8 ─────────────────────────
function wins(): Station {
  const g = new THREE.Group()
  island(g, 5.2, P.paper)
  const list = hackathons.list
  const TH0 = -1.1
  const STEP = 0.62
  const land = list.map((_, j) => {
    const a = TH0 + j * STEP
    return new V(Math.cos(a) * 3, 5.3 - j * 0.6, Math.sin(a) * 3)
  })
  const eight = group(g, 0, 0, 0)
  put(eight, cyl(1.1, 0.5, P.ink), 0, 0.25, 0)
  put(eight, tor(1.0, 0.4, gold()), 0, 1.9, 0)
  put(eight, tor(0.82, 0.36, gold()), 0, 3.72, 0)

  const cupGeo = new THREE.LatheGeometry(
    [
      [0.05, 0],
      [0.17, 0.03],
      [0.29, 0.2],
      [0.35, 0.44],
      [0.37, 0.6],
      [0.33, 0.6],
      [0.3, 0.44],
      [0.02, 0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    28,
  )
  const bronze = M(0xe0803a, 0.3, 0.7)
  const trophies = list.map((h, j) => {
    const a = TH0 + j * STEP
    const arm = group(g, 0, land[j].y, 0)
    arm.rotation.y = -a
    put(arm, box(2.5, 0.2, 1.1, P.ink, 0.09), 3.55, -0.1, 0)
    put(arm, cyl(0.5, 0.06, j % 2 ? P.tomato : P.mint), 3, 0.02, 0)
    put(arm, cyl(0.05, land[j].y, P.ink), 3.9, -land[j].y / 2 - 0.1, 0).castShadow = false
    const t = group(arm, 4.15, 0, 0)
    const mat = h.rank === 3 ? bronze : gold()
    put(t, cyl(0.26, 0.12, P.paper), 0, 0.06, 0)
    put(t, cyl(0.07, 0.26, mat), 0, 0.25, 0)
    put(t, mesh(cupGeo, mat), 0, 0.36, 0)
    put(t, tor(0.15, 0.035, mat, Math.PI), 0.36, 0.72, 0).rotation.z = -Math.PI / 2
    put(t, tor(0.15, 0.035, mat, Math.PI), -0.36, 0.72, 0).rotation.z = Math.PI / 2
    const size = h.rank === 1 ? 1.75 : h.rank ? 1.4 : 1.15
    const ring = put(arm, mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: P.paper, transparent: true })), 3, 0.06, 0)
    ring.rotation.x = Math.PI / 2
    ring.castShadow = ring.receiveShadow = false
    // the win's photo, as a print on a stick beside the cup; it turns to face the camera
    const pr = group(arm, 4.72, 0, 0)
    put(pr, cyl(0.035, 1.7, P.ink), 0, 0.85, 0)
    const card = group(pr, 0, 2.3, 0)
    put(card, box(1.7, 1.42, 0.05, P.white, 0.03))
    const pic = new THREE.MeshBasicMaterial({ color: 0xded6c6 })
    put(card, new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), pic), 0, 0.11, 0.03)
    const img = new Image()
    img.src = `/wins/${h.slug}-${h.photo.widths[0]}.webp`
    // decode() finishes off the main thread, so the print can be textured without a hitch
    img.decode().then(() => {
      const tx = new THREE.Texture(img)
      tx.colorSpace = THREE.SRGBColorSpace
      const cover = Math.min(1, 1.5 / (img.width / img.height)) // crop wide photos to the print's 3:2 window
      tx.repeat.x = cover
      tx.offset.x = (1 - cover) / 2
      tx.needsUpdate = true
      pic.map = tx
      pic.color.set(0xffffff)
      pic.needsUpdate = true
    }, () => {})
    return { t, pr, card, size, ring, hit: -9, href: `#win-${h.slug}` }
  })
  const psp = springs(list.length, 110, 11)
  const sp = springs(list.length, 150, 10)
  const last = list.length - 1
  const aIn = TH0 - 0.8
  const aOut = TH0 + (last + 1.1) * STEP
  const st: Station = {
    g,
    R: 6.2,
    az: Math.PI / 2 - (TH0 + 3.5 * STEP),
    drift: -3.5,
    pol: 62,
    fy: 2.9,
    frac: [],
    way: [
      [Math.cos(aIn) * 4.4, land[0].y + 2.4, Math.sin(aIn) * 4.4],
      [land[0].x, land[0].y + BALL_R, land[0].z, true],
      [land[last].x, land[last].y + BALL_R, land[last].z, true],
      [Math.cos(aOut) * 3.6, 0.9, Math.sin(aOut) * 3.6, true],
      [Math.cos(aOut + 0.5) * 5.4, 0.6, Math.sin(aOut + 0.5) * 5.4],
    ],
    ballAt(k, out) {
      const f = ((k - st.frac[1]) / (st.frac[2] - st.frac[1])) * last
      if (f <= 0 || f >= last) return false
      const j = Math.floor(f)
      const fr = f - j
      out.lerpVectors(land[j], land[j + 1], fr)
      out.y += BALL_R + 5.2 * fr * (1 - fr)
      return true
    },
    update(k, _f, c) {
      const f = ((k - st.frac[1]) / (st.frac[2] - st.frac[1])) * last
      const count = k <= 0 ? 0 : clamp(Math.floor(f + 1.04), 0, list.length)
      const fr = f - Math.floor(f)
      if (f > -0.1 && f < last + 0.1) c.squash = 1 - 0.32 * clamp(1 - Math.min(fr, 1 - fr) / 0.07)
      trophies.forEach((tr, j) => {
        const on = j < count
        if (on && tr.hit < 0) tr.hit = c.time
        if (!on) tr.hit = -9
        pop(tr.t, sp[j].step(on ? tr.size : 0, c.dt))
        pop(tr.pr, psp[j].step(on ? 1 : 0, c.dt))
        tr.pr.getWorldPosition(_l)
        tr.pr.rotation.y = Math.atan2(c.cam.x - _l.x, c.cam.z - _l.z) - tr.pr.parent!.rotation.y
        const age = (c.time - tr.hit) * 1.8
        tr.ring.visible = on && age < 1
        tr.ring.scale.setScalar(1 + age * 2.2)
        ;(tr.ring.material as THREE.MeshBasicMaterial).opacity = 1 - age
      })
      eight.rotation.y = st.az + st.drift! * (k - 0.5) + Math.sin(c.time * 0.6) * 0.12
      c.sync('win', count)
    },
  }
  st.pokes = trophies.map((t) => t.t)
  st.hits = trophies.map((t) => ({ o: t.card, href: t.href, r: 0.05 }))
  return st
}

// ───────────────────────── 3 · GovReason-RAG: the gate that opens only for cited answers ─────────────────────────
function govreason(): Station {
  const g = new THREE.Group()
  island(g, 5, P.paper)
  // the library
  const shelf = group(g, -0.4, 0, -3)
  // two shelves high, so its top stays clear of the sign and lamps that stand in front of it
  put(shelf, box(5.4, 2.42, 1, P.ink, 0.1), 0, 1.21, 0)
  const spine = [P.tomato, P.azure, P.sun, P.mint, P.paper]
  for (let row = 0; row < 2; row++) {
    put(shelf, box(5, 0.08, 0.9, P.paper, 0.02), 0, 0.42 + row * 1.08, 0.12)
    let x = -2.35
    for (let i = 0; x < 2.2; i++) {
      const w = 0.16 + ((i * 7 + row * 3) % 5) * 0.045
      const h = 0.62 + ((i * 5 + row) % 4) * 0.09
      put(shelf, box(w, h, 0.7, spine[(i + row * 2) % 5], 0.02), x + w / 2, 0.46 + row * 1.08 + h / 2, 0.22)
      x += w + 0.03
    }
  }
  // billboard with three citation lamps, and the gate arm across the wire
  put(g, cyl(0.12, 5.2, P.ink), -1.3, 2.6, -1)
  put(g, cyl(0.12, 5.2, P.ink), 2.5, 2.6, -1)
  const stripes = tex(256, 32, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? css(P.paper) : css(P.tomato)
      c.fillRect(i * 32, 0, 32, 32)
    }
  })
  put(g, cyl(0.17, 1.5, P.ink), 0.6, 0.75, -0.3)
  const arm = group(g, 0.6, 1.05, -0.3)
  put(arm, box(0.2, 0.2, 2.5, texMat(stripes), 0.05), 0, 0, 1.2)
  const signNo = texMat(textTex('NO SOURCE · NO ANSWER', { w: 1024, h: 232, bg: css(P.tomato), fg: css(P.paper), size: 96 }))
  const yes = textTex('CITED · GO AHEAD', { w: 1024, h: 232, bg: css(P.mint), fg: css(P.ink), size: 110 })
  yes.center.set(0.5, 0.5)
  yes.rotation = Math.PI
  const edge = M(P.ink)
  const sign = put(g, new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 0.16), [edge, edge, edge, edge, signNo, texMat(yes)]), 0.6, 4.75, -1)
  sign.castShadow = true
  put(g, box(1.9, 0.5, 0.2, P.ink, 0.1), 0.6, 3.9, -1)
  const lamps = [0, 1, 2].map((i) => {
    const m = M(P.grey, 0.4, 0, true)
    put(g, sph(0.17, m), 0.05 + i * 0.55, 3.9, -0.88)
    return m
  })
  // documents: three get cited, the rest stay on the shelf
  const page = (n: number) =>
    texMat(
      tex(192, 256, (c) => {
        c.fillStyle = css(P.paper)
        c.fillRect(0, 0, 192, 256)
        c.fillStyle = css(P.ink)
        c.fillRect(20, 22, 96, 14)
        for (let i = 0; i < 9; i++) {
          const hi = i === 2 + n * 2
          c.fillStyle = hi ? css(P.sun) : 'rgba(23,20,26,.28)'
          c.fillRect(20, 56 + i * 21, hi ? 152 : 120 + ((i * 37) % 40), hi ? 15 : 8)
        }
        c.fillStyle = css(P.tomato)
        c.beginPath()
        c.arc(160, 30, 17, 0, 7)
        c.fill()
        c.fillStyle = css(P.paper)
        c.font = '800 22px Bricolage, sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(String(n + 1), 160, 31)
      }),
    )
  const docs = [0, 1, 2].map((i) => {
    const home = new V(-2.2 + i * 1.7, 1.85, -2.4)
    const to = new V(-3.3 + i * 1.2, 2.5 + (i % 2) * 0.6, 1.7 - i * 0.15)
    const d = put(g, box(1.15, 1.5, 0.05, page(i), 0.02), home.x, home.y, home.z)
    const tether = put(g, mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), M(P.tomato)))
    tether.castShadow = false
    return { d, home, to, tether, sp: new Spring(60, 11) }
  })
  // rubber stamp
  const stamp = group(g, 3.1, 0, 2.2)
  put(stamp, cyl(0.5, 0.22, P.tomato), 0, 0.11, 0)
  put(stamp, cyl(0.16, 0.7, P.ink), 0, 0.55, 0)
  put(stamp, sph(0.26, P.ink), 0, 1.0, 0)
  const mark = put(
    g,
    new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 40),
      new THREE.MeshBasicMaterial({
        transparent: true,
        map: tex(256, 256, (c) => {
          c.strokeStyle = c.fillStyle = css(P.mint)
          c.lineWidth = 12
          c.beginPath()
          c.arc(128, 128, 112, 0, 7)
          c.stroke()
          c.font = '800 64px Bricolage, sans-serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.fillText('CITED', 128, 132)
        }),
      }),
    ),
    3.1,
    0.012,
    2.2,
  )
  mark.rotation.x = -Math.PI / 2
  const armSp = new Spring(70, 8)
  const signSp = new Spring(60, 9)
  let okAt = -1
  const a = new V()
  const b = new V()
  const st: Station = {
    g,
    R: 5.5,
    az: 0.3,
    pol: 62,
    fy: 2.3,
    frac: [],
    way: [
      [-5.4, 1.6, 1.1],
      [-3.2, 0.95, 0.75],
      [-0.25, 0.82, 0.6],
      [2.8, 0.8, 0.6],
      [5.3, 0.7, 0.1],
    ],
    // roll up to the gate, wait for three citations, then go
    pace: (k) => (k < 0.2 ? smooth(0, 0.2, k) * st.frac[2] : k < 0.74 ? st.frac[2] : lerp(st.frac[2], 1, smooth(0.74, 1, k))),
    update(k, _f, c) {
      const ball = local(c, g)
      let cited = 0
      docs.forEach((d, i) => {
        const on = k > 0.24 + i * 0.12
        const s = clamp(d.sp.step(on ? 1 : 0, c.dt), 0, 1.05)
        d.d.position.lerpVectors(d.home, d.to, s)
        d.d.position.y += Math.sin(c.time * 1.4 + i * 2) * 0.08 * s + Math.sin(s * Math.PI) * 0.8
        d.d.rotation.set(-0.2 * s, 0.3 * s, 0.1 * Math.sin(c.time + i) * s)
        const done = on && s > 0.9
        if (done) cited++
        d.tether.visible = done && k < 0.8
        if (d.tether.visible) link(d.tether, a.copy(d.d.position).add(b.set(0, -0.3, 0)), ball)
        lamps[i].color.setHex(done ? P.mint : P.grey)
        lamps[i].emissive.setHex(done ? 0x0a7a5f : 0)
      })
      const ok = cited === 3 && k > 0.62
      if (ok && okAt < 0) okAt = c.time
      if (!ok) okAt = -1
      const age = ok ? c.time - okAt : 0
      stamp.position.y = 1.5 * (1 - smooth(0, 0.16, age) * (1 - smooth(0.4, 0.8, age)))
      mark.visible = ok && age > 0.16
      arm.rotation.x = -armSp.step(ok && k > 0.68 ? 1 : 0, c.dt) * 1.25
      sign.rotation.x = signSp.step(ok ? 1 : 0, c.dt) * Math.PI
    },
  }
  return st
}

// ───────────────────────── 4 · GovBench-Clinical: every answer walks the safety line ─────────────────────────
function govbench(): Station {
  const g = new THREE.Group()
  island(g, 5.2, P.paper)
  const xs = [-3, -1, 1, 3]
  const tick = texMat(textTex('✓', { w: 128, h: 128, bg: css(P.mint), fg: css(P.ink), size: 96 }))
  const rings = xs.map((x) => {
    const m = M(P.sun, 0.4, 0, true)
    put(g, cyl(0.3, 0.2, P.ink), x, 0.1, 0.8)
    const ring = put(g, tor(0.92, 0.13, m), x, 1.22, 0.8)
    ring.rotation.y = Math.PI / 2
    const tile = put(g, box(0.56, 0.56, 0.56, tick, 0.1), x, 2.75, 0.8)
    return { m, ring, tile, sp: new Spring(110, 9) }
  })
  // the agents, watching
  const bots = [P.tomato, P.azure, P.sun].map((col, i) => {
    put(g, cyl(0.5, 1.5, P.ink), -2 + i * 2, 0.75, -1.5)
    const b = group(g, -2 + i * 2, 1.5, -1.5)
    put(b, cap(0.4, 0.45, col), 0, 0.62, 0)
    for (const sx of [-0.16, 0.16]) {
      put(b, sph(0.12, P.white, 16), sx, 0.82, 0.33)
      put(b, sph(0.06, P.ink, 12), sx, 0.82, 0.43)
    }
    put(b, cyl(0.025, 0.3, P.ink), 0, 1.36, 0)
    put(b, sph(0.08, P.ink, 12), 0, 1.54, 0)
    return b
  })
  // scorecard: one row fills per check passed
  const card = group(g, 0.4, 0, -3.2)
  put(card, box(5.2, 3.2, 0.3, P.ink, 0.12), 0, 2.1, 0)
  put(card, cyl(0.1, 0.6, P.ink), -1.8, 0.3, 0)
  put(card, cyl(0.1, 0.6, P.ink), 1.8, 0.3, 0)
  const rows = xs.map((_, i) => {
    const y = 3.15 - i * 0.7
    put(card, box(3.6, 0.3, 0.1, M(0x3a3440), 0.05), 0.35, y, 0.17)
    put(card, sph(0.17, [P.tomato, P.azure, P.sun, P.paper][i], 16), -2.1, y, 0.2)
    const fill = group(card, -1.45, y, 0.2)
    put(fill, box(3.6, 0.3, 0.12, P.mint, 0.05), 1.8, 0, 0)
    return fill
  })
  const cross = group(g, -4, 3.6, -2.4)
  put(cross, box(1.3, 0.42, 0.3, P.mint, 0.08))
  put(cross, box(0.42, 1.3, 0.3, P.mint, 0.08))
  put(g, cyl(0.07, 3, P.ink), -4, 1.5, -2.4)
  const rowSp = springs(4, 60, 13)
  const st: Station = {
    g,
    R: 5.4,
    az: -0.45,
    pol: 62,
    fy: 1.7,
    frac: [],
    way: [[-5.6, 1.7, 1.2], [-4.4, 1.25, 0.85], ...xs.map((x): Way => [x, 1.22, 0.8]), [4.4, 1.2, 0.8], [5.6, 0.9, 0.4]],
    pokes: bots,
    update(k, _f, c) {
      const ball = local(c, g)
      rings.forEach((r, i) => {
        const on = k > 0 && k >= st.frac[2 + i]
        const s = r.sp.step(on ? 1 : 0, c.dt)
        r.m.color.setHex(on ? P.mint : P.sun)
        r.m.emissive.setHex(on ? 0x075c47 : 0x3d2c00)
        r.ring.rotation.x = s * Math.PI
        r.ring.scale.setScalar(1 + Math.sin(clamp(s) * Math.PI) * 0.25)
        pop(r.tile, s)
        r.tile.rotation.y = c.time * 1.2 + i
        rows[i].scale.x = Math.max(0.001, clamp(rowSp[i].step(on ? 1 : 0, c.dt)))
      })
      bots.forEach((b) => (b.rotation.y = Math.atan2(ball.x - b.position.x, ball.z - b.position.z)))
      cross.rotation.y = c.time * 0.9
    },
  }
  return st
}

// ───────────────────────── 5 · GeoSick: the bead orbits a planet, a phone reads air, UV and heat ─────────────────────────
function geosick(): Station {
  const g = new THREE.Group()
  island(g, 4.8, P.paper)
  const C = new V(0, 3.6, 0)
  const hot = [new V(0.5, 0.55, 0.67), new V(-0.75, 0.1, 0.65), new V(0.3, -0.5, 0.81)].map((v) => v.normalize())
  const uni = {
    uTime: { value: 0 },
    uHot: { value: hot },
    uHeat: { value: new V() },
    uLight: { value: new V(0.45, 0.8, 0.4).normalize() },
  }
  const globe = put(
    g,
    new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 64, 48),
      new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader: /* glsl */ `
          varying vec3 vP; varying vec3 vN; varying vec3 vW;
          void main() {
            vP = position;
            vN = normalize(mat3(modelMatrix) * normal);
            vec4 w = modelMatrix * vec4(position, 1.0);
            vW = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uHot[3]; uniform vec3 uHeat; uniform vec3 uLight;
          varying vec3 vP; varying vec3 vN; varying vec3 vW;
          float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float noise(vec3 x) {
            vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
          }
          float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.05; a *= 0.5; } return s; }
          void main() {
            vec3 p = normalize(vP);
            float n = fbm(p * 1.9 + 4.2);
            float land = smoothstep(0.485, 0.5, n);
            vec3 sea = mix(vec3(0.02, 0.16, 0.72), vec3(0.05, 0.36, 0.95), smoothstep(0.3, 0.5, n));
            vec3 ground = mix(vec3(0.02, 0.52, 0.3), vec3(1.0, 0.86, 0.6), smoothstep(0.56, 0.68, n));
            vec3 col = mix(sea, ground, land);
            for (int i = 0; i < 3; i++) {
              float d = distance(p, uHot[i]);
              float reach = 0.75 * uHeat[i];
              float pulse = 0.5 + 0.5 * sin(d * 26.0 - uTime * 4.0);
              float m = smoothstep(reach, reach * 0.3, d) * step(0.01, uHeat[i]);
              col = mix(col, mix(vec3(1.0, 0.09, 0.035), vec3(1.0, 0.56, 0.03), pulse), m * 0.92);
            }
            vec3 N = normalize(vN);
            float l = dot(N, uLight) * 0.5 + 0.5;
            l = 0.5 + 0.62 * smoothstep(0.2, 0.8, l);
            float rim = pow(1.0 - max(dot(N, normalize(cameraPosition - vW)), 0.0), 3.0);
            gl_FragColor = vec4(col * l + rim * vec3(0.55, 0.8, 1.0) * 0.6, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    ),
    C.x,
    C.y,
    C.z,
  )
  globe.castShadow = true
  const pins = hot.map((h) => {
    const pin = group(globe, h.x * 2.3, h.y * 2.3, h.z * 2.3)
    pin.quaternion.setFromUnitVectors(new V(0, 1, 0), h)
    const head = cone(0.16, 0.42, P.ink, 16)
    head.rotation.x = Math.PI
    put(pin, head, 0, 0.21, 0)
    put(pin, sph(0.2, P.paper, 16), 0, 0.52, 0)
    return pin
  })
  put(g, cyl(1.5, 0.3, P.ink, 1.2), 0, 0.15, 0)
  put(g, cyl(0.16, 1.1, P.ink), 0, 0.8, 0)
  // weather: sun for UV, clouds for air
  const sun = group(g, -3.5, 7.1, -2)
  put(sun, sph(0.7, M(P.sun, 0.4)))
  for (let i = 0; i < 8; i++) {
    const ray = cone(0.16, 0.5, P.sun, 10)
    ray.rotation.z = -Math.PI / 2 + (i / 8) * Math.PI * 2
    put(sun, ray, Math.cos((i / 8) * Math.PI * 2) * 1.05, Math.sin((i / 8) * Math.PI * 2) * 1.05, 0)
  }
  const clouds = [0, 1, 2].map((i) => {
    const pivot = group(g, C.x, C.y + (i - 1) * 1.1, C.z)
    const cl = group(pivot, 2.95, 0, 0)
    put(cl, sph(0.36, P.white, 16), 0, 0, 0)
    put(cl, sph(0.27, P.white, 16), 0, 0.05, 0.36)
    put(cl, sph(0.24, P.white, 16), 0, -0.02, -0.34)
    pivot.rotation.y = i * 2.3
    return pivot
  })
  // the phone doing the checking
  const phone = group(g, 3.3, 0, 2.5)
  phone.rotation.y = -0.5
  const body = put(phone, box(1.5, 2.7, 0.18, P.ink, 0.16), 0, 1.5, 0)
  body.rotation.x = -0.2
  const labels = ['AIR', 'UV', 'HEAT']
  const gauges = labels.map((txt, i) => {
    const y = 0.72 - i * 0.62
    const lab = put(body, new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.2), texMat(textTex(txt, { w: 192, h: 64, bg: css(P.ink), fg: css(P.paper), mono: true, size: 42 }))), -0.27, y + 0.2, 0.095)
    lab.receiveShadow = false
    put(body, box(1.12, 0.16, 0.03, M(0x3a3440), 0.03), 0, y - 0.04, 0.095)
    const fill = group(body, -0.56, y - 0.04, 0.1)
    put(fill, box(1.12, 0.16, 0.04, [P.mint, P.sun, P.tomato][i], 0.03), 0.56, 0, 0)
    return fill
  })
  // spiral orbit
  const way: Way[] = [[-5.4, 8.2, 1.5]]
  for (let n = 0; n <= 10; n++) {
    const a = 2.4 - (n / 10) * Math.PI * 2.6
    way.push([C.x + Math.cos(a) * 3.25, 6.9 - (n / 10) * 5.4, C.z + Math.sin(a) * 3.25])
  }
  way.push([5.6, 0.9, -0.8])
  const sp = springs(3, 60, 12)
  const pinSp = springs(3)
  let spin = 0
  return {
    g,
    R: 5.6,
    az: 0.35,
    pol: 70,
    fy: 3.5,
    frac: [],
    way,
    transit: 'helix',
    pokes: [phone],
    update(k, _f, c) {
      spin += c.dt * (0.25 + (c.ptrOn ? 0.6 : 0))
      globe.rotation.y = spin + k * 2.2
      uni.uTime.value = c.time
      gauges.forEach((gf, i) => {
        const on = k > 0.22 + i * 0.24
        const s = clamp(sp[i].step(on ? 1 : 0, c.dt), 0, 1)
        gf.scale.x = Math.max(0.001, s * [0.55, 0.8, 0.95][i])
        uni.uHeat.value.setComponent(i, s)
        pop(pins[i], pinSp[i].step(on ? 1 : 0, c.dt))
      })
      sun.rotation.z = c.time * 0.5
      clouds.forEach((cl, i) => (cl.rotation.y += c.dt * (0.35 + i * 0.12)))
    },
  }
}

// ───────────────────────── 6 · Plastivize: scan, sort, reward ─────────────────────────
function plastivize(): Station {
  const g = new THREE.Group()
  island(g, 5.3, P.paper)
  const TOP = 1.1
  const BZ = -0.5
  const types = [P.tomato, P.azure, P.sun]
  const gate = [0.3, 1.9, 3.5] // where each colour leaves the belt
  const beltTex = tex(64, 64, (c) => {
    c.fillStyle = '#2a2530'
    c.fillRect(0, 0, 64, 64)
    c.strokeStyle = '#4a4352'
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(10, 4)
    c.lineTo(40, 32)
    c.lineTo(10, 60)
    c.stroke()
  })
  beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping
  beltTex.repeat.set(12, 1)
  put(g, box(9.8, 0.5, 1.7, P.ink, 0.2), 0, TOP - 0.26, BZ)
  const top = put(g, new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.45), texMat(beltTex, 0.8)), 0, TOP + 0.002, BZ)
  top.rotation.x = -Math.PI / 2
  top.receiveShadow = true
  for (const x of [-4.2, 0, 4.2])
    for (const z of [-0.6, 0.6]) put(g, cyl(0.1, TOP - 0.4, P.ink), x, (TOP - 0.4) / 2, BZ + z)
  // scanner arch with a camera eye
  const SX = -2.1
  put(g, box(0.24, 2.3, 0.24, P.paper, 0.08), SX, TOP + 0.9, BZ - 1)
  put(g, box(0.24, 2.3, 0.24, P.paper, 0.08), SX, TOP + 0.9, BZ + 1)
  put(g, box(0.5, 0.4, 2.4, P.paper, 0.12), SX, TOP + 2.15, BZ)
  put(g, sph(0.2, new THREE.MeshStandardMaterial({ color: P.azure, emissive: 0x0b3fa8, roughness: 0.2 })), SX, TOP + 1.9, BZ)
  const scanUni = { uTime: { value: 0 } }
  const scan = put(
    g,
    new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.ShaderMaterial({
        uniforms: scanUni,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float uTime; varying vec2 vUv;
          void main(){
            float sweep = smoothstep(0.08, 0.0, abs(vUv.y - fract(uTime * 0.7)));
            float grid = step(0.9, fract(vUv.y * 14.0)) * 0.25;
            gl_FragColor = vec4(0.1, 0.95, 0.72, 0.16 + grid + sweep * 0.8);
          }`,
      }),
    ),
    SX,
    TOP + 0.95,
    BZ,
  )
  scan.rotation.y = Math.PI / 2
  // bins and flippers
  const bins = types.map((col, t) => {
    const b = group(g, gate[t] + 0.55, 0, BZ - 2.2)
    const m = M(col, 0.55)
    put(b, box(1.4, 0.12, 1.4, m, 0.04), 0, 0.06, 0)
    put(b, box(1.4, 0.95, 0.12, m, 0.04), 0, 0.5, -0.64)
    put(b, box(1.4, 0.95, 0.12, m, 0.04), 0, 0.5, 0.64)
    put(b, box(0.12, 0.95, 1.4, m, 0.04), -0.64, 0.5, 0)
    put(b, box(0.12, 0.95, 1.4, m, 0.04), 0.64, 0.5, 0)
    const flip = group(g, gate[t], TOP + 0.3, BZ + 0.85)
    put(flip, box(0.12, 0.42, 0.8, col, 0.05), 0, 0, -0.4)
    put(flip, cyl(0.1, 0.5, P.ink), 0, 0, 0)
    return { b, flip }
  })
  // bottles ride the belt on a loop; each leaves at its own colour's gate
  const COUNT = 9
  const GAP = 1.55
  const LOOP = COUNT * GAP
  const coinMat = gold()
  const bottles = Array.from({ length: COUNT }, (_, i) => {
    const type = i % 3
    const m = new THREE.MeshPhysicalMaterial({ color: types[type], roughness: 0.18, clearcoat: 0.6 })
    const b = group(g)
    put(b, cyl(0.24, 0.6, m), 0, 0.3, 0)
    put(b, cyl(0.24, 0.22, m, 0.1), 0, 0.71, 0)
    put(b, cyl(0.11, 0.12, P.paper), 0, 0.88, 0)
    put(b, cyl(0.25, 0.24, P.paper), 0, 0.32, 0)
    const frame = put(b, new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.78, 1.2, 0.78)), new THREE.LineBasicMaterial({ color: P.mint })), 0, 0.5, 0)
    const coin = put(g, cyl(0.3, 0.07, coinMat), 0, 0, 0)
    return { b, type, frame, coin }
  })
  const flipSp = springs(3, 200, 14)
  // rewards: coin stacks and a spinning star coin
  ;[5, 3, 7].forEach((n, i) => {
    for (let j = 0; j < n; j++) put(g, cyl(0.34, 0.09, coinMat), 2.2 + i * 0.8, 0.05 + j * 0.1, 2.9 - (i % 2) * 0.5)
  })
  put(g, cyl(0.06, 2.2, P.ink), -3.6, 1.1, 3)
  const star = put(g, cyl(0.62, 0.12, coinMat), -3.6, 2.7, 3)
  star.rotation.x = Math.PI / 2
  put(star, cyl(0.4, 0.14, P.tomato), 0, 0, 0)
  return {
    g,
    R: 5.4,
    az: -0.36,
    pol: 58,
    fy: 1.5,
    frac: [],
    way: [
      [-5.8, 2.3, 2.2],
      [-3.4, 1.55, 1.9],
      [0, 1.4, 1.9],
      [3.4, 1.5, 1.9],
      [5.8, 1.2, 1.4],
    ],
    pokes: bins.map((b) => b.b),
    update(_k, _f, c) {
      const travel = c.time * 1.15
      beltTex.offset.x = -(travel / 9.5) * 12
      scanUni.uTime.value = c.time
      const kick = [0, 0, 0]
      for (const [i, o] of bottles.entries()) {
        const x = -5.3 + ((travel + i * GAP) % LOOP)
        const d = x - gate[o.type]
        const fr = clamp(d / 1.5)
        const bin = bins[o.type].b.position
        o.b.position.set(Math.min(x, gate[o.type]) + fr * 0.55, TOP + 5.2 * fr * (1 - fr) - fr * 0.7, lerp(BZ, bin.z, fr))
        o.b.rotation.x = -fr * Math.PI * 2
        pop(o.b, smooth(-5.3, -4.6, x) * (1 - smooth(1.5, 2, d)))
        o.frame.visible = Math.abs(x - SX) < 0.75
        if (d > -0.15 && d < 0.5) kick[o.type] = 1
        const cd = clamp((d - 1.4) / 1.7)
        o.coin.position.set(bin.x, 1 + cd * 1.9, bin.z)
        o.coin.rotation.set(Math.PI / 2, 0, c.time * 9 + i)
        pop(o.coin, Math.sin(cd * Math.PI))
      }
      bins.forEach((b, t) => (b.flip.rotation.y = flipSp[t].step(kick[t], c.dt) * 0.9))
      star.rotation.z = c.time * 2
    },
  }
}

// ───────────────────────── 7 · built solo: one crate per solo project, each pops its project ─────────────────────────
function solo(): Station {
  const g = new THREE.Group()
  island(g, 5, P.paper)
  // Same order as the projects with team: false in data.ts.
  const cols = [P.sun, 0xcdbcff, P.tomato, P.azure, P.mint]
  const xs = [-3.5, -1.75, 0, 1.75, 3.5]
  const zs = [-1.5, -2.3, -1.5, -2.3, -1.5]
  const prize = [
    () => {
      // News Intelligence: a folded newspaper
      const p = new THREE.Group()
      put(p, box(0.8, 0.12, 0.6, P.paper, 0.03))
      put(p, box(0.6, 0.03, 0.12, P.ink, 0.01), 0, 0.07, -0.16)
      put(p, box(0.6, 0.02, 0.05, P.ink, 0.01), 0, 0.07, 0.02)
      put(p, box(0.42, 0.02, 0.05, P.ink, 0.01), -0.09, 0.07, 0.14)
      put(p, sph(0.07, P.tomato, 16), 0.26, 0.09, 0.14)
      p.rotation.x = 0.9
      return p
    },
    () => {
      // Evidence Travel Planner: a map pin
      const p = new THREE.Group()
      put(p, sph(0.32, P.tomato, 24), 0, 0.3, 0)
      put(p, cone(0.26, 0.6, P.tomato), 0, -0.15, 0).rotation.x = Math.PI
      put(p, sph(0.12, P.paper, 16), 0, 0.33, 0.25)
      return p
    },
    () => {
      // MediZen: a capsule
      const p = new THREE.Group()
      put(p, cap(0.3, 0.7, P.paper))
      put(p, cyl(0.31, 0.36, P.tomato), 0, 0.2, 0)
      put(p, sph(0.31, P.tomato, 20), 0, 0.37, 0)
      p.rotation.z = 0.7
      return p
    },
    () => {
      // Product Manager: stock boxes with a price tag
      const p = new THREE.Group()
      put(p, box(0.6, 0.45, 0.6, P.paper, 0.05), -0.1, -0.2, 0)
      put(p, box(0.45, 0.4, 0.45, P.sun, 0.05), 0.12, 0.23, 0.05)
      put(p, box(0.42, 0.26, 0.05, P.ink, 0.04), 0.45, 0.5, 0.1).rotation.z = -0.5
      return p
    },
    () => {
      // Engagement Invitation: a ring
      const p = new THREE.Group()
      put(p, tor(0.38, 0.07, gold()))
      const gem = put(p, mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshPhysicalMaterial({ color: P.azure, roughness: 0.05, clearcoat: 1, flatShading: true })), 0, 0.52, 0)
      gem.scale.y = 1.2
      return p
    },
  ]
  const crates = xs.map((x, i) => {
    const z = zs[i]
    const cr = group(g, x, 0, z)
    put(cr, box(1.6, 1.2, 1.6, cols[i], 0.1), 0, 0.6, 0)
    put(cr, box(1.64, 0.16, 0.3, P.paper, 0.03), 0, 0.6, 0.68)
    const lid = group(cr, 0, 1.2, -0.8)
    put(lid, box(1.7, 0.2, 1.7, cols[i], 0.08), 0, 0.1, 0.85)
    put(lid, box(0.3, 0.22, 1.72, P.paper, 0.03), 0, 0.1, 0.85)
    const item = put(cr, prize[i](), 0, 0.8, 0)
    const bump = group(g, x, 0, z + 2.3)
    put(bump, cyl(0.3, 0.3, P.ink), 0, 0.15, 0)
    const hat = put(bump, cyl(0.62, 0.3, cols[i], 0.4), 0, 0.42, 0)
    return { lid, item, hat, sp: new Spring(80, 8), hit: new Spring(220, 10) }
  })
  const st: Station = {
    g,
    R: 5.2,
    az: 0.38,
    pol: 58,
    fy: 1.4,
    frac: [],
    // in, then a stop over each crate's bumper (index 2 + i * 2) with a dip between crates, then out
    way: [
      [-6.2, 1.8, 2.2],
      [-4.6, 1.15, 1.4],
      ...xs.flatMap((x, i): [number, number, number][] => [
        [x + 0.1, 1.05, zs[i] + 2.85],
        ...(i < xs.length - 1 ? [[x + 0.875, 1.0, 0.35] as [number, number, number]] : []),
      ]),
      [6.0, 0.8, 0.6],
    ],
    update(k, _f, c) {
      let n = 0
      crates.forEach((cr, i) => {
        const at = st.frac[2 + i * 2]
        const on = k > 0 && k >= at
        if (on) n++
        const s = cr.sp.step(on ? 1 : 0, c.dt)
        cr.lid.rotation.x = -s * 1.9
        cr.item.position.y = 0.8 + clamp(s, 0, 1.2) * 1.7 + Math.sin(c.time * 2 + i) * 0.08 * s
        cr.item.rotation.y = c.time * 1.3 * s + i
        pop(cr.item, clamp(s * 1.6, 0, 1.6))
        const near = Math.abs(k - at) < 0.02 ? 1 : 0
        cr.hat.scale.y = 1 - cr.hit.step(near, c.dt) * 0.45
      })
      c.sync('solo', n)
    },
  }
  return st
}

// ───────────────────────── 8 · skills: a peg board that sorts one bead per tool into three bins ─────────────────────────
function skillBoard(): Station {
  const g = new THREE.Group()
  island(g, 5, P.paper)
  put(g, box(7.6, 8.3, 0.3, P.ink, 0.14), 0, 4.3, -0.15)
  const binX = [-2.3, 0.1, 2.3]
  const groupCol = [P.tomato, P.azure, P.mint]
  const FLOOR = 0.55
  put(g, box(7.6, 0.3, 0.9, P.paper, 0.08), 0, FLOOR - 0.15, 0.3)
  for (const x of [-3.55, -1.1, 1.3, 3.55]) put(g, box(0.2, 2.1, 0.7, P.paper, 0.06), x, FLOOR + 1.05, 0.3)
  skills.forEach((grp, i) => {
    const fg = css(P.ink)
    const lab = put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42), texMat(textTex(grp.group.toUpperCase(), { w: 384, h: 84, bg: css(P.paper), fg, mono: true, size: 44 }))), binX[i], FLOOR - 0.16, 0.76)
    lab.receiveShadow = false
  })
  // pegs
  const rowsY = [6.75, 6.05, 5.35, 4.65, 3.95, 3.25]
  const pegGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.5, 14)
  pegGeo.rotateX(Math.PI / 2)
  const pegPos: [number, number][] = []
  rowsY.forEach((y, r) => {
    for (let x = -3 + (r % 2) * 0.5; x <= 3.01; x += 1) pegPos.push([x, y])
  })
  const pegs = new THREE.InstancedMesh(pegGeo, M(P.paper, 0.5), pegPos.length)
  const mat4 = new THREE.Matrix4()
  pegPos.forEach(([x, y], i) => pegs.setMatrixAt(i, mat4.makeTranslation(x, y, 0.25)))
  pegs.castShadow = true
  g.add(pegs)
  // hopper
  const hop = put(g, mesh(new THREE.CylinderGeometry(0.75, 0.3, 0.7, 28, 1, true), new THREE.MeshStandardMaterial({ color: P.sun, roughness: 0.6, side: THREE.DoubleSide })), 0, 7.65, 0.3)
  // one small bead per skill, with a precomputed bounce path into its group's bin
  const r = 0.2
  const paths: THREE.Vector3[][] = []
  const colors: number[] = []
  skills.forEach((grp, gi) =>
    grp.items.forEach((_, n) => {
      const fx = binX[gi] + ((n % 4) - 1.5) * 0.46
      const fy = FLOOR + r + Math.floor(n / 4) * 0.42
      const path = [new V(0, 7.4, 0.3)]
      rowsY.forEach((y, row) => {
        const ideal = (fx * (row + 1)) / (rowsY.length + 1)
        const gapOff = row % 2 ? 0 : 0.5 // gaps sit between pegs
        const x = Math.round(ideal - gapOff + (n % 2 ? 0.3 : -0.3)) + gapOff
        path.push(new V(x, y, 0.3))
      })
      path.push(new V(fx, 2.8, 0.3), new V(fx, fy, 0.3))
      paths.push(path)
      colors.push(groupCol[gi])
    }),
  )
  const total = paths.length
  const minis = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1 }), total)
  const col = new THREE.Color()
  colors.forEach((c, i) => minis.setColorAt(i, col.setHex(c)))
  minis.castShadow = true
  minis.frustumCulled = false
  g.add(minis)
  const START = 0.16
  const SPAN = 0.6 / total
  const FALL = 0.2
  const p = new V()
  const hopSp = new Spring(200, 9)
  let lastN = 0
  const st: Station = {
    g,
    R: 5.7,
    fit: 1.02,
    az: -0.16,
    pol: 76,
    fy: 4.2,
    frac: [],
    way: [
      [-5.4, 9.6, 0.6],
      [-2.4, 8.75, 0.35],
      [0, 8.55, 0.3],
      [2.6, 8.7, 0.4],
      [4.9, 6.4, 0.9],
      [5.6, 2.6, 1.4],
    ],
    pace: (k) => (k < 0.14 ? smooth(0, 0.14, k) * st.frac[2] : k < 0.86 ? st.frac[2] : lerp(st.frac[2], 1, smooth(0.86, 1, k))),
    update(k, _f, c) {
      let landed = 0
      for (let i = 0; i < total; i++) {
        const q = clamp((k - START - i * SPAN) / FALL)
        const path = paths[i]
        if (q <= 0) mat4.makeScale(0, 0, 0)
        else {
          const e = q * q * 0.35 + q * 0.65
          const f = e * (path.length - 1)
          const a = Math.min(path.length - 2, Math.floor(f))
          const fr = f - a
          p.lerpVectors(path[a], path[a + 1], fr)
          if (a < path.length - 2) p.y += Math.sin(fr * Math.PI) * 0.16
          mat4.makeTranslation(p.x, p.y, p.z)
        }
        if (q >= 1) landed++
        minis.setMatrixAt(i, mat4)
      }
      minis.instanceMatrix.needsUpdate = true
      const out = clamp(Math.floor((k - START) / SPAN) + 1, 0, total)
      hop.scale.setScalar(1 + hopSp.step(out !== lastN ? 1 : 0, c.dt) * 0.12)
      lastN = out
      c.sync('skill', landed)
    },
  }
  return st
}

// ───────────────────────── 9 · contact: the bead lands on the big button ─────────────────────────
function contact(): Station {
  const g = new THREE.Group()
  island(g, 4.6, P.paper)
  put(g, cyl(2.3, 0.5, P.ink), 0, 0.25, 0)
  put(g, tor(2.05, 0.08, P.sun), 0, 0.52, 0).rotation.x = Math.PI / 2
  const dome = put(g, sph(1.5, M(P.tomato, 0.3), 48), 0, 0.5, 0)
  const ring = group(g, 0, 0, 0)
  const toys = [tor(0.4, 0.16, P.mint), cone(0.36, 0.72, P.tomato), sph(0.36, P.azure), box(0.56, 0.56, 0.56, P.sun, 0.1), cap(0.22, 0.5, P.tomato), tor(0.32, 0.13, P.azure), cyl(0.32, 0.32, P.mint), box(0.5, 0.5, 0.5, P.ink, 0.08), sph(0.28, P.sun), cone(0.3, 0.6, P.mint)]
  toys.forEach((m, i) => {
    const a = (i / toys.length) * Math.PI * 2
    put(ring, m, Math.cos(a) * 3.5, 0.9, Math.sin(a) * 3.5)
  })
  // envelope
  const env = group(g, -1.9, 2.6, -2.4)
  env.rotation.set(-0.2, 0.6, 0.08)
  put(
    env,
    box(
      2.3,
      1.5,
      0.12,
      texMat(
        tex(256, 168, (c) => {
          c.fillStyle = css(P.paper)
          c.fillRect(0, 0, 256, 168)
          c.strokeStyle = css(P.ink)
          c.lineWidth = 5
          c.beginPath()
          c.moveTo(4, 4)
          c.lineTo(128, 96)
          c.lineTo(252, 4)
          c.stroke()
          c.fillStyle = css(P.tomato)
          c.beginPath()
          c.arc(128, 100, 16, 0, 7)
          c.fill()
        }),
      ),
      0.05,
    ),
  )
  // paper plane
  const geo = new THREE.BufferGeometry()
  const nose = [0, 0, 0.95]
  const L = [-0.62, 0.1, -0.55]
  const Rr = [0.62, 0.1, -0.55]
  const mid = [0, 0.04, -0.55]
  const keel = [0, -0.28, -0.5]
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...nose, ...L, ...mid, ...nose, ...mid, ...Rr, ...nose, ...mid, ...keel], 3))
  geo.computeVertexNormals()
  const plane = put(g, mesh(geo, new THREE.MeshStandardMaterial({ color: P.paper, roughness: 0.7, side: THREE.DoubleSide, flatShading: true })))
  // confetti
  const COUNT = 150
  const conf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.03), new THREE.MeshBasicMaterial(), COUNT)
  const palette = [P.tomato, P.sun, P.azure, P.mint, P.paper]
  const col = new THREE.Color()
  const seeds = Array.from({ length: COUNT }, (_, i) => {
    conf.setColorAt(i, col.setHex(palette[i % 5]))
    const a = i * 2.399
    const up = 5 + ((i * 37) % 11) * 0.55
    const out = 1.2 + ((i * 53) % 17) * 0.2
    return { vx: Math.cos(a) * out, vy: up, vz: Math.sin(a) * out, spin: 3 + (i % 7) }
  })
  conf.frustumCulled = false
  g.add(conf)
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const pos = new V()
  const scl = new V()
  const press = new Spring(170, 9)
  const fly = new Spring(30, 9)
  const next = new V()
  let t0 = -99
  let armed = true
  return {
    g,
    R: 4.9,
    az: 0.42,
    pol: 64,
    fy: 1.9,
    frac: [],
    way: [
      [-4.8, 6.6, 1.4],
      [-3.2, 5.0, 2.2],
      [-1.2, 3.6, 1.6],
      [0, 1.78, 0],
    ],
    pace: (k) => 1 - (1 - clamp(k / 0.92)) ** 2,
    pokes: [env],
    update(k, _f, c) {
      const there = k > 0.9
      if (there && armed) {
        t0 = c.time
        armed = false
      }
      if (k < 0.7) armed = true
      const s = press.step(there ? 1 : 0, c.dt)
      dome.scale.set(1, 0.56 * (1 - 0.16 * s), 1)
      if (there) c.squash = 1 - 0.12 * clamp(s)
      const age = c.time - t0
      for (let i = 0; i < COUNT; i++) {
        const d = seeds[i]
        const live = age > 0 && age < 3.2
        pos.set(d.vx * age, 1.6 + d.vy * age - 4.6 * age * age, d.vz * age)
        e.set(age * d.spin, age * d.spin * 0.7, i)
        scl.setScalar(live && pos.y > 0 ? 1 - smooth(2.4, 3.2, age) : 0)
        conf.setMatrixAt(i, m4.compose(pos, q.setFromEuler(e), scl))
      }
      conf.instanceMatrix.needsUpdate = true
      ring.rotation.y = c.time * 0.25
      toys.forEach((m, i) => {
        m.position.y = 0.9 + Math.abs(Math.sin(c.time * 1.6 + i * 0.63)) * (0.25 + clamp(s) * 0.7)
        m.rotation.x = m.rotation.z = c.time * 0.6 + i
      })
      // the plane circles once the message is "sent"
      const f = clamp(fly.step(there ? 1 : 0, c.dt))
      const a = c.time * 0.9
      const at = (ang: number, out: THREE.Vector3) => out.set(Math.cos(ang) * 2.6, 4 + Math.sin(ang * 2) * 0.5, Math.sin(ang) * 2.6)
      at(a, plane.position)
      plane.position.y = lerp(0.9, plane.position.y, f)
      plane.lookAt(at(a + 0.2, next).add(g.position))
      pop(plane, 0.5 + f * 0.7)
    },
  }
}

export const stationMakers: (() => Station)[] = [hero, about, wins, govreason, govbench, geosick, plastivize, solo, skillBoard, contact]
