'use client'

import { useEffect, useRef, useState } from 'react'

export default function CaseVideo({
  src,
  alt,
  className = '',
}: {
  src: string
  alt: string
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.pause()
      setPaused(true)
    }
  }, [])

  function toggle() {
    const el = ref.current
    if (!el) return
    if (el.paused) {
      el.play().catch(() => {})
      setPaused(false)
    } else {
      el.pause()
      setPaused(true)
    }
  }

  function replay() {
    const el = ref.current
    if (!el) return
    el.currentTime = 0
    el.play().catch(() => {})
    setPaused(false)
  }

  return (
    <div className={`cs-video-wrap ${className}`.trim()}>
      <video
        ref={ref}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-label={alt}
      />
      <div className="cs-video-controls">
        <button type="button" onClick={toggle}>
          {paused ? 'Play' : 'Pause'}
        </button>
        <button type="button" onClick={replay}>
          Replay
        </button>
      </div>
    </div>
  )
}
