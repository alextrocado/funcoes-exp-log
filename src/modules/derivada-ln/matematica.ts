import { derivadaNum } from '../../math/numeric'

/**
 * Declives das tangentes em pontos simétricos em relação a y = x:
 * m  — tangente ao gráfico de g(x) = ln x em P = (x, ln x);
 * m′ — tangente ao gráfico de f(x) = eˣ em P′ = (ln x, x).
 * Ambos calculados numericamente (declive da tangente), sem usar a fórmula da derivada de ln.
 */
export function declives(x: number): { m: number; mLinha: number; produto: number } {
  if (!(x > 0)) return { m: NaN, mLinha: NaN, produto: NaN }
  const h = Math.min(1e-5, x / 10)
  const m = derivadaNum(Math.log, x, h)
  const mLinha = derivadaNum(Math.exp, Math.log(x))
  return { m, mLinha, produto: m * mLinha }
}

/** Ponto da reflexão em y = x interpolada: t = 0 dá (x, y); t = 1 dá (y, x). */
export function refletir(t: number, x: number, y: number): [number, number] {
  return [(1 - t) * x + t * y, (1 - t) * y + t * x]
}

/** Ordenada na origem da tangente ao gráfico de ln em (x, ln x): ln x − 1. */
export function ordenadaOrigemTangente(x: number): number {
  const { m } = declives(x)
  return Math.log(x) - m * x
}

/** Desafio "a tangente passa pela origem": só acontece em x = e. */
export const tangentePelaOrigem = (x: number): boolean => Math.abs(x - Math.E) < 0.03
