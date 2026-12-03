import { fmtTex } from '../../math/format'
import type { Intervalo } from './conjuntos'
import { maisConst, xMenos } from './galeria'

/** f(x) = A (x − h)² + d, A ≠ 0 */
export type Quad = { A: number; h: number; d: number }

/** Intervalo de restrição I; extremos infinitos com ±Infinity, finitos sempre fechados. */
export type Restricao = { a: number; b: number }

const EPS = 1e-9

export const avaliar = (q: Quad, x: number) => q.A * (x - q.h) * (x - q.h) + q.d

/** f é invertível em I sse o vértice não está no interior de I. */
export function invertivelEm(q: Quad, I: Restricao): boolean {
  return I.b <= q.h + EPS || I.a >= q.h - EPS
}

/** Ramo da parábola onde está I (só faz sentido se for invertível). */
export function ramo(q: Quad, I: Restricao): 'direito' | 'esquerdo' | null {
  if (!invertivelEm(q, I)) return null
  return I.a >= q.h - EPS ? 'direito' : 'esquerdo'
}

/** Contradomínio da restrição de f a I. */
export function contradominioRestrito(q: Quad, I: Restricao): Intervalo {
  const vals: number[] = []
  if (Number.isFinite(I.a)) vals.push(avaliar(q, I.a))
  if (Number.isFinite(I.b)) vals.push(avaliar(q, I.b))
  if (I.a <= q.h && q.h <= I.b) vals.push(q.d)
  const infinito = !Number.isFinite(I.a) || !Number.isFinite(I.b)
  let lo = Math.min(...vals)
  let hi = Math.max(...vals)
  if (infinito) {
    if (q.A > 0) hi = Infinity
    else lo = -Infinity
  }
  return { lo, hi, loF: Number.isFinite(lo), hiF: Number.isFinite(hi) }
}

/** f⁻¹ da restrição invertível. */
export function inversaRestrita(q: Quad, r: 'direito' | 'esquerdo'): (y: number) => number {
  const s = r === 'direito' ? 1 : -1
  return y => {
    const t = (y - q.d) / q.A
    return t < -EPS ? NaN : q.h + s * Math.sqrt(Math.max(0, t))
  }
}

/** Expressão de f⁻¹ em TeX. */
export function inversaTex(q: Quad, r: 'direito' | 'esquerdo'): string {
  let radicando: string
  if (q.A === 1) radicando = xMenos(q.d)
  else if (q.A === -1) radicando = q.d === 0 ? '-x' : `${fmtTex(q.d)} - x`
  else radicando = `\\dfrac{${xMenos(q.d)}}{${fmtTex(q.A)}}`
  const raiz = `\\sqrt{${radicando}}`
  if (q.h === 0) return r === 'direito' ? raiz : `-${raiz}`
  return `${fmtTex(q.h)} ${r === 'direito' ? '+' : '-'} ${raiz}`
}

export function quadTex(q: Quad): string {
  const c = q.A === 1 ? '' : q.A === -1 ? '-' : fmtTex(q.A)
  const quad = q.h === 0 ? 'x^2' : `(${xMenos(q.h)})^2`
  // "4 − x²" lê-se melhor do que "−x² + 4"
  if (q.A === -1 && q.d !== 0) return `${fmtTex(q.d)} - ${quad}`
  return `${c}${quad}${maisConst(q.d)}`
}

/** O maior intervalo que contém x₀ onde f é invertível (x₀ ≠ h). */
export function maiorIntervalo(q: Quad, x0: number): Restricao {
  return x0 > q.h ? { a: q.h, b: Infinity } : { a: -Infinity, b: q.h }
}

export function contem(I: Restricao, x: number): boolean {
  return I.a - EPS <= x && x <= I.b + EPS
}
