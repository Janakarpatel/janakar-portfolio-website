'use client'

import { Caret, Prompt, Stage, Window, type Act } from './kit'
import './demos.css'

// The /predict endpoint, called twice from a terminal. Beats: a request is
// typed, the label prints, a second request gets the other label.
// Plays once; the still is both answers on screen.

const ONE = 'You will not believe what happened next'
const TWO = 'Council approves transport budget for next year'

const body = (text: string) => `-d '{"text": "${text}"}'`

type S = { a1: string; a2: string; out1: boolean; b1: string; b2: string; out2: boolean }

const initial: S = { a1: '', a2: '', out1: false, b1: '', b2: '', out2: false }
const poster: S = { a1: 'curl localhost:5000/predict \\', a2: body(ONE), out1: true, b1: 'curl localhost:5000/predict \\', b2: body(TWO), out2: true }

async function script(a: Act<S>) {
  await a.wait(700)
  await a.type('a1', poster.a1, { interval: 16 })
  await a.type('a2', poster.a2, { interval: 16 })
  await a.wait(350)
  await a.set({ out1: true })
  await a.wait(900)
  await a.type('b1', poster.b1, { interval: 16 })
  await a.type('b2', poster.b2, { interval: 16 })
  await a.wait(350)
  await a.set({ out2: true })
  await a.wait(2400)
}

function Answer({ label, show }: { label: string; show: boolean }) {
  return (
    <div className="ca-out" data-on={show || undefined}>
      <span className="dim">{'{"label": '}</span>
      {`"${label}"`}
      <span className="dim">{'}'}</span>
    </div>
  )
}

export function ClineApi() {
  const typing = (s: S) => (s.out2 ? 'idle' : s.b1 ? 'b' : s.out1 ? 'gap' : s.a1 ? 'a' : 'none')
  return (
    <Stage<S>
      width={720}
      height={405}
      compact={{ below: 600, width: 358, height: 330 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      className="ca"
    >
      {(s) => {
        const at = typing(s)
        return (
          <Window chrome="terminal" title="cline-api — zsh" className="ca-win">
            <div className="ca-body">
              <Prompt path="~/cline-api">
                {s.a1}
                {at === 'a' && !s.a2 && <Caret still />}
              </Prompt>
              {s.a2 && (
                <div className="ca-cont">
                  {s.a2}
                  {at === 'a' && <Caret still />}
                </div>
              )}
              <Answer label="clickbait" show={s.out1} />
              {s.b1 && (
                <Prompt path="~/cline-api">
                  {s.b1}
                  {at === 'b' && !s.b2 && <Caret still />}
                </Prompt>
              )}
              {s.b2 && (
                <div className="ca-cont">
                  {s.b2}
                  {at === 'b' && <Caret still />}
                </div>
              )}
              <Answer label="not clickbait" show={s.out2} />
              {at === 'idle' && (
                <Prompt path="~/cline-api">
                  <Caret />
                </Prompt>
              )}
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}
