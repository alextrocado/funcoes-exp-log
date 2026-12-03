import { rng } from '../../math/equations'

/*
 * Soluções exatas (t ≥ 0) das equações f(t) = k usadas na resolução gráfica.
 * Devolvem null quando a equação não tem solução com t ≥ 0.
 */

/** Newton: Ta + (T0 − Ta)·e^(−kt) = T  ⇔  t = ln((T0 − Ta)/(T − Ta)) / k */
export function tempoCafe(Ta: number, T0: number, k: number, T: number): number | null {
  if (!(k > 0) || T0 === Ta) return null
  const q = (T - Ta) / (T0 - Ta)
  if (!(q > 0 && q <= 1)) return null
  return -Math.log(q) / k + 0 // + 0 evita −0
}

/** N0·(1/2)^(t/M) = N  ⇔  t = M·log₂(N0/N) */
export function tempoDecaimento(N0: number, M: number, N: number): number | null {
  if (!(N0 > 0 && M > 0) || !(N > 0 && N <= N0)) return null
  return M * Math.log2(N0 / N)
}

/** C0·(1 + r/n)^(n·t) = C (n = Infinity: capitalização contínua C0·e^(rt)) */
export function tempoJuro(C0: number, r: number, n: number, C: number): number | null {
  if (!(C0 > 0 && r > 0) || !(C >= C0)) return null
  const lnFator = n === Infinity ? r : n * Math.log(1 + r / n)
  return Math.log(C / C0) / lnFator
}

/** Capital ao fim de t anos (n = Infinity: contínua). */
export function capital(C0: number, r: number, n: number, t: number): number {
  return n === Infinity ? C0 * Math.exp(r * t) : C0 * Math.pow(1 + r / n, n * t)
}

/** Taxa efetiva anual (n = Infinity: e^r − 1). */
export function efetiva(r: number, n: number): number {
  return n === Infinity ? Math.exp(r) - 1 : Math.pow(1 + r / n, n) - 1
}

/** Taxa anual nominal r tal que C0·(1 + r/n)^(n·t) = C. */
export function taxaNominal(C0: number, C: number, n: number, t: number): number {
  if (n === Infinity) return Math.log(C / C0) / t
  return n * (Math.pow(C / C0, 1 / (n * t)) - 1)
}

/** A = K/P0 − 1, para que P(0) = P0 no modelo logístico P(t) = K / (1 + A·e^(−rt)). */
export const constanteA = (K: number, P0: number) => K / P0 - 1

/** Logística: K/(1 + A·e^(−rt)) = P  ⇔  t = ln(A·P/(K − P)) / r  (P entre P0 e K). */
export function tempoLogistica(K: number, P0: number, r: number, P: number): number | null {
  if (!(K > 0 && P0 > 0 && r > 0) || P0 === K) return null
  const A = constanteA(K, P0)
  const lo = Math.min(P0, K)
  const hi = Math.max(P0, K)
  if (!(P >= lo && P <= hi) || P === K) return null
  const t = Math.log((A * P) / (K - P)) / r
  return t < 0 ? (t > -1e-12 ? 0 : null) : t
}

/** Exponencial P0·e^(rt) = P  ⇔  t = ln(P/P0)/r */
export function tempoExponencial(P0: number, r: number, P: number): number | null {
  if (!(P0 > 0 && r > 0) || !(P >= P0)) return null
  return Math.log(P / P0) / r
}

/** Ponto de inflexão da logística (crescimento mais rápido): P = K/2, t = ln(A)/r; null se não ocorrer com t ≥ 0. */
export function inflexaoLogistica(K: number, P0: number, r: number): { t: number; P: number } | null {
  const A = constanteA(K, P0)
  if (!(A >= 1 && r > 0)) return null
  return { t: Math.log(A) / r, P: K / 2 }
}

// ---------- desafios ----------

export type DesafioCafe = { Ta: number; T0: number; k: number; alto: number; baixo: number; resposta: number }

/** Janela em que se pode beber o café: tempo entre chegar a `alto` °C e a `baixo` °C. */
export function desafioCafe(seed: number): DesafioCafe {
  const r = rng(seed)
  const Ta = [18, 20, 22][Math.floor(r() * 3)]
  const T0 = [85, 90, 95][Math.floor(r() * 3)]
  const k = [0.04, 0.05, 0.06][Math.floor(r() * 3)]
  const alto = [65, 70, 75][Math.floor(r() * 3)]
  const baixo = [45, 50, 55][Math.floor(r() * 3)]
  const resposta = (tempoCafe(Ta, T0, k, baixo) as number) - (tempoCafe(Ta, T0, k, alto) as number)
  return { Ta, T0, k, alto, baixo, resposta }
}

export type DesafioC14 = { pct: number; resposta: number }

export const MEIA_VIDA_C14 = 5730

/** Datação por carbono-14: percentagem restante → idade em anos. */
export function desafioC14(seed: number): DesafioC14 {
  const r = rng(seed)
  const pct = 5 * (2 + Math.floor(r() * 17)) // 10 % … 90 %
  return { pct, resposta: tempoDecaimento(100, MEIA_VIDA_C14, pct) as number }
}

export type DesafioTaxa = { C0: number; n: number; t: number; r: number; C: number }

/** Taxa nominal: de C0 a C em t anos, com capitalização n; r é um múltiplo de 0,25 %. */
export function desafioTaxa(seed: number): DesafioTaxa {
  const g = rng(seed)
  const C0 = 1000
  const n = [1, 2, 4, 12][Math.floor(g() * 4)]
  const t = [5, 8, 10, 12, 15][Math.floor(g() * 5)]
  const r = (2 + 0.25 * Math.floor(g() * 17)) / 100 // 2 % … 6 %
  const C = Math.round(capital(C0, r, n, t) * 100) / 100
  return { C0, n, t, r, C }
}

export type DesafioPop = { K: number; P0: number; r: number; P: number; resposta: number }

/** Logística: quando é que a população atinge P? */
export function desafioPop(seed: number): DesafioPop {
  const g = rng(seed)
  const K = [800, 1000, 1200, 1500][Math.floor(g() * 4)]
  const P0 = [20, 40, 50, 100][Math.floor(g() * 4)]
  const r = [0.3, 0.4, 0.5, 0.6][Math.floor(g() * 4)]
  const P = Math.round((K * [0.5, 0.6, 0.75, 0.9][Math.floor(g() * 4)]) / 10) * 10
  return { K, P0, r, P, resposta: tempoLogistica(K, P0, r, P) as number }
}

/** Lê um número escrito por um aluno ("2,5", "2.5", "1 500"). */
export function lerNumero(s: string): number {
  const t = s.trim().replace(/[\s  ]/g, '').replace('−', '-').replace(',', '.')
  if (t === '' || !/^[-+]?\d*\.?\d+$/.test(t)) return NaN
  return parseFloat(t)
}
