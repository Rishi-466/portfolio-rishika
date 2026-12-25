import './styles.css'
import { chapters } from './chapters'
import { haptic, wireTaps, touch, hapticsOn, setHaptics, hapticsWork, tilt, startMotion, stopTilt, motionExists, setOnShake } from './feel'

const html = document.documentElement
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!
const $$ = <T extends HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)]
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

// Copy-email button: works in both the ride and the static page.
const copyBtn = $<HTMLButtonElement>('#copy-mail')
copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.mail!)
    copyBtn.firstChild!.textContent = 'Copied'
  } catch {
    location.href = 'mailto:' + copyBtn.dataset.mail
  }
  setTimeout(() => (copyBtn.firstChild!.textContent = 'Copy email'), 1600)
})

// ── story cards and the menu: native dialogs, opened by their #id so every card has a link ──
const dialogs = $$<HTMLDialogElement>('dialog')
const cards = dialogs.filter((d) => d.classList.contains('card'))
const anyOpen = () => dialogs.some((d) => d.open)
let onDialog = (_open: boolean) => {} // the ride pauses itself behind an open dialog

function shut(d: HTMLDialogElement) {
  if (!d.open || d.classList.contains('out')) return
  if (reduce || !d.classList.contains('card')) return d.close()
  d.classList.add('out')
  setTimeout(() => {
    d.classList.remove('out')
    d.close()
  }, 400)
}
function route() {
  const d = document.getElementById(location.hash.slice(1))
  if (!(d instanceof HTMLDialogElement) || d.open) return null
  const was = cards.find((c) => c.open)
  dialogs.forEach((c) => c.open && c.close())
  d.classList.toggle('along', !!was)
  if (was) d.style.setProperty('--dir', cards.indexOf(d) > cards.indexOf(was) ? '1' : '-1')
  d.showModal()
  d.querySelector('.card-in')?.scrollTo(0, 0)
  haptic('open')
  onDialog(true)
  return d
}
dialogs.forEach((d) => {
  d.addEventListener('cancel', (e) => {
    e.preventDefault() // Esc: let the print fall instead of vanishing
    shut(d)
  })
  d.addEventListener('click', (e) => {
    if (e.target === d || (e.target as Element).closest('.x')) shut(d) // backdrop or the close button
  })
  d.addEventListener('close', () => {
    if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search)
    if (!anyOpen()) onDialog(false)
  })
})
addEventListener('hashchange', route)
const menu = $<HTMLDialogElement>('#menu')
$$('.bar-mid, .feel-btn').forEach((b) =>
  b.addEventListener('click', () => {
    menu.showModal()
    onDialog(true)
  }),
)
const randomWin = () => {
  const wins = cards.filter((c) => c.id.startsWith('win-') && !c.open)
  location.hash = wins[Math.floor(Math.random() * wins.length)].id
}

// ── feel settings ──
wireTaps()
const togH = $<HTMLButtonElement>('#tog-haptics')
const togT = $<HTMLButtonElement>('#tog-tilt')
togH.hidden = !hapticsWork
togH.setAttribute('aria-pressed', String(hapticsOn()))
togH.addEventListener('click', () => {
  setHaptics(!hapticsOn())
  togH.setAttribute('aria-pressed', String(hapticsOn()))
  haptic('tap', true)
})
togT.hidden = !motionExists
togT.addEventListener('click', async () => {
  const want = !tilt.on
  const ok = want ? await startMotion() : (stopTilt(), false)
  togT.setAttribute('aria-pressed', String(ok))
  if (want && !ok) togT.textContent = 'Tilt is blocked on this device'
})

if (html.classList.contains('go')) ride().catch(fallBack)
else {
  route()
  $$('.shake-btn').forEach((b) => b.addEventListener('click', randomWin))
}

function fallBack(err: unknown) {
  console.warn('3D ride unavailable, showing the static page.', err)
  html.className = 'still'
  onDialog = () => {}
  route()
}

