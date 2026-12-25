// Hero particle field: raw WebGL2, no 3D library.
// Particles drift as a nebula, then condense into the "NR" monogram.
// Cursor pushes them aside; scrolling past the hero scatters them.

const VERT = /* glsl */ `#version 300 es
in vec3 aStart;
in vec2 aTarget;
in vec4 aRnd;
uniform float uTime, uMorph, uScroll, uAspect, uSize, uScale;
uniform vec2 uOffset, uMouse;
out vec3 vColor;
out float vAlpha;

const vec3 ROSE = vec3(1.0, 0.56, 0.77);
const vec3 CYAN = vec3(0.56, 0.91, 1.0);
const vec3 GOLD = vec3(1.0, 0.84, 0.54);

void main() {
  float t = uTime;
  vec3 s = aStart;
  s += 0.28 * vec3(
    sin(s.y * 1.7 + t * 0.31 + aRnd.x * 6.28),
    sin(s.z * 1.9 + t * 0.27 + aRnd.y * 6.28),
    cos(s.x * 1.5 + t * 0.23));

  vec3 g = vec3(aTarget * uScale + uOffset, (aRnd.z - 0.5) * 0.12);
  g.xy += 0.012 * vec2(sin(t * 1.3 + aRnd.z * 40.0), cos(t * 1.1 + aRnd.x * 40.0));

  float m = smoothstep(aRnd.w * 0.45, aRnd.w * 0.45 + 0.55, uMorph);
  vec3 p = mix(s, g, m);

  p.xy += (aRnd.xy - 0.5) * uScroll * 3.2;
  p.z += uScroll * aRnd.z * 1.6;

  vec2 d = p.xy - uMouse;
  float f = exp(-dot(d, d) * 7.0);
  p.xy += normalize(d + 1e-4) * f * 0.32;
  p.z += f * 0.5;

  p.z = min(p.z, 2.2);
  float k = 3.0 / (3.0 - p.z);
  gl_Position = vec4(p.x * k / uAspect, p.y * k, 0.0, 1.0);
  gl_PointSize = (1.0 + aRnd.w * 2.4) * uSize * k * (1.0 + f * 1.5);

  vColor = mix(ROSE, CYAN, clamp(aRnd.x * 0.8 + p.y * 0.35 + 0.1, 0.0, 1.0));
  vColor = mix(vColor, GOLD, step(0.965, aRnd.y) * (0.6 + 0.4 * sin(t * 3.0 + aRnd.z * 50.0)));
  vAlpha = (0.32 + 0.68 * m) * (1.0 - uScroll * 0.85);
}`

const FRAG = /* glsl */ `#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
out vec4 o;
void main() {
  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)) * vAlpha;
  o = vec4(vColor * a, a);
}`

export type Field = { setScroll(v: number): void; destroy(): void }

function sampleGlyph(count: number): Float32Array {
  const W = 560, H = 340
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '400 300px "Fraunces Variable", Georgia, serif'
  ctx.fillText('NR', W / 2, H / 2 + 14)
  const px = ctx.getImageData(0, 0, W, H).data
  const filled: number[] = []
  for (let i = 0; i < W * H; i++) if (px[i * 4 + 3] > 128) filled.push(i)
  const out = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    const j = filled[(Math.random() * filled.length) | 0] ?? 0
    // map to world units: glyph box is 1.65 wide x 1 tall, centered
    out[i * 2] = ((j % W) / W - 0.5) * 1.65
    out[i * 2 + 1] = -(((j / W) | 0) / H - 0.5)
  }
  return out
}

export async function startField(canvas: HTMLCanvasElement, lowPower: boolean): Promise<Field | null> {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, powerPreference: lowPower ? 'low-power' : 'high-performance' })
  if (!gl) return null

  await document.fonts.load('400 300px "Fraunces Variable"').catch(() => {})
  const N = lowPower ? 5000 : 14000
  const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75)

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)

  const start = new Float32Array(N * 3)
  const rnd = new Float32Array(N * 4)
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.6 + Math.pow(Math.random(), 0.6) * 2.4
    start[i * 3] = Math.cos(a) * r * 1.4
    start[i * 3 + 1] = Math.sin(a) * r * 0.7
    start[i * 3 + 2] = (Math.random() - 0.5) * 1.6
    for (let k = 0; k < 4; k++) rnd[i * 4 + k] = Math.random()
  }
  const attr = (name: string, data: Float32Array, size: number) => {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
  }
  attr('aStart', start, 3)
  attr('aTarget', sampleGlyph(N), 2)
  attr('aRnd', rnd, 4)

  const u = (n: string) => gl.getUniformLocation(prog, n)
  const U = { time: u('uTime'), morph: u('uMorph'), scroll: u('uScroll'), aspect: u('uAspect'), size: u('uSize'), scale: u('uScale'), offset: u('uOffset'), mouse: u('uMouse') }

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.clearColor(0, 0, 0, 0)

  let aspect = 1, scroll = 0
  const mouse = { x: 9, y: 9, tx: 9, ty: 9 }

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    aspect = w / h
    const wide = aspect > 1.1
    // where the monogram sits: right half on wide screens, upper area on phones
    const scale = wide ? Math.min(1.25, aspect * 0.62) : Math.min(1.0, (aspect * 1.85) / 1.65)
    gl.uniform1f(U.aspect, aspect)
    gl.uniform1f(U.scale, scale)
    gl.uniform2f(U.offset, wide ? aspect * 0.45 : 0, wide ? 0.05 : 0.42)
    gl.uniform1f(U.size, dpr * Math.max(0.8, h / 900))
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    mouse.tx = (((e.clientX - r.left) / r.width) * 2 - 1) * aspect
    mouse.ty = -(((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const onLeave = () => { mouse.tx = mouse.ty = 9 }
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)

  let raf = 0, visible = true, last = performance.now(), t = 0, morph = 0
  const frame = (now: number) => {
    raf = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    t += dt
    morph = Math.min(1, morph + dt / 2.6)
    const eased = 1 - Math.pow(1 - morph, 3)
    mouse.x += (mouse.tx - mouse.x) * 0.12
    mouse.y += (mouse.ty - mouse.y) * 0.12
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(U.time, t)
    gl.uniform1f(U.morph, eased)
    gl.uniform1f(U.scroll, scroll)
    gl.uniform2f(U.mouse, mouse.x, mouse.y)
    gl.drawArrays(gl.POINTS, 0, N)
    loop()
  }
  const loop = () => {
    if (!raf && visible && !document.hidden) {
      raf = requestAnimationFrame(frame)
    }
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); loop() })
  io.observe(canvas)
  const onVis = () => { last = performance.now(); loop() }
  document.addEventListener('visibilitychange', onVis)
  loop()

  return {
    setScroll(v) { scroll = v },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
