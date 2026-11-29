'use client'

import { ClineApi } from './ClineApi'
import { ClineBrowser } from './ClineBrowser'
import { ClineHero } from './ClineHero'
import { ClineInstall } from './ClineInstall'
import { ClinePipeline } from './ClinePipeline'

type Scene = (props: { onDone?: () => void }) => React.JSX.Element

const demos: Record<string, Scene> = {
  'cline-hero': ClineHero,
  'cline-browser': ClineBrowser,
  'cline-api': ClineApi,
  'cline-install': ClineInstall,
  'cline-pipeline': ClinePipeline,
}

/** Looks a Stageshow demo up by id, for `{ type: 'demo' }` blocks. */
export default function Demo({ id, alt, onDone }: { id: string; alt: string; onDone?: () => void }) {
  const Scene = demos[id]
  if (!Scene) return null
  return (
    <div role="img" aria-label={alt} className="project-demo-frame">
      <Scene onDone={onDone} />
    </div>
  )
}
