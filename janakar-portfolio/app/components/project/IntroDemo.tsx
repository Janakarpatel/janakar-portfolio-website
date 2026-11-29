'use client'

import { useEffect, useState } from 'react'
import Demo from '@/app/components/demos/Demo'

// Matches the opacity transition on .cs-intro-top in project.css
const FADE_MS = 700

/**
 * A Stageshow scene that plays one `intro` scene first, then dissolves into `id`.
 * The main scene mounts under the intro while it fades out, so there is no hard swap.
 */
export default function IntroDemo({ intro, id, alt }: { intro?: string; id: string; alt: string }) {
  const [phase, setPhase] = useState<'intro' | 'fade' | 'main'>(intro ? 'intro' : 'main')

  // Reduced motion never runs the intro (its stage shows a still), so go straight to the scene
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPhase('main')
  }, [])

  useEffect(() => {
    if (phase !== 'fade') return
    const t = setTimeout(() => setPhase('main'), FADE_MS)
    return () => clearTimeout(t)
  }, [phase])

  // Both layers keep their place in this list across phases, so neither remounts and restarts
  return (
    <div className="cs-intro-stack">
      {phase !== 'intro' && <Demo id={id} alt={alt} />}
      {phase !== 'main' && (
        <div className="cs-intro-top" data-leaving={phase === 'fade' || undefined}>
          <Demo id={intro!} alt={alt} onDone={() => setPhase('fade')} />
        </div>
      )}
    </div>
  )
}
