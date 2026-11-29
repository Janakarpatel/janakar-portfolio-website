/** One content unit: project, writing, or blog. */
export type PostKind = 'project' | 'writing' | 'blog'

export type PostBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'code'; code: string; language?: string; caption?: string }
  /** Animated Stageshow scene, registered in app/components/demos/Demo.tsx */
  | { type: 'demo'; id: string; alt: string; caption?: string }
  /** Short columns under a heading (project pages only) */
  | { type: 'points'; items: { title: string; text: string }[] }
  /** A picture over a title and a few lines; neighbouring splits sit side by side (project pages only) */
  | { type: 'split'; title: string; text: string; src: string; alt: string }
  /** Autoplay muted looping clip with unobtrusive pause/replay controls */
  | { type: 'video'; src: string; alt: string; caption?: string }
  /** Asymmetric 60% visual | 40% bottom-aligned editorial row */
  | { type: 'flow'; title: string; text: string; src: string; alt: string; video?: boolean }
  /** Guiding question or constraint callout */
  | { type: 'quote'; text: string }
  /** Repo cards: a title and a line of text, with the link as its own row (project pages only) */
  | { type: 'repos'; items: { title: string; text: string; href: string; cta?: string }[] }
  /** Three-column numeric outcome strip */
  | { type: 'metrics'; items: { value: string; label: string; detail?: string }[] }

export type PostSection = {
  id: string
  /** In-page heading, unique per post */
  title: string
  /** Optional shorter label for the left nav; defaults to title */
  nav?: string
  /** Small marker above the heading on project pages ("Overview", "Problem") */
  label?: string
  blocks: PostBlock[]
}

export type PostFootnote = {
  id: string
  text: string
}

export type PostMeta = {
  label: string
  items: { text: string; href?: string }[]
}

export type PostHero = {
  /** Four stops for the cover gradient, darkest and most saturated first */
  colors: [string, string, string, string]
  /** The one accent used on the whole page */
  accent: string
  /** Project mark shown above the title on the cover */
  logo?: string
  /** Optional 16:9 looping product reel rendered inside the cover frame */
  video?: string
  /** Optional Stageshow scene id (see demos/Demo.tsx) rendered in the cover frame instead of a video */
  demo?: string
  /** Optional Stageshow scene id that plays once before `demo` */
  intro?: string
}

export type Post = {
  slug: string
  kind: PostKind
  title: string
  /** Display date, e.g. "27 August, 2023" */
  date: string
  /** Compact list date, e.g. "27/08 / 2023" */
  listDate: string
  summary: string
  /** Project pages: the statement under the cover */
  headline?: string
  hero?: PostHero
  meta?: PostMeta[]
  sections: PostSection[]
  /** Small asides at the bottom */
  footnotes?: PostFootnote[]
}
