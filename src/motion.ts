import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Motion language: things condense. Letters rise out of a mask, words brighten as you read,
// medals come up off the shelf. Everything lives under the no-preference query, so with
// reduced motion the page renders fully static, with native scrolling.
export function useMotion(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', (ctx) => {
      const lenis = new Lenis({ lerp: 0.11, anchors: true })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (t: number) => lenis.raf(t * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      const q = gsap.utils.selector(root)

      // Hero: the one orchestrated entrance
      const split = SplitText.create(q('[data-split-hero] span[aria-hidden]'), { type: 'chars', mask: 'chars', aria: 'none' })
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from(split.chars, { yPercent: 110, duration: 1.4, stagger: 0.035 }, 0.15)
        .from(q('[data-hero-fade]'), { opacity: 0, y: 16, duration: 1, stagger: 0.08 }, 0.7)

      // Everything below the fold is wired up after first paint to keep the main thread free.
      let words: SplitText | undefined, ch: SplitText | undefined
      const off: (() => void)[] = []
      const inner = gsap.matchMedia()
      const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1))
      idle(() => ctx.add(() => {
        // About: words brighten as they pass through the middle of the screen
        const stmt = q('[data-split-words]')[0]
        words = SplitText.create(stmt, { type: 'words', aria: 'none' })
        gsap.fromTo(words.words, { opacity: 0.4 }, {
          opacity: 1, stagger: 0.1, ease: 'none',
          scrollTrigger: { trigger: stmt, start: 'top 80%', end: 'bottom 45%', scrub: true },
        })

        // Counters (CGPA, win count)
        q('[data-count]').forEach((el) => {
          const end = parseFloat(el.dataset.count!)
          const dec = end % 1 ? 2 : 0
          const o = { v: 0 }
          gsap.to(o, {
            v: end, duration: 1.8, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            onUpdate: () => { el.textContent = o.v.toFixed(dec) },
          })
        })
        q('[data-gauge]').forEach((el) => {
          gsap.from(el, { strokeDasharray: '0 100', duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
        })

        // Trophies: pinned horizontal shelf on wide screens, a rising grid on phones
        const track = q('[data-wins-track]')[0]
        const wins = q('[data-wins]')[0]
        const trophies = q('.trophy')
        gsap.set(trophies, { transformPerspective: 900 })
        inner.add('(min-width: 900px)', () => {
          const dist = () => Math.max(0, track.scrollWidth - innerWidth + 64)
          gsap.to(track, {
            x: () => -dist(), ease: 'none',
            scrollTrigger: { trigger: wins, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
          })
          gsap.from(q('.medal'), {
            rotateY: -160, scale: 0.6, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', stagger: 0.07,
            scrollTrigger: { trigger: wins, start: 'top 60%', once: true },
          })
        })
        inner.add('(max-width: 899px)', () => {
          trophies.forEach((t, i) => {
            gsap.from(t, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', delay: (i % 2) * 0.08, scrollTrigger: { trigger: t, start: 'top 92%', once: true } })
          })
        })

        // Pointer-driven tilt and magnet (fine pointers only)
        const on = (el: HTMLElement, move: (e: PointerEvent) => void, leave: () => void) => {
          el.addEventListener('pointermove', move)
          el.addEventListener('pointerleave', leave)
          off.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) })
        }
        if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
          trophies.forEach((t) => {
            const rx = gsap.quickTo(t, 'rotateX', { duration: 0.5, ease: 'power3' })
            const ry = gsap.quickTo(t, 'rotateY', { duration: 0.5, ease: 'power3' })
            on(t, (e) => {
              const r = t.getBoundingClientRect()
              const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height
              ry((fx - 0.5) * 16)
              rx(-(fy - 0.5) * 16)
              t.style.setProperty('--gx', `${fx * 100}%`)
            }, () => { rx(0); ry(0) })
          })
          const mag = q('[data-magnet]')[0]
          if (mag) {
            const mx = gsap.quickTo(mag, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
            const my = gsap.quickTo(mag, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
            on(mag, (e) => {
              const r = mag.getBoundingClientRect()
              mx((e.clientX - r.left - r.width / 2) * 0.12)
              my((e.clientY - r.top - r.height / 2) * 0.3)
            }, () => { mx(0); my(0) })
          }
        }

        // Timeline rail draws as you read down it
        gsap.from(q('[data-rail]'), {
          scaleY: 0, ease: 'none', transformOrigin: 'top',
          scrollTrigger: { trigger: q('[data-timeline]')[0], start: 'top 70%', end: 'bottom 60%', scrub: true },
        })
        q('.exp-item').forEach((el) => {
          gsap.from(el, { x: -24, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
        })

        // Project screenshots wipe open and straighten
        q('[data-reveal-img]').forEach((el) => {
          gsap.fromTo(el,
            { clipPath: 'inset(16% 8% 16% 8% round 32px)', rotateX: 12 },
            { clipPath: 'inset(0% 0% 0% 0% round 18px)', rotateX: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 50%', scrub: true } })
          gsap.fromTo(el.querySelector('img'), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
        })

        // Contact headline
        ch = SplitText.create(q('.contact-h'), { type: 'words', mask: 'words', aria: 'none' })
        gsap.from(ch.words, { yPercent: 100, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: q('.contact')[0], start: 'top 70%', once: true } })
        ScrollTrigger.refresh()
      }))

      return () => {
        off.forEach((f) => f())
        inner.revert()
        split.revert()
        words?.revert()
        ch?.revert()
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    })

    // Fonts change line lengths; recompute pin distances once they land.
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => mm.revert()
  }, [root])
}
