/**
 * One-off: LinkedIn cover (1584×396) GIF of the site footer monkey.
 * Run: npm i gif-encoder-2 --no-save && node scripts/make-linkedin-banner.mjs
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import GIFEncoder from 'gif-encoder-2'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, '../public/banners')
const W = 1584
const H = 396
const BG = { r: 253, g: 253, b: 252 } // --body-bg #fdfdfc
const INK = '#171717'
const SW = 1.25 // face / ears / mouth (matches UI)
const EYE_DOT = 2.9 // UI round eyes (FooterBunny shapeAttrs 'dot')
const EYE_LINE = 1.25 // blink h/v

function at(cx) {
  const cy = 20.4
  return `M${cx + 1.7} ${cy - 1.8}V${cy + 1}Q${cx + 1.7} ${cy + 2.3} ${cx + 3} ${cy + 2.3}Q${cx + 4.4} ${cy + 2.3} ${cx + 4.4} ${cy}A4.4 4.4 0 1 0 ${cx + 1.8} ${cy + 4}M${cx} ${cy - 1.7}a1.7 1.7 0 1 0 0.01 0`
}

const MOUTH = {
  smile: 'M9.86 23.6C10.4 25 11.5 25.8 12.86 25.8C14.2 25.8 15.3 25 15.86 23.6',
  o: 'M12.86 23C10.7 23 10.7 26.2 12.86 26.2C15 26.2 15 23 12.86 23',
  pout: 'M10.4 25.2C10.9 24.6 11.8 24.2 12.86 24.2C13.9 24.2 14.8 24.6 15.3 25.2',
}

/** Eye: 'dot' | 'h' | 'v' — dots use UI round stroke. */
function eye(cx, shape, lookX = 0, lookY = 0) {
  const x = cx + lookX
  const y = 17.5 + lookY
  if (shape === 'h')
    return `<line x1="${x - 1.6}" y1="${y}" x2="${x + 1.6}" y2="${y}" stroke-width="${EYE_LINE}"/>`
  if (shape === 'v')
    return `<line x1="${x}" y1="${y - 1.6}" x2="${x}" y2="${y + 1.6}" stroke-width="${EYE_LINE}"/>`
  return `<line x1="${x}" y1="${y}" x2="${x + 0.01}" y2="${y}" stroke-width="${EYE_DOT}"/>`
}

function monkeySvg({
  rotate = 0,
  y = 0,
  lookX = 0,
  lookY = 0,
  left = 'dot',
  right = 'dot',
  mouth = 'smile',
  size = 200,
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size * 1.3}" height="${size}" viewBox="0 0 52 40" fill="none"
  stroke="${INK}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">
  <g transform="translate(13.1, ${1 + y})">
    <g transform="rotate(${rotate} 12.85 28)">
      <path d="${at(-6.8)}"/>
      <path d="${at(32.5)}"/>
      <path d="M3.3 15.4Q0.2 20.4 3.3 25.4M22.4 15.4Q25.5 20.4 22.4 25.4"/>
      <path d="M5.35 11.9Q12.85 7.9 20.35 11.9"/>
      ${eye(8, left, lookX, lookY)}
      ${eye(17.7, right, lookX, lookY)}
      <path d="${MOUTH[mouth]}"/>
    </g>
  </g>
</svg>`
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

/** Sample keyframes { t, ...pose } over n frames with easing between stops. */
function sample(keys, n) {
  const out = []
  for (let i = 0; i < n; i++) {
    const t = i / n
    let a = keys[0]
    let b = keys[keys.length - 1]
    for (let k = 0; k < keys.length - 1; k++) {
      if (t >= keys[k].t && t <= keys[k + 1].t) {
        a = keys[k]
        b = keys[k + 1]
        break
      }
    }
    const span = b.t - a.t || 1
    const u = easeInOut((t - a.t) / span)
    const lerp = (x, y) => x + (y - x) * u
    out.push({
      rotate: lerp(a.rotate, b.rotate),
      y: lerp(a.y ?? 0, b.y ?? 0),
      lookX: lerp(a.lookX ?? 0, b.lookX ?? 0),
      lookY: lerp(a.lookY ?? 0, b.lookY ?? 0),
      left: u < 0.5 ? a.left : b.left,
      right: u < 0.5 ? a.right : b.right,
      mouth: u < 0.5 ? a.mouth : b.mouth,
    })
  }
  return out
}

// Curved smile (not straight _), UI round dots — no tongue.
const KEYS = [
  { t: 0, rotate: 0, y: 0, lookX: 0, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.12, rotate: 0, y: 0, lookX: 0, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.2, rotate: -7, y: 0.4, lookX: -1.2, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.32, rotate: -7, y: 0.4, lookX: -1.2, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.4, rotate: 6, y: 0, lookX: 1.2, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.5, rotate: 6, y: 0.4, lookX: 1.2, lookY: 0, left: 'dot', right: 'dot', mouth: 'o' },
  { t: 0.58, rotate: 0, y: 0, lookX: 0, lookY: 0, left: 'h', right: 'h', mouth: 'smile' }, // blink
  { t: 0.64, rotate: 0, y: 0, lookX: 0, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.76, rotate: -5, y: 0.3, lookX: -0.8, lookY: -0.3, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 0.88, rotate: 5, y: 0.3, lookX: 0.8, lookY: -0.3, left: 'dot', right: 'dot', mouth: 'smile' },
  { t: 1, rotate: 0, y: 0, lookX: 0, lookY: 0, left: 'dot', right: 'dot', mouth: 'smile' },
]

const FRAMES = sample(KEYS, 48)
const DELAY_CS = 6 // 60ms — smooth ~16fps loop

async function framePng(pose) {
  const svg = Buffer.from(monkeySvg({ ...pose, size: 200 }))
  const monkey = await sharp(svg).png().toBuffer()
  const meta = await sharp(monkey).metadata()
  const left = Math.round((W - meta.width) / 2)
  const top = Math.round((H - meta.height) / 2 + 8)
  return sharp({
    create: { width: W, height: H, channels: 3, background: BG },
  })
    .composite([{ input: monkey, left, top }])
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })

  const encoder = new GIFEncoder(W, H, 'neuquant', true)
  encoder.setDelay(DELAY_CS)
  encoder.setRepeat(0)
  encoder.start()

  for (const pose of FRAMES) {
    const { data } = await framePng(pose)
    encoder.addFrame(data)
  }
  encoder.finish()

  const gifPath = path.join(OUT_DIR, 'linkedin-monkey.gif')
  fs.writeFileSync(gifPath, encoder.out.getData())

  const rest = FRAMES[0]
  const { data: pngData } = await framePng(rest)
  await sharp(pngData, { raw: { width: W, height: H, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'linkedin-monkey.png'))

  console.log('wrote', gifPath, `(${FRAMES.length} frames)`)
  console.log('wrote', path.join(OUT_DIR, 'linkedin-monkey.png'))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
