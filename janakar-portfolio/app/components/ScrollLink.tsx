'use client'

import type { ButtonHTMLAttributes } from 'react'
import { scrollToId } from './LenisProvider'

/** An in-page link that glides to an element by id and leaves the URL alone (no `#` in the address). */
export default function ScrollLink({ to, ...rest }: { to: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" onClick={() => scrollToId(to)} {...rest} />
}
