'use client'

import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

// In-page scrolls land this far below the top, matching the sections' scroll-margin-top (1.5rem).
const OFFSET = 24
const DURATION = 1.1

// cubic-bezier(0.5, 0, 0.1, 1): a slow start and a long, soft landing
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  return (x: number) => {
    let t = x
    for (let i = 0; i < 8; i++) {
      const d = (3 * ax * t + 2 * bx) * t + cx
      if (Math.abs(d) < 1e-6) break
      t -= (((ax * t + bx) * t + cx) * t - x) / d
    }
    return ((ay * t + by) * t + cy) * t
  }
}
const EASE = bezier(0.5, 0, 0.1, 1)

let instance: Lenis | null = null

/** Glides to an element by id without touching the URL. Native smooth scroll where Lenis is off (touch). */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (instance) instance.scrollTo(el, { offset: -OFFSET, duration: DURATION, easing: EASE, immediate: still })
  else el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
}

/** Enables smooth inertial scrolling across all pages via Lenis. */
export default function LenisProvider({ children }: { children: React.ReactNode }) {
  const rafRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    // Touch devices keep native scrolling: JS-driven touch scroll stutters on phones.
    if (window.matchMedia('(pointer: coarse)').matches) return

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      infinite: false,
      gestureOrientation: 'vertical',
      syncTouch: false,
    })
    instance = lenis

    function raf(time: number) {
      lenis.raf(time)
      rafRef.current = requestAnimationFrame(raf)
    }

    rafRef.current = requestAnimationFrame(raf)

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
      instance = null
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
