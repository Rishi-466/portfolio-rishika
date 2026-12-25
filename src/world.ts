// The ride: one wire strung through ten toy stations, one glass bead that follows the scroll,
// and a camera that keeps up. Stations live in stations.ts; this file is the track, camera and loop.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { chapters } from './chapters'
import { stationMakers, type Station, type Ctx } from './stations'
import { P, M, clamp, smooth, lerp } from './kit'

const V = THREE.Vector3
const BALL_R = 0.42
const FOV = 30

// same split as the stylesheet: stacked = scene above the words (phones, upright tablets)
const stackedMq = matchMedia('(max-width: 600px), (max-width: 1100px) and (orientation: portrait)')
const tick = () => new Promise((r) => setTimeout(r))

export async function createWorld(canvas: HTMLCanvasElement, opts: { onSync: (kind: string, n: number) => void }) {
  let W = innerWidth
  let H = innerHeight
  const small = () => W < 820
  const stacked = () => stackedMq.matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0, 0)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  // resolution: never more than 2x (1.5x on phones), and never more than a fixed pixel budget,
  // so a 4K or ultrawide window costs the same to draw as a laptop screen
  let scale = 1 // lowered by watch() when frames run long
  const dprFor = () => Math.max(0.75, Math.min(devicePixelRatio, small() ? 1.5 : 2, Math.sqrt((small() ? 2.2e6 : 4.2e6) / (W * H))) * scale)
  let dpr = dprFor()

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400)
  await tick() // creating the context, the reflections and the stations each get their own task
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd9a8, 1.25))
  const sunLight = new THREE.DirectionalLight(0xffffff, 2.3)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.setScalar(small() ? 1024 : 2048)
  const sc = sunLight.shadow.camera
  sc.left = sc.bottom = -12
  sc.right = sc.top = 12
  sc.near = 1
  sc.far = 60
  sunLight.shadow.bias = -0.0004
  sunLight.shadow.normalBias = 0.04
  sunLight.shadow.radius = 5
  scene.add(sunLight, sunLight.target)

  // ── stations and the wire through them ──
  // built one per task so the loader keeps animating and the main thread never stalls for long
  const stations: Station[] = []
  await tick()
  for (const make of stationMakers) {
    stations.push(make())
    await tick()
  }
  const N = stations.length
  // the four project contraptions open their "how it works" card when clicked
  stations.forEach((st, i) => {
    if (!/^gov|^geo|^plasti/.test(chapters[i].id)) return
    const o = new THREE.Object3D()
    o.position.y = st.fy
    st.g.add(o)
    ;(st.hits ??= []).push({ o, href: '#work-' + chapters[i].id, r: 0.16 })
  })
  // stations hang in a loose column: each wire leaves downward and drops into the next from above,
  // so it never crosses the text side of the screen
  const O = stations.map((_, i) => new V(i * 9, -i * 32, 4 * Math.sin(i * 2.1)))
  const pts: THREE.Vector3[] = []
  const air: boolean[] = []
  const first: number[] = []
  const lastIdx: number[] = []
  stations.forEach((st, i) => {
    st.g.position.copy(O[i])
    scene.add(st.g)
    first[i] = pts.length
    st.way.forEach((w) => {
      pts.push(new V(w[0], w[1], w[2]).add(O[i]))
      air.push(!!w[3])
    })
    lastIdx[i] = pts.length - 1
    if (i < N - 1) {
      const A = pts[pts.length - 1]
      const nx = stations[i + 1].way[0]
      const B = new V(nx[0], nx[1], nx[2]).add(O[i + 1])
      const add = (p: THREE.Vector3) => (pts.push(p), air.push(false))
      // leave by curling under this island, arrive from above the middle of the next one
      const inA = new V(O[i].x - A.x, 0, O[i].z - A.z).normalize()
      const inB = new V(O[i + 1].x - B.x, 0, O[i + 1].z - B.z).normalize()
      const P1 = A.clone().addScaledVector(inA, 2.5).add(new V(0, -7.5, 0))
      const P2 = B.clone().addScaledVector(inB, 4.2).add(new V(0, 9, 0))
      const mid = P1.clone().lerp(P2, 0.5)
      add(A.clone().addScaledVector(inA, -0.6).add(new V(0, -2.4, 0)))
      add(P1)
      if (st.transit === 'loop') {
        const r = 2
        for (let n = 0; n <= 8; n++) {
          const a = (n / 8) * Math.PI * 2
          add(new V(mid.x + r * Math.sin(a), mid.y - 2 + r * (1 - Math.cos(a)), mid.z + (n / 8 - 0.5) * 1.6))
        }
      } else if (st.transit === 'helix') {
        for (let n = 0; n <= 10; n++) {
          const a = (n / 10) * Math.PI * 4
          add(new V(mid.x + Math.cos(a) * 1.8, lerp(P1.y - 1, P2.y + 1, n / 10), mid.z + Math.sin(a) * 1.8))
        }
      } else add(mid.clone().add(new V(i % 2 ? 2 : -2, 0, i % 2 ? -1.5 : 1.5)))
      add(P2)
      add(B.clone().addScaledVector(inB, 0.9).add(new V(0, 3.2, 0)))
    }
  })
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  const DIV = pts.length * 40
  curve.arcLengthDivisions = DIV
  const lens = curve.getLengths(DIV)
  const uOf = (idx: number) => lens[Math.round((idx / (pts.length - 1)) * DIV)] / lens[DIV]
  const U = stations.map((st, i) => {
    const u0 = uOf(first[i])
    const u1 = uOf(lastIdx[i])
    st.frac = st.way.map((_, j) => (uOf(first[i] + j) - u0) / (u1 - u0 || 1))
    return { u0, u1, u2: i < N - 1 ? uOf(first[i + 1]) : u1 }
  })

  // wire: one tube per unbroken run; it turns paper-coloured for the dark last chapter
  const wireInk = M(P.ink, 0.45)
  const wirePaper = M(P.paper, 0.45)
  const flip = first[N - 1] - 2
  const key = (j: number) => (air[j] ? 0 : j >= flip ? 2 : 1)
  for (let j = 1; j < pts.length; ) {
    const kk = key(j)
    let e = j
    while (e + 1 < pts.length && key(e + 1) === kk) e++
    if (kk) {
      const seg = (e - j + 1) * 12
      const sub = Array.from({ length: seg + 1 }, (_, n) => curve.getPoint((j - 1 + ((e - j + 1) * n) / seg) / (pts.length - 1)))
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), seg, 0.075, 7), kk === 2 ? wirePaper : wireInk)
      tube.castShadow = true
      scene.add(tube)
      await tick()
    }
    j = e + 1
  }

  // ── the bead ──
  const beadMat = new THREE.MeshPhysicalMaterial({ roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 })
  beadMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 q = vObj * 4.2;
        float n = sin(q.x * 1.7 + sin(q.y * 2.3 + q.z * 1.1) * 1.8) * 0.5 + 0.5;
        float m = sin(q.y * 2.1 - q.z * 1.4 + n * 3.0) * 0.5 + 0.5;
        vec3 sw = mix(vec3(1.0, 0.09, 0.035), vec3(1.0, 0.5, 0.03), smoothstep(0.4, 0.62, n));
        sw = mix(sw, vec3(1.0, 0.9, 0.72), smoothstep(0.74, 0.8, m));
        diffuseColor.rgb = sw;`,
      )
  }
  const bead = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 48, 32), beadMat)
  bead.castShadow = true
  scene.add(bead)

  // ── bookkeeping shared with stations ──
  const synced: Record<string, number> = {}
  const pokes: { o: THREE.Object3D; i: number; y0: number; y: number; v: number }[] = []
  const ctx: Ctx = {
    cam: camera.position,
    ball: new V(),
    ptr: new V(),
    ptrOn: false,
    time: 0,
    dt: 0,
    squash: 1,
    sync(kind, n) {
      if (synced[kind] !== n) opts.onSync(kind, (synced[kind] = n))
    },
  }
  stations.forEach((st, i) => st.pokes?.forEach((o) => pokes.push({ o, i, y0: o.position.y, y: 0, v: 0 })))

  let pinned = stations.map(() => 0.66)
  let free = stations.map(() => 0.5) // phones: share of the screen above each text panel
  const cam = { pos: new V(), look: new V(), ox: 0, oy: 0, init: false }
  const tmp = new V()
  const tmp2 = new V()
  const prev = new V()
  const axis = new V()
  const ray = new THREE.Raycaster()
  const plane = new THREE.Plane()
  const ndc = new THREE.Vector2()
  let tapped = false

  function resize(w = W, h = H) {
    W = w
    H = h
    dpr = dprFor()
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    camera.aspect = W / H
  }
  resize()

  const view = { az: 0, pol: 0, dist: 0, f: new V(), ox: 0, oy: 0 }
  const viewB = { az: 0, pol: 0, dist: 0, f: new V(), ox: 0, oy: 0 }
  function viewOf(j: number, k: number, out: typeof view) {
    const st = stations[j]
    const sm = stacked()
    // the scene gets roughly half the screen: the right/left half in the side layout, the part above the words when stacked
    const region = sm ? Math.min(W, H * free[j] * 0.86) : Math.min(W * 0.46, H)
    out.dist = (st.R * (st.fit ?? 1)) / (Math.tan((FOV * Math.PI) / 360) * (region / H))
    out.az = st.az + (st.drift ?? 0) * (k - 0.5)
    out.pol = (st.pol * Math.PI) / 180
    out.f.copy(O[j])
    out.f.y += st.fy
    const side = chapters[j].side
    out.ox = sm ? 0 : side === 0 ? 0.2 : side * 0.225
    out.oy = sm ? 0.5 - free[j] / 2 - (side === 0 ? 0.1 : 0.03) : side === 0 ? -0.06 : 0
  }

  // adaptive quality: drop resolution, then shadows, if frames run long
  let slow = 0
  let frames = 0
  function watch(dt: number) {
    if (++frames < 40) return
    slow = dt > 1 / 42 ? slow + 1 : Math.max(0, slow - 0.25)
    if (slow > 45) {
      slow = 0
      if (dpr > 1) {
        scale *= 0.75
        resize()
      } else if (sunLight.castShadow) sunLight.castShadow = false
    }
  }

  // things you can open: each station lists objects and the #card they lead to
  function pick(px: number, py: number) {
    let best = ''
    let bd = 1
    stations.forEach((sj) => {
      if (!sj.g.visible) return
      for (const h of sj.hits ?? []) {
        if (h.o.parent!.scale.x < 0.5) continue // not popped up yet
        h.o.getWorldPosition(tmp2).project(camera)
        const d = Math.hypot((tmp2.x * 0.5 + 0.5) * W - px, (-tmp2.y * 0.5 + 0.5) * H - py) / Math.max(34, h.r * Math.min(W, H))
        if (d < bd) {
          bd = d
          best = h.href
        }
      }
    })
    return best
  }
  let hover = ''

  /** lx, ly: where the viewer is looking from, -1..1 (cursor, or device tilt). orbit: extra swing in radians from a sideways drag. */
  function frame(s: number, time: number, dt: number, px: number, py: number, ptrActive: boolean, lx: number, ly: number, orbit: number) {
    watch(dt)
    const i = Math.min(N - 1, Math.floor(s))
    const t = s - i
    const T = pinned[i]
    const k = clamp(t / T)
    const w = i < N - 1 ? clamp((t - T) / (1 - T)) : 0
    const st = stations[i]

    // bead on the wire
    prev.copy(bead.position)
    const f = st.pace ? st.pace(k) : k
    curve.getPointAt(w > 0 ? lerp(U[i].u1, U[i].u2, w * w * (3 - 2 * w)) : lerp(U[i].u0, U[i].u1, f), ctx.ball)
    if (w === 0 && st.ballAt?.(k, tmp)) ctx.ball.copy(tmp).add(O[i])
    bead.position.copy(ctx.ball)
    tmp.subVectors(ctx.ball, prev)
    const moved = tmp.length()
    if (moved > 1e-5 && moved < 5) {
      axis.set(tmp.z, 0, -tmp.x)
      if (axis.lengthSq() > 1e-10) bead.rotateOnWorldAxis(axis.normalize(), moved / BALL_R)
    }

    // camera: hold each station's framing while pinned, glide to the next while the bead travels
    viewOf(i, k, view)
    let e = 0
    if (w > 0) {
      e = smooth(0, 1, w)
      viewOf(i + 1, 0, viewB)
      view.az = lerp(view.az, viewB.az, e)
      view.pol = lerp(view.pol, viewB.pol, e)
      view.dist = lerp(view.dist, viewB.dist, e) * (1 + 0.22 * Math.sin(Math.PI * e))
      view.f.lerp(viewB.f, e)
      view.ox = lerp(view.ox, viewB.ox, e)
      view.oy = lerp(view.oy, viewB.oy, e)
    }
    view.f.lerp(ctx.ball, 0.2 + 0.5 * Math.sin(Math.PI * e))
    const nx = (px / W) * 2 - 1
    const ny = (py / H) * 2 - 1
    const az = view.az + lx * 0.07 + orbit
    const pol = clamp(view.pol - ly * 0.04, 0.2, 1.5)
    tmp.set(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az)).multiplyScalar(view.dist).add(view.f)
    const a = cam.init ? 1 - Math.exp(-dt * 5.5) : 1
    cam.pos.lerp(tmp, a)
    cam.look.lerp(view.f, a)
    cam.ox = lerp(cam.ox, view.ox, a)
    cam.oy = lerp(cam.oy, view.oy, a)
    cam.init = true
    camera.position.copy(cam.pos)
    camera.lookAt(cam.look)
    camera.setViewOffset(W, H, -cam.ox * W, cam.oy * H, W, H)
    camera.updateMatrixWorld()
    sunLight.position.copy(cam.look).add(tmp2.set(7, 15, 6))
    sunLight.target.position.copy(cam.look)

    // pointer in world space, on a plane facing the camera through the focus point
    ndc.set(nx, -ny)
    ray.setFromCamera(ndc, camera)
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp), cam.look)
    ctx.ptrOn = (ptrActive || tapped) && !!ray.ray.intersectPlane(plane, ctx.ptr)
    ctx.time = time
    ctx.dt = dt
    ctx.squash = 1

    stations.forEach((sj, j) => {
      const vis = j === i || (j === i + 1 && w > 0) // only the current station, plus the next while travelling to it
      sj.g.visible = vis
      if (!vis) return
      const kj = j < i ? 1 : j > i ? 0 : k
      sj.update(kj, sj.pace ? sj.pace(kj) : kj, ctx)
    })
    const q = ctx.squash
    bead.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q))

    // anything pokeable hops when the cursor (or a tap) brushes it
    const reach = tapped ? 90 : 62
    for (const p of pokes) {
      if (!stations[p.i].g.visible) continue
      if ((ptrActive || tapped) && p.y === 0) {
        p.o.getWorldPosition(tmp).project(camera)
        if (Math.hypot((tmp.x * 0.5 + 0.5) * W - px, (-tmp.y * 0.5 + 0.5) * H - py) < reach) p.v = 6
      }
      if (p.y > 0 || p.v > 0) {
        p.v -= 24 * dt
        p.y = Math.max(0, p.y + p.v * dt)
        if (p.y === 0) p.v = 0
        p.o.position.y = p.y0 + p.y
        p.o.rotation.z = Math.sin(p.y * 4) * 0.22
      }
    }
    tapped = false
    hover = ptrActive || hover ? pick(px, py) : ''
    renderer.render(scene, camera)
  }

  // warm every shader before the curtain lifts, so the first scroll never hitches
  camera.position.set(0, 0, 50)
  await renderer.compileAsync(scene, camera)
  // then draw each station once into a tiny off-screen target, so its geometry and textures are already
  // on the GPU when the bead arrives (otherwise the first frame of every chapter hitches)
  const warmRT = new THREE.WebGLRenderTarget(8, 8)
  renderer.setRenderTarget(warmRT)
  for (let j = 0; j < N; j++) {
    stations.forEach((sj, k) => (sj.g.visible = k === j))
    viewOf(j, 0.5, view)
    camera.position.set(0, 0.5, 1).normalize().multiplyScalar(view.dist).add(view.f)
    camera.lookAt(view.f)
    sunLight.position.copy(view.f).add(tmp2.set(7, 15, 6))
    sunLight.target.position.copy(view.f)
    sunLight.target.updateMatrixWorld()
    renderer.render(scene, camera)
    await tick()
  }
  renderer.setRenderTarget(null)
  warmRT.dispose()

  return {
    frame,
    resize,
    pick,
    hover: () => hover,
    layout: (p: number[], f: number[]) => ((pinned = p), (free = f)),
    tap: () => (tapped = true),
    /** every toy on screen jumps (shake) */
    scatter: () => pokes.forEach((p) => stations[p.i].g.visible && (p.v = 5 + Math.random() * 6)),
  }
}
