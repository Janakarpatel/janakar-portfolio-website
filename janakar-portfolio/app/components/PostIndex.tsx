'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import type { Post } from '@/content'
import { scrollToId } from './LenisProvider'

/** Left index bar: back to site root + in-page section TOC (benji.org-style). */
export default function PostIndex({ post }: { post: Post }) {
  const [activeId, setActiveId] = useState<string | null>(post.sections[0]?.id ?? null)

  useEffect(() => {
    const ids = post.sections.map((s) => s.id)
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el != null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.25, 0.5, 1] }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [post.sections])

  return (
    <aside className="fixed top-20 bottom-20 left-20 z-10 flex flex-col justify-between font-inter font-[460] max-[1080px]:static max-[1080px]:pb-8">
      {/* Back on top, the page list pinned to the bottom of the pane */}
      <nav aria-label="Breadcrumb" className="crumb flex items-center gap-1 py-1 w-fit text-[14px] leading-5 tracking-[-0.09px]">
        <Link
          href="/#projects"
          className="flex items-center gap-1 text-[var(--muted-color)] hover:text-[var(--muted-hover-color)] transition-colors"
        >
          <ChevronLeft size={14} strokeWidth={1.25} absoluteStrokeWidth aria-hidden />
          Work
        </Link>
        <span aria-hidden className="text-[var(--muted-color)]">/</span>
        <span aria-current="page" className="min-w-0 truncate text-[var(--muted-hover-color)]">
          {post.title}
        </span>
      </nav>

      <nav aria-label="On this page" className="max-w-40 max-[1080px]:hidden">
        <ul className="m-0 p-0 list-none flex flex-col gap-2">
          {post.sections.map((section) => {
            const active = activeId === section.id
            return (
              <li key={section.id} className="m-0">
                <button
                  type="button"
                  onClick={() => scrollToId(section.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`relative block cursor-pointer border-0 bg-transparent p-0 text-left font-[inherit] text-[14px] leading-[1.2] tracking-[-0.04px] transition-colors ${
                    active
                      ? 'text-[var(--toc-accent)]'
                      : 'text-[var(--toc-color)] hover:text-[var(--toc-active-color)]'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute -left-3 top-1/2 -translate-y-1/2 inline-block w-[5px] h-[5px] rounded-full bg-[var(--toc-accent)] transition-opacity ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  {section.nav ?? section.title}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
