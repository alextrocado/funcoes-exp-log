import { rng } from '../../math/equations'

/** P(t) = P0 · 2^(t / T): população que duplica a cada T horas. */
export const bacterias = (P0: number, T: number) => (t: number) => P0 * Math.pow(2, t / T)

/** Menor número inteiro de horas h ≥ 0 com P(h) > limite (null se não acontecer até `max`). */
export function horasParaUltrapassar(P0: number, T: number, limite: number, max = 1000): number | null {
  const P = bacterias(P0, T)
  for (let h = 0; h <= max; h++) if (P(h) > limite) return h
  return null
}

/** Menor n inteiro ≥ 0 com E0·aⁿ > L0 + k·n (null se não acontecer até `max`). */
export function primeiroUltrapassa(L0: number, k: number, E0: number, a: number, max = 500): number | null {
  for (let n = 0; n <= max; n++) if (E0 * Math.pow(a, n) > L0 + k * n) return n
  return null
}

/** Tempo que uma quantidade que diminui p (em [0, 1[) por hora leva a passar a metade: ln 2 / (−ln(1 − p)). */
export function tempoMetade(p: number): number {
  if (!(p > 0 && p < 1)) return NaN
  return Math.log(2) / -Math.log(1 - p)
}

/** Posições em espiral de girassol (colónia que cresce do centro para fora), raio ∝ √i. */
export function girassol(n: number, espaco = 1): [number, number][] {
  const ang = Math.PI * (3 - Math.sqrt(5))
  const res: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const r = espaco * Math.sqrt(i + 0.5)
    res.push([r * Math.cos(i * ang), r * Math.sin(i * ang)])
  }
  return res
}

/** Para cada i ≥ 1, o índice j < i mais próximo (a "célula-mãe" de onde nasce a célula i). */
export function progenitores(pos: [number, number][]): number[] {
  const res = [0]
  for (let i = 1; i < pos.length; i++) {
    let melhor = 0
    let d = Infinity
    for (let j = 0; j < i; j++) {
      const dd = (pos[i][0] - pos[j][0]) ** 2 + (pos[i][1] - pos[j][1]) ** 2
      if (dd < d) {
        d = dd
        melhor = j
      }
    }
    res.push(melhor)
  }
  return res
}

/**
 * Quantos pontos desenhar para P bactérias, com no máximo `max` pontos:
 * cada ponto representa 2^k bactérias, com k o menor inteiro ≥ 0 tal que P / 2^k ≤ max.
 */
export function escalaPontos(P: number, max = 512): { k: number; pontos: number } {
  if (!(P > 0) || !Number.isFinite(P)) return { k: 0, pontos: 0 }
  let k = 0
  while (P / Math.pow(2, k) > max) k++
  return { k, pontos: Math.round(P / Math.pow(2, k)) }
}

export type DesafioMilhao = { P0: number; T: number; resposta: number }

/** Desafio "1 milhão": parâmetros com resposta entre 6 e 24 horas. */
export function desafioMilhao(seed: number): DesafioMilhao {
  const r = rng(seed)
  const P0s = [1, 2, 5, 10, 20, 50, 100, 200, 500]
  const Ts = [0.5, 0.75, 1, 1.25, 1.5]
  for (;;) {
    const P0 = P0s[Math.floor(r() * P0s.length)]
    const T = Ts[Math.floor(r() * Ts.length)]
    const h = horasParaUltrapassar(P0, T, 1e6)
    if (h !== null && h >= 6 && h <= 24) return { P0, T, resposta: h }
  }
}

export type DesafioCorrida = { L0: number; k: number; E0: number; a: number; resposta: number }

/** Desafio "Qual cresce mais depressa?": a linear começa à frente; a exponencial ultrapassa-a entre n = 4 e n = 12. */
export function desafioCorrida(seed: number): DesafioCorrida {
  const r = rng(seed)
  for (;;) {
    const L0 = 10 * (2 + Math.floor(r() * 9)) // 20…100
    const k = 5 * (2 + Math.floor(r() * 9)) // 10…50
    const E0 = 1 + Math.floor(r() * 5) // 1…5
    const a = [1.5, 2, 2.5, 3][Math.floor(r() * 4)]
    const n = primeiroUltrapassa(L0, k, E0, a)
    if (n !== null && n >= 4 && n <= 12) return { L0, k, E0, a, resposta: n }
  }
}

/** Lê um número escrito por um aluno ("2,5", "2.5", " 17 "). */
export function lerNumero(s: string): number {
  const t = s.trim().replace(/\s/g, '').replace('−', '-').replace(',', '.')
  if (t === '' || !/^[-+]?\d*\.?\d+$/.test(t)) return NaN
  return parseFloat(t)
}
