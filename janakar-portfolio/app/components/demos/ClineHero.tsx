'use client'

import Image from 'next/image'
import { Bar, Popover, Stage, Window, type Act } from './kit'
import './ClineHero.css'

// CliNe hero. Beats: a clickbait article, the cursor clicks the toolbar icon,
// the browser's own alert flags it, OK; the page changes to a factual article,
// the same click, the alert clears it, OK. Loops: the page returns to the first
// article as the cursor drifts to rest.
// The still is the clickbait alert under the address bar.
// Only the two headlines and the alerts are words on the page; the rest is
// placeholder structure, so no publisher's name or copy appears. The alert
// strings are the extension's own.

const ARTICLES = [
  {
    url: 'news.example.com/commute-health',
    headline: 'Why Your Commute Is Ruining More Than Your Mornings',
    verdict: 'CliNe says... Clickbait, Be Aware!',
  },
  {
    url: 'news.example.com/council-road-budget',
    headline: 'Council Approves $4.2 Million Budget for Road Repairs',
    verdict: 'CliNe says... Not Clickbait, Happy Browsing!',
  },
]
const SITE = 'news.example.com'

type S = { article: 0 | 1; fade: boolean; dialog: boolean }

const initial: S = { article: 0, fade: false, dialog: false }
const poster: S = { article: 0, fade: false, dialog: true }
const REST = { x: 640, y: 470 }

// A page load: the content fades out, the next article fades in
async function load(a: Act<S>, article: 0 | 1) {
  await a.set({ fade: true })
  await a.wait(260)
  await a.set({ article, fade: false })
}

async function check(a: Act<S>) {
  await a.click('ext')
  await a.wait(350)
  await a.set({ dialog: true })
  await a.wait(2400)
  await a.click('ok')
  await a.set({ dialog: false })
  await a.wait(700)
}

async function script(a: Act<S>) {
  await a.wait(900)
  await check(a)
  await load(a, 1)
  await a.wait(1000)
  await check(a)
  await load(a, 0)
  await a.move(REST)
  await a.wait(900)
}

export function ClineHero() {
  return (
    <Stage<S>
      width={960}
      height={540}
      initial={initial}
      poster={poster}
      script={script}
      play="loop"
      cursor={{ at: REST }}
      greys="cool"
      accent="#2f7bf0"
      fill
      className="ch"
    >
      {(s, rect) => {
        const win = rect('win')
        const dialogW = 300
        const article = ARTICLES[s.article]
        return (
          <>
            <Window
              url={article.url}
              nav
              className="ch-win"
              data-target="win"
              data-theme={s.article}
              toolbar={
                <span className="ch-ext" data-target="ext" data-cursor="pointer">
                  <Image src="/projects/cline-ai/logo.png" alt="" width={18} height={18} />
                </span>
              }
              body={{ className: 'ch-page' }}
            >
              <div className="ch-content" data-fade={s.fade || undefined}>
                {s.article === 0 ? (
                  <>
                    <div className="ch-top">
                      <Bar w={96} h={10} tone={4} />
                      <span className="ch-nav">
                        <Bar w={40} h={5} tone={2} />
                        <Bar w={40} h={5} tone={2} />
                        <Bar w={40} h={5} tone={2} />
                        <Bar w={40} h={5} tone={2} />
                      </span>
                    </div>
                    <div className="ch-headline">{article.headline}</div>
                    <div className="ch-meta">
                      <Bar w={24} h={24} r={12} tone={3} />
                      <Bar w={120} h={6} tone={2} />
                      <Bar w={56} h={6} tone={2} />
                    </div>
                    <div className="ch-photo" aria-hidden />
                    <Bar w="92%" h={6} tone={1} />
                    <Bar w="78%" h={6} tone={1} />
                  </>
                ) : (
                  <>
                    <div className="ch-top">
                      <span className="ch-mark" />
                      <span className="ch-nav">
                        <span className="ch-navbar" />
                        <span className="ch-navbar" />
                        <span className="ch-navbar" />
                      </span>
                    </div>
                    <div className="ch-grid">
                      <div>
                        <span className="ch-kicker" />
                        <div className="ch-headline">{article.headline}</div>
                        <div className="ch-meta">
                          <Bar w={24} h={24} r={12} tone={3} />
                          <Bar w={96} h={6} tone={2} />
                          <Bar w={48} h={6} tone={2} />
                        </div>
                        <div className="ch-lines">
                          <Bar w="94%" h={6} tone={1} />
                          <Bar w="86%" h={6} tone={1} />
                          <Bar w="70%" h={6} tone={1} />
                        </div>
                      </div>
                      <div className="ch-photo ch-photo--tall" aria-hidden />
                    </div>
                  </>
                )}
              </div>
            </Window>

            <Popover
              show={s.dialog}
              origin="top"
              className="ch-dialog"
              style={{ left: win.x + (win.width - dialogW) / 2, top: win.y + 38, width: dialogW }}
            >
              <div className="ch-dialog-site">{SITE} says</div>
              <div className="ch-dialog-msg">{article.verdict}</div>
              <div className="ch-dialog-actions">
                <span className="ch-dialog-ok" data-target="ok" data-cursor="pointer">OK</span>
              </div>
            </Popover>
          </>
        )
      }}
    </Stage>
  )
}
