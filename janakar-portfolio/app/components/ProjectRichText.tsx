import Link from 'next/link'
import ScrollLink from './ScrollLink'

/**
 * Plain text with:
 * - `[label](url)` → basic-link
 * - `^[1]` → footnote superscript (benji-style small element)
 * - `` `code` `` → inline monospace code
 */
export default function ProjectRichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\^\[\d+\]|`[^`]+`)/g)

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code key={i} className="cs-inline-code">
              {part.slice(1, -1)}
            </code>
          )
        }
        const fn = /^\^\[(\d+)\]$/.exec(part)
        if (fn) {
          return (
            <sup key={i}>
              <ScrollLink
                to={`fn-${fn[1]}`}
                id={`fnref-${fn[1]}`}
                className="basic-link footnote-ref"
                aria-describedby={`fn-${fn[1]}`}
              >
                {fn[1]}
              </ScrollLink>
            </sup>
          )
        }

        const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
        if (!m) return <span key={i}>{part}</span>
        const [, label, href] = m
        const external = /^https?:\/\//.test(href)
        if (external) {
          return (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="basic-link"
            >
              {label}
            </a>
          )
        }
        return (
          <Link key={i} href={href} className="basic-link">
            {label}
          </Link>
        )
      })}
    </>
  )
}
