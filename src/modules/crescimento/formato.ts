import { fmt, fmtTex } from '../../math/format'

function agrupa(r: number, sep: string): string {
  const s = String(Math.abs(r))
  if (s.length <= 4) return s
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, sep)
}

/** Inteiro em notação PT: espaço entre classes a partir de 10 000; notação científica a partir de 10⁹. */
export function fmtInteiro(x: number): string {
  if (!Number.isFinite(x)) return fmt(x)
  const r = Math.round(x)
  if (Math.abs(r) >= 1e9) return fmt(x, 2)
  return (r < 0 ? '−' : '') + agrupa(r, ' ')
}

/** Versão KaTeX de `fmtInteiro`. */
export function texInteiro(x: number): string {
  if (!Number.isFinite(x)) return fmtTex(x)
  const r = Math.round(x)
  if (Math.abs(r) >= 1e9) return fmtTex(x, 2)
  return (r < 0 ? '-' : '') + agrupa(r, '\\,')
}
