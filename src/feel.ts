// Touch-device feel: haptic ticks, tilt-to-look and shake. Everything here is optional:
// it is feature-detected, can be switched off in the menu, and never runs under prefers-reduced-motion.
//
// Haptics. Android: navigator.vibrate (needs one tap on the page first). iPhone/iPad Safari has no
// vibration API, but iOS 18+ plays a system tick when a native <input type="checkbox" switch> is toggled
// by a real tap, so every link and button gets an invisible switch label on top that passes the tap on.
// That means iOS can only tick on taps; scroll-driven moments (bead landing, trophy pop) are Android-only.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
export const touch = matchMedia('(pointer: coarse)').matches
const canVibrate = 'vibrate' in navigator
const PATTERN = { tick: 12, tap: 18, thud: 30, pop: [14, 40, 22], open: [12, 30, 12], shake: [30, 40, 30, 40, 50] }
export type Haptic = keyof typeof PATTERN

const store = (k: string, v?: string) => {
  try {
    if (v !== undefined) localStorage.setItem(k, v)
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
let on = store('haptics') !== 'off'
export const hapticsOn = () => on
export const setHaptics = (v: boolean) => store('haptics', (on = v) ? 'on' : 'off')
export const hapticsWork = touch && !reduce

let sw: HTMLLabelElement | undefined
/** inGesture: true when called from a tap handler (lets iOS 18.0 to 26.4 tick from script). */
export function haptic(kind: Haptic = 'tap', inGesture = false) {
  if (!on || !hapticsWork) return
  try {
    if (canVibrate) {
      if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate(PATTERN[kind])
    } else if (inGesture) {
      if (!sw) {
        sw = document.createElement('label')
        sw.setAttribute('aria-hidden', 'true')
        sw.style.cssText = 'position:fixed;left:-100px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'
        sw.innerHTML = '<input type="checkbox" switch tabindex="-1">'
        document.body.append(sw)
      }
      sw.click()
    }
  } catch {
    /* haptics are a nice-to-have */
  }
}

/** Android: a tick on press. iOS: the switch overlay on every link and button. Call once. */
export function wireTaps() {
  if (!hapticsWork) return
  if (canVibrate) {
    addEventListener('pointerdown', (e) => (e.target as Element).closest?.('a,button') && haptic('tick'), { passive: true, capture: true })
    return
  }
  let forwarding = false
  const add = (host: HTMLElement) => {
    if (host.querySelector(':scope > [data-hz]') || host.matches('.grip') || !host.isConnected) return
    const label = document.createElement('label')
    label.dataset.hz = ''
    label.setAttribute('aria-hidden', 'true')
    label.style.cssText = 'position:absolute;inset:0;z-index:1;margin:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    input.tabIndex = -1
    input.style.cssText = 'position:absolute;margin:0;width:1px;height:1px;visibility:hidden'
    input.addEventListener('click', (e) => e.stopPropagation()) // the switch's own click stays here
    // the label's click would toggle the switch, not follow the link, so pass the tap on to the host
    label.addEventListener('click', (e) => {
      e.stopPropagation()
      if (!on) e.preventDefault() // haptics off: no toggle, no tick
      forwarding = true
      try {
        host.click()
      } finally {
        forwarding = false
      }
    })
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
    label.append(input)
    host.append(label)
  }
  const scan = () => document.querySelectorAll<HTMLElement>('a[href],button').forEach(add)
  scan()
  // taps that have no overlay (the 3D scene) fall back to the scripted tick
  addEventListener('click', (e) => !forwarding && !(e.target as Element).closest?.('[data-hz],a,button') && haptic('tick', true), { capture: true })
}

// ── motion sensors ──
type Perm = { requestPermission?: () => Promise<string> }
/** iOS needs a permission prompt from a tap; Android and others just work. */
export const motionNeedsAsk = typeof (globalThis.DeviceOrientationEvent as Perm | undefined)?.requestPermission === 'function'
export const motionExists = touch && !reduce && 'DeviceOrientationEvent' in globalThis

export const tilt = { x: 0, y: 0, on: false }
let listening = false
let onShake = () => {}
export const setOnShake = (fn: () => void) => (onShake = fn)

/** Start listening. Returns false if the user (or the browser) said no; the site works the same without it. */
export async function startMotion() {
  if (!motionExists) return false
  try {
    if (motionNeedsAsk) {
      const a = await (DeviceOrientationEvent as Perm).requestPermission!()
      const b = (await (globalThis.DeviceMotionEvent as Perm | undefined)?.requestPermission?.()) ?? a
      if (a !== 'granted' || b !== 'granted') return false
    }
  } catch {
    return false
  }
  if (listening) return (tilt.on = true)
  listening = tilt.on = true
  let b0: number | null = null
  addEventListener(
    'deviceorientation',
    (e) => {
      if (!tilt.on || e.gamma == null || e.beta == null) return
      b0 ??= e.beta // however the phone is being held when we start is "level"
      const land = Math.abs((screen.orientation?.angle ?? 0) % 180) === 90
      const gx = land ? e.beta : e.gamma
      const gy = land ? e.gamma : e.beta - b0
      tilt.x = Math.max(-1, Math.min(1, gx / 28))
      tilt.y = Math.max(-1, Math.min(1, gy / 28))
    },
    { passive: true },
  )
  // shake: two hard jolts within 0.7 s. Threshold in m/s², tuned loosely: real phones differ, change SHAKE if needed.
  const SHAKE = 16
  let jolt = 0
  let quiet = 0
  addEventListener(
    'devicemotion',
    (e) => {
      const a = e.acceleration
      if (!a || a.x == null) return
      const now = performance.now()
      if (now < quiet || Math.hypot(a.x, a.y ?? 0, a.z ?? 0) < SHAKE) return
      if (now - jolt < 700 && now - jolt > 80) {
        quiet = now + 1200
        onShake()
      }
      jolt = now
    },
    { passive: true },
  )
  return true
}
export const stopTilt = () => ((tilt.on = false), (tilt.x = tilt.y = 0))
