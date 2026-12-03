import { fmtTex } from '../../math/format'

/** Intervalo real; loF/hiF indicam extremo fechado (ignorado quando o extremo é infinito). */
export type Intervalo = { lo: number; hi: number; loF: boolean; hiF: boolean }
/** União de intervalos disjuntos, por ordem crescente. */
export type Conjunto = Intervalo[]

const INF = Infinity

export const R: Conjunto = [{ lo: -INF, hi: INF, loF: false, hiF: false }]
export const semPonto = (c: number): Conjunto => [
  { lo: -INF, hi: c, loF: false, hiF: false },
  { lo: c, hi: INF, loF: false, hiF: false },
]
export const desde = (a: number, fechado: boolean): Conjunto => [{ lo: a, hi: INF, loF: fechado, hiF: false }]
export const ate = (b: number, fechado: boolean): Conjunto => [{ lo: -INF, hi: b, loF: false, hiF: fechado }]
export const unitario = (v: number): Conjunto => [{ lo: v, hi: v, loF: true, hiF: true }]

export function pertence(c: Conjunto, x: number): boolean {
  return c.some(i => {
    const okLo = x > i.lo || (i.loF && x === i.lo)
    const okHi = x < i.hi || (i.hiF && x === i.hi)
    return okLo && okHi
  })
}

function extremo(x: number): string {
  if (x === INF) return '+\\infty'
  if (x === -INF) return '-\\infty'
  return fmtTex(x)
}

export function intervaloTex(i: Intervalo): string {
  if (i.lo === i.hi) return `\\{${fmtTex(i.lo)}\\}`
  const a = extremo(i.lo)
  const b = extremo(i.hi)
  const sep = a.includes('{,}') || b.includes('{,}') ? ';\\,' : ',\\,'
  const abre = i.loF && Number.isFinite(i.lo) ? '[' : ']'
  const fecha = i.hiF && Number.isFinite(i.hi) ? ']' : '['
  return `\\left${abre}${a}${sep}${b}\\right${fecha}`
}

/** Escrita habitual nas escolas portuguesas: ℝ, ℝ⁺, ℝ₀⁺, ℝ⁻, ℝ₀⁻, ℝ \ {c}, ou intervalos. */
export function conjuntoTex(c: Conjunto): string {
  if (c.length === 1) {
    const i = c[0]
    if (i.lo === -INF && i.hi === INF) return '\\mathbb{R}'
    if (i.lo === 0 && i.hi === INF) return i.loF ? '\\mathbb{R}_0^+' : '\\mathbb{R}^+'
    if (i.lo === -INF && i.hi === 0) return i.hiF ? '\\mathbb{R}_0^-' : '\\mathbb{R}^-'
    return intervaloTex(i)
  }
  if (c.length === 2 && c[0].lo === -INF && c[1].hi === INF && c[0].hi === c[1].lo && !c[0].hiF && !c[1].loF) {
    return `\\mathbb{R}\\setminus\\{${fmtTex(c[0].hi)}\\}`
  }
  return c.map(intervaloTex).join('\\cup')
}

/** Transformação da reflexão em y = x, a meio caminho t ∈ [0, 1] (t = 1 é a reflexão completa). */
export function refletir(x: number, y: number, t: number): [number, number] {
  return [(1 - t) * x + t * y, (1 - t) * y + t * x]
}

/** Par ordenado em TeX: "(2, 3)" ou "(1{,}5;\,2)" quando há vírgulas decimais. */
export function parTex(x: number, y: number): string {
  const a = fmtTex(x)
  const b = fmtTex(y)
  return `(${a}${a.includes('{,}') || b.includes('{,}') ? ';\\,' : ',\\,'}${b})`
}

/** Par ordenado em texto simples. */
export function parTexto(a: string, b: string): string {
  return `(${a}${a.includes(',') || b.includes(',') ? '; ' : ', '}${b})`
}
