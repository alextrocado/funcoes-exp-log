import { derivadaNum } from '../../math/numeric'

/** Declive da tangente ao gráfico de y = aˣ no ponto de abcissa x (derivada numérica). */
export function declive(a: number, x: number): number {
  return derivadaNum(t => Math.pow(a, t), x)
}

/**
 * Distância entre os gráficos de y = aˣ e da sua derivada em [lo, hi]:
 * max |aˣ − (aˣ)′|, com a derivada calculada como declive da tangente.
 * Devolve também a abcissa onde a distância é máxima.
 */
export function distanciaMax(a: number, lo = -2, hi = 2, n = 400): { d: number; x: number } {
  let d = -1
  let xm = lo
  for (let i = 0; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n
    const v = Math.abs(Math.pow(a, x) - declive(a, x))
    if (v > d) {
      d = v
      xm = x
    }
  }
  return { d, x: xm }
}

/** Quociente (declive da tangente) / (ordenada do ponto): não depende de x (é ln a). */
export function quociente(a: number, x: number): number {
  return declive(a, x) / Math.pow(a, x)
}

/** Tolerância do plano: as curvas "coincidem" quando |a − e| < 0,005. */
export const coincidem = (a: number): boolean => Math.abs(a - Math.E) < 0.005

/** (1 + 1/n)ⁿ, calculado de forma estável para n grande. */
export function aproxE(n: number): number {
  if (!(n > 0)) return NaN
  return Math.exp(n * Math.log1p(1 / n))
}

/** Soma parcial da série de Euler: 1/0! + 1/1! + … + 1/k!. */
export function serieEuler(k: number): number {
  let s = 0
  let termo = 1
  for (let i = 0; i <= k; i++) {
    if (i > 0) termo /= i
    s += termo
  }
  return s
}

const E_TXT = '2.71828182845904523536'

/** Nº de casas decimais certas de v como aproximação de e (comparação por truncatura). */
export function casasCertas(v: number): number {
  if (!Number.isFinite(v)) return 0
  const s = v.toFixed(14)
  if (s.slice(0, 2) !== '2.') return 0
  let k = 0
  while (k < 13 && s[2 + k] === E_TXT[2 + k]) k++
  return k
}

/** Menor n natural com (1 + 1/n)ⁿ ≥ alvo (alvo < e). */
export function menorN(alvo: number): number {
  if (!(alvo < Math.E)) return NaN
  let n = 1
  while (aproxE(n) < alvo) n++
  return n
}

/** Lê um número escrito pelo aluno: "0,25", "0.25", "−3", "1/4", "-2/3". Devolve NaN se não for válido. */
export function lerNumero(txt: string): number {
  const s = txt.trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(',', '.')
  if (s === '') return NaN
  const fr = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(s)
  if (fr) {
    const den = parseFloat(fr[2])
    return den === 0 ? NaN : parseFloat(fr[1]) / den
  }
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? parseFloat(s) : NaN
}

/** Inteiro com espaços a separar os milhares (norma portuguesa): 31 536 000. */
export function fmtInteiro(n: number): string {
  if (!Number.isFinite(n)) return '—'
  const s = String(Math.round(Math.abs(n)))
  const g = s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') : s
  return (n < 0 ? '−' : '') + g
}

/** Estimativa do n de que (1 + 1/n)ⁿ precisa para ter c casas decimais certas de e (erro ≈ e/(2n)). */
export function nParaCasas(c: number): number {
  const p = Math.pow(10, c)
  const trunc = Math.floor(Math.E * p) / p
  return Math.ceil(Math.E / (2 * (Math.E - trunc)))
}
