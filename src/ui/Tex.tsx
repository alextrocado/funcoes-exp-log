import katex from 'katex'
import 'katex/dist/katex.min.css'
import { useMemo } from 'react'

export function texHtml(tex: string, bloco = false): string {
  return katex.renderToString(tex, { throwOnError: false, displayMode: bloco, strict: false })
}

/** Fórmula em KaTeX. */
export function Tex({ children, bloco = false, className }: { children: string; bloco?: boolean; className?: string }) {
  const html = useMemo(() => texHtml(children, bloco), [children, bloco])
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
