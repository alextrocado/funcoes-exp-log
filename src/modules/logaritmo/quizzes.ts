import { rng } from '../../math/equations'

const pick = <T,>(r: () => number, xs: T[]): T => xs[Math.floor(r() * xs.length)]

export type Pergunta = { tex: string; valor: number; tol: number; explicacao: string }

/** "Quanto vale?": logₐ x com a = B^m (ou 1/B^m) e x = Bⁿ; resposta n/m (ou −n/m). */
export function gerarValorLog(seed: number): Pergunta {
  const r = rng(seed)
  for (;;) {
    const B = pick(r, [2, 2, 3, 3, 5, 10])
    const m = B === 10 ? 1 : pick(r, [1, 1, 2, 3])
    const A = Math.pow(B, m)
    if (A > 27 && B !== 10) continue
    const n = pick(r, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6])
    if (Math.pow(B, Math.abs(n)) > 1000) continue
    if (n === 0 && r() < 0.7) continue
    const inverso = A <= 10 && r() < 0.2
    const base = inverso ? `\\frac{1}{${A}}` : String(A)
    const op = !inverso && A === 10 ? '\\log' : `\\log_{${base}}`
    const xTex = n >= 0 ? String(Math.pow(B, n)) : `\\frac{1}{${Math.pow(B, -n)}}`
    const valor = (inverso ? -n : n) / m
    const aTex = inverso ? `\\left(\\frac{1}{${A}}\\right)` : String(A)
    const vTex = fracSimples(inverso ? -n : n, m)
    return {
      tex: `${op} ${xTex}`,
      valor,
      tol: 1e-6,
      explicacao: `${aTex}^{${vTex}}=${xTex}\\ \\Rightarrow\\ ${op} ${xTex}=${vTex}`,
    }
  }
}

function fracSimples(n: number, m: number): string {
  const g = (u: number, v: number): number => (v === 0 ? u : g(v, u % v))
  const k = g(Math.abs(n), m) || 1
  const nn = n / k
  const mm = m / k
  return mm === 1 ? String(nn) : `${nn < 0 ? '-' : ''}\\frac{${Math.abs(nn)}}{${mm}}`
}

const SOMAS: [number, number, number, number][] = [
  [6, 4, 9, 2], [6, 3, 12, 2], [6, 2, 18, 2], [6, 8, 27, 3], [10, 4, 25, 2], [10, 2, 50, 2], [10, 5, 20, 2], [10, 8, 125, 3], [15, 9, 25, 2], [12, 3, 48, 2],
]
const DIFS: [number, number, number, number][] = [
  [2, 24, 3, 3], [3, 54, 2, 3], [2, 40, 5, 3], [5, 50, 2, 2], [3, 45, 5, 2], [2, 12, 3, 2], [10, 500, 5, 2], [2, 56, 7, 3],
]
const POTS: [number, number, number, string][] = [
  // n · log_A r = valor
  [3, 8, 2, '1'], [2, 9, 3, '1'], [3, 4, 2, '\\frac{3}{2}'], [4, 8, 2, '\\frac{4}{3}'], [2, 4, 8, '3'], [3, 27, 9, '2'], [2, 25, 5, '1'], [6, 8, 4, '4'],
]
const MUDANCAS: [number, number][] = [
  [3, 20], [5, 2], [7, 50], [2, 10], [3, 5], [5, 100], [4, 30], [6, 2],
]

const lg = (a: number) => (a === 10 ? '\\log' : `\\log_{${a}}`)

/** Desafio das regras operatórias e mudança de base. */
export function gerarRegra(seed: number): Pergunta {
  const r = rng(seed)
  const tipo = pick(r, ['soma', 'diferenca', 'potencia', 'mudanca'] as const)
  if (tipo === 'soma') {
    const [a, p, q, k] = pick(r, SOMAS)
    return { tex: `${lg(a)} ${p}+${lg(a)} ${q}`, valor: k, tol: 1e-6, explicacao: `${lg(a)}(${p}\\times ${q})=${lg(a)} ${p * q}=${k}` }
  }
  if (tipo === 'diferenca') {
    const [a, p, q, k] = pick(r, DIFS)
    return { tex: `${lg(a)} ${p}-${lg(a)} ${q}`, valor: k, tol: 1e-6, explicacao: `${lg(a)}\\frac{${p}}{${q}}=${lg(a)} ${p / q}=${k}` }
  }
  if (tipo === 'potencia') {
    const [n, A, rr, v] = pick(r, POTS)
    const valor = (n * Math.log(rr)) / Math.log(A)
    return { tex: `${n}\\,${lg(A)} ${rr}`, valor, tol: 1e-6, explicacao: `${lg(A)}\\left(${rr}^{${n}}\\right)=${lg(A)} ${Math.pow(rr, n)}=${v}` }
  }
  const [a, x] = pick(r, MUDANCAS)
  const valor = Math.log(x) / Math.log(a)
  return {
    tex: `${lg(a)} ${x}`,
    valor,
    tol: 0.0051,
    explicacao: `${lg(a)} ${x}=\\frac{\\ln ${x}}{\\ln ${a}}\\approx ${valor.toFixed(2).replace('.', '{,}')}`,
  }
}
