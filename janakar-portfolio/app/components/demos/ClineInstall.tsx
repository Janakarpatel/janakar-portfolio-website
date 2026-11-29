'use client'

import Image from 'next/image'
import { Roboto } from 'next/font/google'
import { Puzzle } from 'lucide-react'
import { useCallback, useRef } from 'react'
import { Popover, Stage, Toast, Window, type Act } from './kit'
import './ClineInstall.css'

// The Web Store's own body face; Chrome's confirm below stays in the system UI font
const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500'], display: 'swap' })

// The Chrome Web Store listing for CliNe: Add to Chrome, Chrome's own confirm,
// then the added toast. Plays once and holds the end; onDone hands over to the
// video that follows it.

type S = { dialog: boolean; added: boolean; toast: boolean }

const initial: S = { dialog: false, added: false, toast: false }
const poster: S = { dialog: false, added: true, toast: true }
const REST = { x: 800, y: 470 }

export function ClineInstall({ onDone }: { onDone?: () => void }) {
  // A ref keeps the script stable: a new script would restart the stage
  const done = useRef(onDone)
  done.current = onDone

  const script = useCallback(async (a: Act<S>) => {
    await a.wait(800)
    await a.click('add')
    await a.set({ dialog: true })
    await a.wait(500)
    await a.click('confirm')
    await a.set({ dialog: false, added: true, toast: true })
    await a.wait(2200)
    done.current?.()
  }, [])

  return (
    <Stage<S>
      width={960}
      height={540}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      cursor={{ at: REST }}
      accent="#1a73e8"
      tokens={{ '--ss-font': `${roboto.style.fontFamily}, system-ui, sans-serif` }}
      fill
      className="ci"
    >
      {(s) => (
        <>
          <Window
            url="chromewebstore.google.com/detail/cline"
            className="ci-win"
            toolbar={
              <span className="ci-tools" aria-hidden>
                <Puzzle size={16} strokeWidth={1.8} />
                <Image className="ci-pin" data-on={s.added || undefined} src="/projects/cline-ai/logo.png" alt="" width={32} height={32} />
              </span>
            }
          >
            <div className="ci-page">
              <div className="ci-store">
                <Image src="/projects/cline-ai/logo.png" alt="" width={96} height={96} />
                <div>
                  <div className="ci-title">CliNe - Clickbait News Detector</div>
                  <div className="ci-sub">Productivity</div>
                </div>
                <span className="ci-add" data-target="add" data-cursor="pointer" data-added={s.added || undefined}>
                  {s.added ? 'Added to Chrome' : 'Add to Chrome'}
                </span>
              </div>
              <div className="ci-shots" aria-hidden>
                <span>
                  <i className="ci-mini">
                    <b className="ci-dot" />
                    <u />
                    <u />
                    <em />
                  </i>
                </span>
                <span>
                  <i className="ci-mini">
                    <b className="ci-dot" data-ok />
                    <u />
                    <u />
                  </i>
                </span>
                <span>
                  <i className="ci-mini">
                    <u />
                    <u />
                    <u />
                    <em />
                  </i>
                </span>
              </div>
              <div className="ci-lines" aria-hidden>
                <span />
                <span />
                <span />
              </div>
            </div>
          </Window>

          <Popover show={s.dialog} origin="top right" className="ci-dialog" style={{ left: 512, top: 104, width: 360 }}>
            <div className="ci-dialog-title">Add “CliNe” to Chrome?</div>
            <div className="ci-dialog-msg">It can read and change site data on the websites you visit.</div>
            <div className="ci-dialog-actions">
              <span className="ci-cancel" data-cursor="pointer">Cancel</span>
              <span className="ci-confirm" data-target="confirm" data-cursor="pointer">Add extension</span>
            </div>
          </Popover>

          <div className="ci-toast">
            <Toast show={s.toast} icon="✓">CliNe has been added to Chrome.</Toast>
          </div>
        </>
      )}
    </Stage>
  )
}
