import './styles.css'
import Lenis from 'lenis'
import { chapters } from './chapters'

const html = document.documentElement
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!
const $$ = <T extends HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)]
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Copy-email button: works in both the ride and the static page.
const copyBtn = $<HTMLButtonElement>('#copy-mail')
copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.mail!)
    copyBtn.textContent = 'Copied'
  } catch {
    location.href = 'mailto:' + copyBtn.dataset.mail
  }
  setTimeout(() => (copyBtn.textContent = 'Copy email'), 1600)
})

if (html.classList.contains('go')) ride().catch(fallBack)

function fallBack(err: unknown) {
  console.warn('3D ride unavailable, showing the static page.', err)
  html.className = 'still'
}

async function ride() {
  const N = chapters.length
  const sections = $$('.ch')
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  history.scrollRestoration = 'manual'
  scrollTo(0, 0)
  sections.forEach((s) => s.querySelectorAll<HTMLElement>('.rv').forEach((el, i) => el.style.setProperty('--d', String(i))))

  // ── loader: a counter that eases toward real milestones ──
  const loader = $('#loader')
  const loaderN = $('#loader-n')
  const loaderBead = $('#loader-bead')
  const wire = loaderBead.parentElement!
  let target = 12
  let shown = 0
  let loaded = false
  const loadTick = () => {
    shown = Math.min(target, shown + Math.max(0.35, (target - shown) * 0.09))
    loaderN.textContent = String(Math.round(shown))
    wire.style.setProperty('--p', String(shown / 100))
    loaderBead.style.transform = `translateX(${(shown / 100) * wire.clientWidth}px) rotate(${shown * 14}deg)`
    if (shown < 100) requestAnimationFrame(loadTick)
    else loaded = true
  }
  loadTick()

  // ── layout: where each chapter starts and how long it stays pinned ──
  let vh = innerHeight
  let tops: number[] = []
  let heights: number[] = []
  let pinned: number[] = [] // share of each chapter spent pinned (the rest is travel to the next)
  let free: number[] = [] // share of the viewport left above each text panel (phones stack text under the scene)
  const panels = sections.map((s) => s.querySelector<HTMLElement>('.panel')!)
  const measure = () => {
    vh = innerHeight
    tops = sections.map((s) => s.offsetTop)
    heights = sections.map((s) => s.offsetHeight)
    pinned = heights.map((h) => clamp((h - vh) / h, 0.2, 0.95))
    free = panels.map((p) => clamp(1 - (p.offsetHeight - 40) / vh, 0.3, 1))
  }
  measure()

  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 })
  const jump = (i: number) => lenis.scrollTo(i === 0 ? 0 : tops[i] + (heights[i] - vh) * 0.45, { duration: 1.6 })
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a) return
    const i = sections.findIndex((s) => '#' + s.id === a.getAttribute('href'))
    if (i < 0) return
    e.preventDefault()
    jump(i)
    sections[i].querySelector<HTMLElement>('h1,h2')?.setAttribute('tabindex', '-1')
    sections[i].querySelector<HTMLElement>('h1,h2')?.focus({ preventScroll: true })
  })

  // ── pointer: custom cursor, magnetic buttons ──
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, moved: 0 }
  const cursor = $('.cursor')
  addEventListener(
    'pointermove',
    (e) => {
      ptr.x = e.clientX
      ptr.y = e.clientY
      ptr.moved = performance.now()
      if (fine) cursor.classList.toggle('big', !!(e.target as Element).closest?.('a,button'))
    },
    { passive: true },
  )
  addEventListener('pointerdown', (e) => {
    ptr.x = e.clientX
    ptr.y = e.clientY
    ptr.moved = performance.now()
    world?.tap()
  })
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
  const onSync = (kind: string, n: number) => lists[kind]?.forEach((el, k) => el.classList.toggle('lit', k < n))

  const name = $('.name')
  const nameChars = $$('.name .c')
  let charBox: { x: number; y: number }[] = []
  const railEl = $('.rail')
  const railBead = $('.rail-bead')
  const railLinks = $$('.rail a')
  const ticker = $('.ticker')
  let tickFor = -1
  let lastBg = ''
  let cur = -1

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
  world.layout(pinned, free)
  target = 100

  const measureChars = () =>
    (charBox = nameChars.map((c) => {
      const r = c.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollY * 0.5 }
    }))
  addEventListener('resize', () => {
    measure()
    world!.layout(pinned, free)
    world!.resize()
    measureChars()
  })

  let last = performance.now()
  let started = false
  const frame = (now: number) => {
    requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    lenis.raf(now)

    if (loaded && !started) {
      started = true
      loader.classList.add('done')
      setTimeout(() => {
        html.classList.remove('loading')
        measureChars()
      }, 560)
      setTimeout(() => loader.remove(), 1700)
    }

    // scroll → s: chapter index + progress through it
    const y = scrollY
    let i = 0
    while (i < N - 1 && y >= tops[i + 1]) i++
    const t = clamp((y - tops[i]) / heights[i])
    const s = i + t

    // page colour: the next chapter's colour rises from the bottom while the bead travels down to it
    const w = i < N - 1 ? smooth(pinned[i], 1, t) : 0
    const bg = `${i}|${w.toFixed(3)}`
    if (bg !== lastBg) {
      lastBg = bg
      html.style.setProperty('--a', chapters[i].bg)
      html.style.setProperty('--b', chapters[Math.min(N - 1, i + 1)].bg)
      html.style.setProperty('--wipe', (w * 112 - 6).toFixed(2) + '%')
    }
    const near = w > 0.5 ? i + 1 : i
    html.classList.toggle('dark', !!chapters[near].dark)

    sections.forEach((el, k) => {
      const on = started && s > k - 0.09 && s < k + pinned[k] + 0.05
      if (on !== el.classList.contains('on')) el.classList.toggle('on', on)
    })
    if (near !== cur) {
      railLinks.forEach((l, k) => l.classList.toggle('cur', k === near && near > 0))
      cur = near
    }
    railBead.style.transform = `translateY(${clamp(s / (N - 1 + pinned[N - 1])) * (railEl.clientHeight - 12)}px)`

    // between chapters the next chapter's name sweeps across behind the wire
    const wl = i < N - 1 ? clamp((t - pinned[i]) / (1 - pinned[i])) : 0
    if (wl > 0 && wl < 1) {
      if (tickFor !== i) {
        tickFor = i
        ticker.textContent = (chapters[i + 1].label + ' \u2014 ').repeat(3)
        ticker.classList.toggle('to-dark', !!chapters[i + 1].dark)
      }
      ticker.style.opacity = String(Math.min(1, Math.sin(Math.PI * wl) * 1.6))
      ticker.style.transform = `translate3d(${(0.55 - wl * 1.5) * innerWidth}px, -50%, 0)`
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
          const f = live ? clamp(1 - d / (innerWidth * 0.2)) : 0
          const wg = Math.round(800 - 560 * f)
          if (c.dataset.wg !== String(wg)) {
            c.dataset.wg = String(wg)
            c.style.setProperty('--wg', String(wg))
            c.style.setProperty('--wd', String(Math.round(100 - 25 * f)))
          }
        })
      }
    } else name.style.visibility = 'hidden'

    if (fine) {
      ptr.cx += (ptr.x - ptr.cx) * 0.25
      ptr.cy += (ptr.y - ptr.cy) * 0.25
      cursor.style.transform = `translate(${ptr.cx}px, ${ptr.cy}px)`
    }

    world!.frame(s, now / 1000, dt, ptr.x, ptr.y, now - ptr.moved < 250)
  }
  requestAnimationFrame(frame)
  // dev only, for screenshots: __go(2.4) freezes user scrolling and jumps to chapter 2, 40% through
  if (import.meta.env.DEV)
    (window as any).__go = (s: number) => {
      lenis.stop()
      scrollTo(0, tops[Math.floor(s)] + heights[Math.floor(s)] * (s % 1))
    }
}
