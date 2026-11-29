import type { CSSProperties } from 'react'
import Image from 'next/image'
import { ArrowUpRight, CornerDownLeft, Github, Store } from 'lucide-react'
import PostIndex from '@/app/components/PostIndex'
import ScrollLink from '@/app/components/ScrollLink'
import type { Post, PostBlock } from '@/content'
import ProjectRichText from '@/app/components/ProjectRichText'
import CodeBlock from '@/app/components/CodeBlock'
import Demo from '@/app/components/demos/Demo'
import Footer from '@/app/components/Footer'
import CaseVideo from './CaseVideo'
import IntroDemo from './IntroDemo'
import './project.css'

function Picture({ src, alt }: { src: string; alt: string }) {
  const isSvg = src.endsWith('.svg')
  return (
    <div className="cs-tile">
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={900}
        quality={92}
        unoptimized={isSvg}
        sizes="(max-width: 768px) 100vw, 50vw"
      />
    </div>
  )
}

function Block({ block }: { block: PostBlock }) {
  switch (block.type) {
    case 'p':
      return (
        <p className="cs-p">
          <ProjectRichText text={block.text} />
        </p>
      )
    case 'h3':
      return <h3 className="cs-h3">{block.text}</h3>
    case 'points':
      return (
        <ul className="cs-points">
          {block.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>
                <ProjectRichText text={item.text} />
              </p>
            </li>
          ))}
        </ul>
      )
    case 'split':
      return (
        <div className="cs-split">
          <Picture src={block.src} alt={block.alt} />
          <div className="cs-split-text">
            <h3>{block.title}</h3>
            <p>
              <ProjectRichText text={block.text} />
            </p>
          </div>
        </div>
      )
    case 'image':
      return (
        <figure className="cs-figure">
          <Picture src={block.src} alt={block.alt} />
          {block.caption ? <figcaption><ProjectRichText text={block.caption} /></figcaption> : null}
        </figure>
      )
    case 'demo':
      return (
        <figure className="cs-figure">
          <Demo id={block.id} alt={block.alt} />
          {block.caption ? <figcaption><ProjectRichText text={block.caption} /></figcaption> : null}
        </figure>
      )
    case 'video':
      return (
        <figure className="cs-figure">
          <div className="cs-tile">
            <CaseVideo src={block.src} alt={block.alt} />
          </div>
          {block.caption ? <figcaption><ProjectRichText text={block.caption} /></figcaption> : null}
        </figure>
      )
    case 'flow':
      return (
        <div className="cs-flow">
          <div className="cs-flow-media">
            {block.video ? (
              <div className="cs-tile">
                <CaseVideo src={block.src} alt={block.alt} />
              </div>
            ) : (
              <Picture src={block.src} alt={block.alt} />
            )}
          </div>
          <div className="cs-flow-text">
            <h3>{block.title}</h3>
            <p>
              <ProjectRichText text={block.text} />
            </p>
          </div>
        </div>
      )
    case 'quote':
      return (
        <blockquote className="cs-quote">
          <ProjectRichText text={block.text} />
        </blockquote>
      )
    case 'repos':
      return (
        <ul className="cs-repos">
          {block.items.map((item) => {
            const Logo = item.href.includes('github.com') ? Github : Store
            return (
              <li key={item.href}>
                <a className="cs-repo" href={item.href} target="_blank" rel="noopener noreferrer">
                  <h3>{item.title}</h3>
                  <p>
                    <ProjectRichText text={item.text} />
                  </p>
                  <span className="cs-repo-link">
                    <Logo size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      {item.cta ?? 'View on GitHub'}
                      <span className="sr-only">: {item.title}, opens in a new tab</span>
                    </span>
                    <ArrowUpRight className="cs-repo-arrow" size={16} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      )
    case 'metrics':
      return (
        <ul className="cs-metrics">
          {block.items.map((item) => (
            <li key={item.label}>
              <div className="cs-metric-value">{item.value}</div>
              <div className="cs-metric-label">{item.label}</div>
              {item.detail ? <div className="cs-metric-detail">{item.detail}</div> : null}
            </li>
          ))}
        </ul>
      )
    case 'code':
      return <CodeBlock code={block.code} language={block.language} caption={block.caption} />
  }
}

/** Neighbouring split blocks sit side by side as a pair. */
function group(blocks: PostBlock[]) {
  const out: (PostBlock | PostBlock[])[] = []
  for (const b of blocks) {
    const last = out[out.length - 1]
    if (b.type !== 'split') out.push(b)
    else if (Array.isArray(last)) last.push(b)
    else out.push([b])
  }
  return out
}

/** Case-study layout for projects: cover, headline, facts, then the story in sections. */
export default function ProjectPage({ post }: { post: Post }) {
  const [c1, c2, c3, c4] = post.hero?.colors ?? ['#2b6cf0', '#6a67dc', '#8f7be8', '#f0a58a']
  const style = {
    '--cs-c1': c1,
    '--cs-c2': c2,
    '--cs-c3': c3,
    '--cs-c4': c4,
    '--cs-accent': post.hero?.accent ?? c1,
  } as CSSProperties

  return (
    <div className="cs-page" style={style}>
      <PostIndex post={post} />

      <div className="cs-body">
        <div className={`cs-hero${post.hero?.video || post.hero?.demo ? ' cs-hero--video' : ''}`}>
          {post.hero?.demo ? (
            <div className="cs-hero-video">
              <IntroDemo intro={post.hero.intro} id={post.hero.demo} alt={`${post.title} extension demo: clicking the toolbar icon shows a dialog that flags one headline as clickbait and clears another as not clickbait`} />
            </div>
          ) : post.hero?.video ? (
            <CaseVideo
              src={post.hero.video}
              alt={`${post.title} live extension demo`}
              className="cs-hero-video"
            />
          ) : (
            <>
              {post.hero?.logo ? (
                <Image src={post.hero.logo} alt="" width={128} height={128} className="cs-logo" priority />
              ) : null}
              <h1>{post.title}</h1>
            </>
          )}
        </div>

        <main className="cs-wrap">
          <header className="cs-intro cs-reveal">
            {post.hero?.video || post.hero?.demo ? <h1 className="sr-only">{post.title}</h1> : null}
            {post.headline ? <p className="cs-headline">{post.headline}</p> : null}
            <p className="cs-summary">
              <ProjectRichText text={post.summary} />
            </p>
            {post.meta && post.meta.length > 0 ? (
              <dl className="cs-meta">
                {post.meta.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    {m.items.map((item) => (
                      <dd key={item.text}>
                        {item.href ? (
                          <a href={item.href} target="_blank" rel="noopener noreferrer" className="basic-link">
                            {item.text}
                          </a>
                        ) : (
                          item.text
                        )}
                      </dd>
                    ))}
                  </div>
                ))}
              </dl>
            ) : null}
          </header>

          {post.sections.map((section) => (
            <section key={section.id} id={section.id} className="cs-section">
              <div className="cs-reveal">
                {section.label ? (
                  <p className="cs-label">{section.label}</p>
                ) : null}
                <h2>{section.title}</h2>
              </div>
              {group(section.blocks).map((item, i) => (
                <div key={i} className="cs-reveal">
                  {Array.isArray(item) ? (
                    <div className="cs-pair">
                      {item.map((block, j) => (
                        <Block key={j} block={block} />
                      ))}
                    </div>
                  ) : (
                    <Block block={item} />
                  )}
                </div>
              ))}
            </section>
          ))}

          {post.footnotes && post.footnotes.length > 0 ? (
            <section className="footnotes" data-footnotes>
              <h2 id="footnote-label" className="sr-only">
                Footnotes
              </h2>
              <ol>
                {post.footnotes.map((fn) => (
                  <li key={fn.id} id={`fn-${fn.id}`}>
                    <ProjectRichText text={fn.text} />{' '}
                    <ScrollLink to={`fnref-${fn.id}`} className="basic-link" aria-label={`Back to reference ${fn.id}`}>
                      <CornerDownLeft size={12} strokeWidth={1.5} aria-hidden className="inline align-[-1px]" />
                    </ScrollLink>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </main>
      </div>

      <Footer />
    </div>
  )
}
