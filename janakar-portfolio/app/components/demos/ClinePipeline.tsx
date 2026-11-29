'use client'

import { JetBrains_Mono } from 'next/font/google'
import { Stage, type Act } from './kit'
import { PIPE } from './clinePipelineData'
import './ClinePipeline.css'

// One sentence becomes eight tokens. The token row stays at the top to the end, and the work sits
// under it: the first 8 GloVe values of each token, the LSTM state after each word, the 32 max-pooled
// values, then the sigmoid and the verdict. Eight beats, about 15 seconds, one clock: the script
// steps the state, so caption, marker and picture agree.
//
// Numbers come from clinePipelineData.ts, traced from the shipped model. Padding to 20 tokens is in
// the text, not drawn.

const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap' })
const TOKENS = {
  '--ss-font': "var(--font-inter), 'Inter', system-ui, sans-serif",
  '--ss-mono': `${mono.style.fontFamily}, ui-monospace, Consolas, monospace`,
}

const N = PIPE.words.length

// The common words the model keeps, in reading order. The shipped tokenizer does not drop them.
const STOP = ['you', 'what', 'this', 'just']
const STOP_AT = PIPE.words.map((w) => STOP.indexOf(w))

const CAPTION = [
  '',
  'Lowercase, then drop the punctuation.',
  'Each word becomes a token. Common words like you and what stay.',
  'First 8 of 100 GloVe values. Blank means no vector, so zeros.',
  "Each word's vector updates the 32 memory values.",
  'Each of the 32 units keeps its strongest value.',
  'The sigmoid turns it into one score.',
  'Above 0.5 is clickbait.',
]

type S = {
  beat: number // 0 headline, 1 clean, 2 tokens, 3 vectors, 4 read, 5 max pool, 6 sigmoid, 7 verdict
  lower: number // words lowercased so far
  punct: boolean // the exclamation mark has gone
  stop: number // common words marked so far
  read: number // words the LSTM has read so far
  draw: number // how much of the sigmoid is drawn, 0 to 1
  lift: number // how far the dot has risen to the curve, 0 to 1
}

const initial: S = { beat: 0, lower: 0, punct: false, stop: 0, read: 0, draw: 0, lift: 0 }
const poster: S = { beat: 7, lower: N, punct: true, stop: STOP.length, read: 0, draw: 1, lift: 1 }

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

// Step a value from 0 to 1 in small frames the script controls
async function sweep(a: Act<S>, key: 'draw' | 'lift', frames: number, ms: number) {
  for (let i = 1; i <= frames; i++) {
    await a.set({ [key]: ease(i / frames) } as Partial<S>)
    await a.wait(ms)
  }
}

async function script(a: Act<S>) {
  await a.wait(600) // the sentence alone, centred

  await a.set({ beat: 1 })
  await a.wait(250)
  for (let i = 1; i <= N; i++) {
    await a.set({ lower: i })
    await a.wait(120)
  }
  await a.set({ punct: true })
  await a.wait(600)

  await a.set({ beat: 2 })
  await a.wait(250)
  for (let k = 1; k <= STOP.length; k++) {
    await a.set({ stop: k })
    await a.wait(260)
  }
  await a.wait(900)

  await a.set({ beat: 3 })
  await a.wait(2000)

  await a.set({ beat: 4 })
  await a.wait(200)
  for (let i = 1; i <= N; i++) {
    await a.set({ read: i })
    await a.wait(200)
  }
  await a.wait(500)

  await a.set({ beat: 5 })
  await a.wait(1500)

  await a.set({ beat: 6 })
  await a.wait(200)
  await sweep(a, 'draw', 14, 24)
  await a.wait(500)
  await sweep(a, 'lift', 12, 24)
  await a.wait(900)

  await a.set({ beat: 7 })
  await a.wait(2000)

  await a.set({ ...initial }) // back to the sentence alone, so the loop starts from the same frame
  await a.wait(400)
}

// One memory cell: blue when positive, grey when negative, deeper as it grows
const cell = (v: number, key: number) => (
  <i
    key={key}
    className="pl-c"
    data-neg={v < 0 || undefined}
    style={{ ['--a' as string]: Math.min(1, Math.abs(v)) }}
  />
)

// One value of a token's vector, drawn as a bar in its column
const bar = (v: number, key: number) => (
  <i
    key={key}
    className="pl-bar"
    data-neg={v < 0 || undefined}
    style={{ ['--a' as string]: Math.min(1, Math.abs(v)) }}
  />
)

// The sigmoid, drawn on z from -8 to 8
const CW = 260
const AXIS = 58
const cx = (z: number) => ((z + 8) / 16) * CW
const cy = (v: number) => AXIS - v * 50
const sig = (z: number) => 1 / (1 + Math.exp(-z))
const curveTo = (z1: number) => {
  let d = ''
  for (let z = -8; z < z1; z += 0.25) d += `${d ? 'L' : 'M'}${cx(z).toFixed(1)} ${cy(sig(z)).toFixed(1)}`
  return d + `L${cx(z1).toFixed(1)} ${cy(sig(z1)).toFixed(1)}`
}
const CURVE_FULL = curveTo(8)