async function ride() {
  const N = chapters.length
  const sections = $$('.ch')
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const stackedMq = matchMedia('(max-width: 600px), (max-width: 1100px) and (orientation: portrait)')
  const phoneMq = matchMedia('(max-width: 600px)')
  html.classList.toggle('touch', touch)
  history.scrollRestoration = 'manual'
  scrollTo(0, 0)
  sections.forEach((s) => s.querySelectorAll<HTMLElement>('.rv').forEach((el, i) => el.style.setProperty('--d', String(i))))

  // ── loader: a counter that eases toward real milestones ──
  const loader = $('#loader')
  const loaderN = $('#loader-n')
  const loaderBead = $('#loader-bead')
  const wire = loaderBead.parentElement!
  const wireW = wire.clientWidth
  let target = 12
  let shown = 0
  let loaded = false
  const loadTick = () => {
    shown = Math.min(target, shown + Math.max(0.35, (target - shown) * 0.09))
    loaderN.textContent = String(Math.round(shown))
    wire.style.setProperty('--p', String(shown / 100))
    loaderBead.style.transform = `translateX(${(shown / 100) * wireW}px) rotate(${shown * 14}deg)`
    if (shown < 100) requestAnimationFrame(loadTick)
    else loaded = true
  }
  loadTick()

  // ── layout. Touch screens: heights come from svh/lvh, which do not change when the browser toolbar slides,
  // so scrolling never triggers a re-measure or a canvas resize. ──
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none'
  document.body.append(probe)
  const unit = (u: string) => ((probe.style.height = '100' + u), probe.offsetHeight || innerHeight)
  let vw = innerWidth
  let vh = innerHeight // the height the words are laid out against
  let ch = innerHeight // canvas height
  let tops: number[] = []
  let heights: number[] = []
  let pinned: number[] = [] // share of each chapter spent pinned (the rest is travel to the next)
  let free: number[] = [] // stacked layouts: share of the canvas left above each chapter's words
  let railH = 0
  let barW = 0
  const panels = sections.map((s) => s.querySelector<HTMLElement>('.panel')!)
  const railEl = $('.rail')
  const barWire = $('.bar-wire')
  const measure = () => {
    vw = innerWidth
    vh = touch ? unit('svh') : innerHeight
    ch = touch ? unit('lvh') : innerHeight
    tops = sections.map((s) => s.offsetTop)
    heights = sections.map((s) => s.offsetHeight)
    pinned = heights.map((h) => clamp((h - vh) / h, 0.2, 0.95))
    const stacked = stackedMq.matches
    const up = html.classList.contains('sheet-up')
    free = panels.map((p) => {
      if (!stacked) return 0.5
      if (phoneMq.matches && !up) p.classList.toggle('clip', p.scrollHeight > p.clientHeight + 8)
      return clamp((vh - (parseFloat(getComputedStyle(p).bottom) || 0) - p.offsetHeight) / ch, 0.3, 1)
    })
    free[0] = Math.max(free[0], 0.62) // the hero toy is framed for the bare first screen, before its words slide in
    railH = railEl.clientHeight
    barW = barWire.clientWidth
  }
  measure()

  // smooth wheel scrolling for mice only: touch screens keep the browser's own scrolling, untouched
  const lenis = touch ? null : new (await import('lenis')).default({ lerp: 0.11, wheelMultiplier: 0.9 })
  const go = (y: number, long = false) =>
    lenis ? lenis.scrollTo(y, { duration: long ? 1.6 : 1.1 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
  const jump = (i: number) => go(i <= 0 ? 0 : tops[i] + (heights[i] - vh) * 0.45, true)
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a) return
    const i = sections.findIndex((s) => '#' + s.id === a.getAttribute('href'))
    if (i < 0) return
    e.preventDefault()
    if (menu.open) menu.close()
    jump(i)
    sections[i].querySelector<HTMLElement>('h1,h2')?.setAttribute('tabindex', '-1')
    sections[i].querySelector<HTMLElement>('h1,h2')?.focus({ preventScroll: true })
  })

  // ── pointer: custom cursor, magnetic buttons, sideways drag to swing the scene ──
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, moved: 0 }
  const cursor = $('.cursor')
  let orbit = 0
  let drag: { id: number; x: number; o: number } | null = null
  addEventListener(
    'pointermove',
    (e) => {
      if (drag?.id === e.pointerId) return void (orbit = clamp(drag.o + ((e.clientX - drag.x) / vw) * -2.4, -1.1, 1.1))
      if (e.pointerType === 'touch') return
      ptr.x = e.clientX
      ptr.y = e.clientY
      ptr.moved = performance.now()
      if (fine) cursor.classList.toggle('big', !!(e.target as Element).closest?.('a,button'))
    },
    { passive: true },
  )
  addEventListener(
    'pointerdown',
    (e) => {
      ptr.x = e.clientX
      ptr.y = e.clientY
      ptr.moved = performance.now()
      if (anyOpen()) return
      world?.tap()
      if (e.pointerType !== 'mouse' && !(e.target as Element).closest?.('a,button,.wins')) drag = { id: e.pointerId, x: e.clientX, o: orbit }
    },
    { passive: true },
  )
  const drop = (e: PointerEvent) => drag?.id === e.pointerId && (drag = null)
  addEventListener('pointerup', drop, { passive: true })
  addEventListener('pointercancel', drop, { passive: true })
  if (fine)
    $$('.mag').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px, ${(e.clientY - r.top - r.height / 2) * 0.4}px)`
      })
      el.addEventListener('pointerleave', () => (el.style.transform = ''))
    })

  // ── DOM that follows the ride ──
  const lists: Record<string, HTMLElement[]> = {}
  $$('[data-sync]').forEach((el) => (lists[el.dataset.sync!] ??= []).push(el))
  const strip = $('.wins')
  const onSync = (kind: string, n: number) => {
    lists[kind]?.forEach((el, k) => el.classList.toggle('lit', k < n))
    if (!started || anyOpen()) return
    haptic(kind === 'win' ? 'pop' : 'tick') // a trophy pops, a bead lands
    // phones: the strip of prints follows the bead
    if (kind === 'win' && n && phoneMq.matches) strip.scrollTo({ left: lists.win[n - 1].offsetLeft - 18, behavior: 'smooth' })
  }

  const name = $('.name')
  const nameChars = $$('.name .c')
  let charBox: { x: number; y: number }[] = []
  const railBead = $('.rail-bead')
  const railLinks = $$('.rail a')
  const menuLinks = $$('.menu ol a')
  const ticker = $('.ticker')
  const wipe = $('.wipe')
  const barN = $('.bar-n')
  const barL = $('.bar-l')
  const barBead = $('.bar-wire i')
  const [barPrev, barNext] = $$<HTMLButtonElement>('.bar-b')
  const grips = $$<HTMLButtonElement>('.grip')
  let tickFor = -1
  let lastWipe = ''
  let cur = -1
  let near = 0

  // ── phone sheet: drag or tap the grip to open the chapter's words fully ──
  const sheet = (up: boolean) => {
    if (up === html.classList.contains('sheet-up')) return
    html.classList.toggle('sheet-up', up)
    grips.forEach((g) => g.setAttribute('aria-expanded', String(up)))
    if (!up) panels.forEach((p) => p.scrollTo(0, 0))
    haptic('tick', true)
  }
  grips.forEach((g) => {
    let y0: number | null = null
    let dy = 0
    g.addEventListener('pointerdown', (e) => {
      y0 = e.clientY
      dy = 0
      try {
        g.setPointerCapture(e.pointerId)
      } catch {
        /* synthetic pointers cannot be captured */
      }
    })
    g.addEventListener('pointermove', (e) => {
      if (y0 === null) return
      dy = e.clientY - y0
      const up = html.classList.contains('sheet-up')
      g.parentElement!.style.setProperty('--drag', clamp(dy, up ? 0 : -70, up ? 140 : 0) + 'px')
    })
    const end = () => {
      if (y0 === null) return
      y0 = null
      g.parentElement!.style.removeProperty('--drag')
      const up = html.classList.contains('sheet-up')
      sheet(Math.abs(dy) < 8 ? !up : dy < 0) // a tap toggles, a drag goes where it was dragged
    }
    g.addEventListener('pointerup', end)
    g.addEventListener('pointercancel', end)
    g.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), sheet(!html.classList.contains('sheet-up'))))
  })
  barPrev.addEventListener('click', () => jump(near - 1))
  barNext.addEventListener('click', () => jump(near + 1))

  // ── the 3D world loads after first paint ──
  let world: Awaited<ReturnType<typeof import('./world').createWorld>> | undefined
  const fontsReady = Promise.all([
    document.fonts.load('800 64px Bricolage'),
    document.fonts.load('500 20px "DM Mono"'),
  ]).catch(() => {})
  const mod = import('./world')
  await fontsReady
  target = 35
  const { createWorld } = await mod
  target = 70
  await new Promise((r) => setTimeout(r, 30)) // let the counter paint before the scene builds
  world = await createWorld($<HTMLCanvasElement>('#gl'), { onSync })
  measure() // again, now that the fonts are in
  world.resize(vw, ch)
  world.layout(pinned, free)
  target = 100

  const measureChars = () =>
    (charBox = nameChars.map((c) => {
      const r = c.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollY * 0.5 }
    }))
  const relayout = () => {
    measure()
    world!.resize(vw, ch)
    world!.layout(pinned, free)
    measureChars()
  }
  addEventListener('resize', () => {
    // a phone's toolbar sliding in or out fires resize too; nothing we lay out against has changed then
    if (touch && innerWidth === vw && unit('svh') === vh) return
    relayout()
  })

  // dialogs: the ride holds still behind an open card
  let paused = false
  onDialog = (open) => {
    paused = open
    open ? lenis?.stop() : lenis?.start()
  }
  const shake = () => {
    haptic('shake')
    world!.scatter()
    if (chapters[near].id === 'wins' && !anyOpen()) randomWin()
  }
  setOnShake(shake)
  $$('.shake-btn').forEach((b) =>
    b.addEventListener('click', () => {
      if (menu.open) menu.close()
      world!.scatter()
      if (b.closest('.hint')) randomWin()
    }),
  )
  // Android needs no permission for tilt and shake; iOS asks when "Tilt to look around" is switched on in the menu
  if (touch && !reduce && !('requestPermission' in (globalThis.DeviceOrientationEvent ?? {})))
    startMotion().then((ok) => togT.setAttribute('aria-pressed', String(ok)))
  // clicking a trophy's print or a project's contraption opens its card
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a,button,dialog,label,.wins')) return
    const r = stackedMq.matches || !fine ? panels[near].getBoundingClientRect() : null
    if (r && e.clientY > r.top && e.clientX > r.left && e.clientX < r.right && e.clientY < r.bottom) return
    const h = world!.pick(e.clientX, e.clientY)
    if (h) location.hash = h
  })

  let last = performance.now()
  let started = false
  let lookX = 0
  let lookY = 0
  let wasHover = ''
  let sheetFor = -1
  const frame = (now: number) => {
    requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    lenis?.raf(now)

    if (loaded && !started) {
      started = true
      loader.classList.add('done')
      setTimeout(() => {
        html.classList.remove('loading')
        measureChars()
        const d = route() // a link straight to a card: go to its chapter, then hang the print
        const k = d ? chapters.findIndex((c) => c.id === d.dataset.ch) : -1
        if (k > 0) scrollTo(0, tops[k] + heights[k] * pinned[k] * 0.96)
      }, 560)
      setTimeout(() => loader.remove(), 1700)
    }
    if (paused) return

    // scroll → s: chapter index + progress through it
    const y = scrollY
    let i = 0
    while (i < N - 1 && y >= tops[i + 1]) i++
    const t = clamp((y - tops[i]) / heights[i])
    const s = i + t

    // page colour: the next chapter's colour rises from the bottom while the bead travels down to it
    const w = i < N - 1 ? smooth(pinned[i], 1, t) : 0
    const wp = `translate3d(0,${(101 - w * 101).toFixed(2)}%,0) rotate(-4deg)`
    if (wp !== lastWipe) wipe.style.transform = lastWipe = wp
    near = w > 0.5 ? i + 1 : i

    const top = y < vh * 0.12
    if (top !== html.classList.contains('at-top')) html.classList.toggle('at-top', top)
    sections.forEach((el, k) => {
      // the hero's words wait for the first scroll: the first screen is only the name and the toy
      const on = started && s > k - 0.09 && s < k + pinned[k] + 0.05 && (k > 0 || !top)
      if (on !== el.classList.contains('on')) el.classList.toggle('on', on)
    })
    if (near !== cur) {
      if (cur >= 0 && started) haptic('thud') // the bead has reached the next station
      cur = near
      html.style.setProperty('--a', chapters[i].bg)
      html.style.setProperty('--b', chapters[Math.min(N - 1, i + 1)].bg)
      html.classList.toggle('dark', !!chapters[near].dark)
      railLinks.forEach((l, k) => l.classList.toggle('cur', k === near && near > 0))
      menuLinks.forEach((l, k) => (k === near ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')))
      barN.textContent = `${String(near + 1).padStart(2, '0')} / ${N}`
      barL.textContent = chapters[near].label
      barPrev.disabled = near === 0
      barNext.disabled = near === N - 1
    } else if (html.style.getPropertyValue('--a') !== chapters[i].bg) {
      html.style.setProperty('--a', chapters[i].bg)
      html.style.setProperty('--b', chapters[Math.min(N - 1, i + 1)].bg)
    }
    if (sheetFor !== near) {
      sheetFor = near
      sheet(false) // each chapter starts with its sheet at rest
    }
    const prog = clamp(s / (N - 1 + pinned[N - 1]))
    if (railH) railBead.style.transform = `translateY(${prog * (railH - 12)}px)`
    if (barW) barBead.style.transform = `translateX(${prog * barW}px)`

    // between chapters the next chapter's name sweeps across behind the wire
    const wl = i < N - 1 ? clamp((t - pinned[i]) / (1 - pinned[i])) : 0
    if (wl > 0 && wl < 1) {
      if (tickFor !== i) {
        tickFor = i
        ticker.textContent = (chapters[i + 1].label + ' \u2014 ').repeat(3)
        ticker.classList.toggle('to-dark', !!chapters[i + 1].dark)
      }
      ticker.style.opacity = String(Math.min(1, Math.sin(Math.PI * wl) * 1.6))
      ticker.style.transform = `translate3d(${(0.55 - wl * 1.5) * vw}px, -50%, 0)`
    } else if (ticker.style.opacity !== '0') ticker.style.opacity = '0'

    // hero name: drifts up and away; letters squeeze away from the cursor
    if (s < 1) {
      name.style.visibility = ''
      name.style.transform = `translateY(${-y * 0.5}px)`
      name.style.opacity = String(1 - smooth(0.3, 0.75, s))
      if (fine && started && charBox.length) {
        const live = now - ptr.moved < 1500
        nameChars.forEach((c, k) => {
          const d = Math.hypot(ptr.x - charBox[k].x, ptr.y + y * 0.5 - charBox[k].y)
          const f = live ? clamp(1 - d / (vw * 0.2)) : 0
          const wg = 800 - Math.round(f * 14) * 40 // stepped, so a letter re-shapes a few times, not every frame
          if (c.dataset.wg !== String(wg)) {
            c.dataset.wg = String(wg)
            c.style.setProperty('--wg', String(wg))
            c.style.setProperty('--wd', String(Math.round(100 - 25 * f)))
          }
        })
      }
    } else if (name.style.visibility !== 'hidden') name.style.visibility = 'hidden'

    // where the viewer is looking from: the cursor, or the way the device is tilted
    const tx = fine ? (ptr.x / vw) * 2 - 1 : tilt.x
    const ty = fine ? (ptr.y / ch) * 2 - 1 : tilt.y
    lookX += (tx - lookX) * Math.min(1, dt * 6)
    lookY += (ty - lookY) * Math.min(1, dt * 6)
    if (!drag) orbit *= Math.exp(-dt * 3.5) // let go and the scene swings back
    if (fine) {
      ptr.cx += (ptr.x - ptr.cx) * 0.25
      ptr.cy += (ptr.y - ptr.cy) * 0.25
      cursor.style.transform = `translate(${ptr.cx}px, ${ptr.cy}px)`
    }

    world!.frame(s, now / 1000, dt, ptr.x, ptr.y, fine && now - ptr.moved < 250, lookX, lookY, orbit)
    const hv = fine ? world!.hover() : ''
    if (hv !== wasHover) {
      wasHover = hv
      html.classList.toggle('can-click', !!hv)
      cursor.classList.toggle('big', !!hv)
    }
  }
  requestAnimationFrame(frame)
  // dev only, for screenshots: __go(2.4) freezes user scrolling and jumps to chapter 2, 40% through
  if (import.meta.env.DEV)
    (window as any).__go = (s: number) => {
      lenis?.stop()
      scrollTo(0, tops[Math.floor(s)] + heights[Math.floor(s)] * (s % 1))
    }
}
