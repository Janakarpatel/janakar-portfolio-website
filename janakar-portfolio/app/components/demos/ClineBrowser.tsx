'use client'

import Image from 'next/image'
import { Bar, Popover, Stage, Window, type Act } from './kit'
import './demos.css'

// CliNe on a news article. Beats: the article, the cursor clicks the toolbar
// icon, a browser dialog gives the verdict on the headline.
// Loops: the cursor dismisses the dialog and drifts back to rest, so the seam is invisible.
// The still is the dialog.
// Real strings: the headline, the dialog's two lines and its button.
// The dialog copy for clickbait is illustrative; the product's real
// not-clickbait line is "CliNe says... Not Clickbait, Happy Browsing!".

const HEADLINE = "You won't believe what this city just banned"
const SITE = 'dailybrief.news'

type S = { dialog: boolean }

const initial: S = { dialog: false }
const poster: S = { dialog: true }
const REST = { wide: { x: 470, y: 340 }, compact: { x: 250, y: 340 } }

async function script(a: Act<S>) {
  await a.wait(900)
  await a.click('ext')
  await a.set({ dialog: true })
  await a.wait(2200)
  await a.click('ok')
  await a.set({ dialog: false })
  await a.move(REST[a.layout])
  await a.wait(700)
}

export function ClineBrowser() {
  return (
    <Stage<S>
      width={720}
      height={405}
      compact={{ below: 600, width: 358, height: 400 }}
      initial={initial}
      poster={poster}
      script={script}
      play="loop"
      cursor={{ at: REST }}
      className="cb"
    >
      {(s, rect, layout) => {
        const win = rect('win')
        const width = 300
        return (
          <>
            <Window
              url={SITE}
              className="cb-win"
              data-target="win"
              toolbar={
                <span className="cb-ext" data-target="ext" data-cursor="pointer" data-open={s.dialog || undefined}>
                  <Image src="/projects/cline-ai/logo.png" alt="" width={18} height={18} />
                </span>
              }
              body={{ className: 'cb-page' }}
            >
              <div className="cb-top">
                <Bar w={72} h={8} tone={4} />
                <span className="cb-nav">
                  <Bar w={34} h={5} tone={2} />
                  <Bar w={34} h={5} tone={2} />
                  <Bar w={34} h={5} tone={2} />
                </span>
              </div>
              <Bar w="100%" h={layout === 'compact' ? 84 : 104} r={8} tone={1} />
              <div className="cb-headline">{HEADLINE}</div>
              <div className="cb-byline">
                <Bar w={22} h={22} r={11} tone={2} />
                <Bar w={90} h={5} tone={2} />
              </div>
              <Bar w="92%" h={6} tone={1} />
              <Bar w="78%" h={6} tone={1} />
            </Window>

            <Popover
              show={s.dialog}
              origin="top"
              className="cb-dialog"
              style={{ left: win.x + (win.width - width) / 2, top: win.y + 38 + 14, width }}
            >
              <div className="cb-dialog-site">{SITE} says</div>
              <div className="cb-dialog-msg">CliNe says… Clickbait! Browse with care.</div>
              <div className="cb-dialog-actions">
                <span className="cb-dialog-ok" data-target="ok">OK</span>
              </div>
            </Popover>
          </>
        )
      }}
    </Stage>
  )
}