const ZERO = PIPE.H[0].map(() => 0)
const NOVEC = PIPE.emb[0].map(() => 0)

// A value with a fixed-width sign, so the column lines up in monospace
const signed = (v: number) => (v < 0 ? '-' : ' ') + Math.abs(v).toFixed(2)

export function ClinePipeline() {
  return (
    <Stage<S>
      width={720}
      height={405}
      compact={{ below: 600, width: 358, height: 400 }}
      initial={initial}
      poster={poster}
      script={script}
      play="loop"
      greys="cool"
      accent="#2883df"
      tokens={TOKENS}
      className="pl-stage"
    >
      {(s) => {
        const b = s.beat
        // The memory after the word just read; all zeros before the first word
        const mem = b === 4 && s.read > 0 ? PIPE.H[s.read - 1] : ZERO
        const zEnd = -8 + s.draw * 16
        const dotY = AXIS - s.lift * (AXIS - cy(PIPE.p))
        // A token is marked when it is a common word being counted, or the word being read
        const marked = (i: number) =>
          (b === 2 && STOP_AT[i] >= 0 && STOP_AT[i] < s.stop) || (b === 4 && i === s.read - 1)
        return (
          <div
            className="pl"
            data-beat={b}
            data-center={b === 0 || undefined}
            data-lift={s.lift > 0 || undefined}
          >
            {/* The same word elements are the sentence and then the tokens: they change size and
                shape in place, and the token number and vector hang below each one. */}
            <div className="pl-head" data-tok={b >= 2 || undefined}>
              {PIPE.raw.map((w, i) => (
                <span key={i} className="pl-w" data-lower={s.lower > i || undefined} data-m={marked(i) || undefined}>
                  <span className="pl-a">{w}</span>
                  <span className="pl-b">{PIPE.words[i]}</span>
                  <span className="pl-idx" data-show={b === 2 || undefined}>
                    {PIPE.idx[i]}
                  </span>
                  <span className="pl-emb" data-show={b === 3 || undefined}>
                    {PIPE.emb[i].map((v, k) => bar(v, k))}
                  </span>
                  {i === PIPE.raw.length - 1 && (
                    <span className="pl-punct" data-gone={s.punct || undefined}>
                      {PIPE.punct}
                    </span>
                  )}
                </span>
              ))}
            </div>

            <div className="pl-zone">
              <div className="pl-layer" data-show={b === 4 || undefined}>
                <div className="pl-calc">
                  <div className="pl-side">
                    <span className="pl-tag">x, the word</span>
                    <div className="pl-vec">
                      {(s.read > 0 ? PIPE.emb[s.read - 1] : NOVEC).map((v, k) => (
                        <div key={k} className="pl-vrow">
                          <span className="pl-vn">{signed(v)}</span>
                          <i
                            className="pl-vbar"
                            data-neg={v < 0 || undefined}
                            style={{ ['--a' as string]: Math.min(1, Math.abs(v)) }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <span className="pl-arrow">→</span>
                  <div className="pl-side">
                    <span className="pl-tag">h, the memory</span>
                    <div className="pl-grid">{mem.map((v, k) => cell(v, k))}</div>
                  </div>
                </div>
              </div>

              <div className="pl-layer" data-show={b === 5 || undefined}>
                <div className="pl-grid">{PIPE.pooled.map((v, k) => cell(v, k))}</div>
              </div>

              <div className="pl-layer" data-show={b === 6 || undefined}>
                <div className="pl-z">z {PIPE.z.toFixed(2)}</div>
                <svg className="pl-curve" viewBox={`0 0 ${CW} 64`} aria-hidden>
                  <line className="pl-axis" x1="0" x2={CW} y1={AXIS} y2={AXIS} />
                  {s.draw > 0 && <path className="pl-path" d={s.draw >= 1 ? CURVE_FULL : curveTo(zEnd)} />}
                  <line className="pl-guide" x1={cx(PIPE.z)} x2={cx(PIPE.z)} y1={AXIS} y2={dotY} />
                  <g className="pl-dot" style={{ transform: `translate(${cx(PIPE.z)}px, ${dotY}px)` }}>
                    <circle r="4.5" />
                  </g>
                </svg>
              </div>

              <div className="pl-layer" data-show={b === 7 || undefined}>
                <span className="pl-w pl-big" data-m={b === 7 || undefined}>
                  Clickbait
                </span>
                <div className="pl-line">
                  Score <span>{PIPE.p.toFixed(4)}</span>
                </div>
              </div>
            </div>

            <div key={CAPTION[b]} className="pl-cap">
              {CAPTION[b]}
            </div>
          </div>
        )
      }}
    </Stage>
  )
}
