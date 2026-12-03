import type { Equacao, TipoEquacao } from '../../math/equations'
import type { Janela } from '../../plot/Plot'
import { fmt } from '../../math/format'
import { lerNumero } from '../laboratorio/partilhado/texto'

/** Menor x em [lo, hi] onde f é finita (fronteira esquerda do domínio); null se nunca é. */
export function fronteiraDominio(f: (x: number) => number, lo: number, hi: number): number | null {
  const n = 400
  let ant = lo
  if (Number.isFinite(f(lo))) return lo
  for (let i = 1; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n
    if (Number.isFinite(f(x))) {
      let a = ant
      let b = x
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2
        if (Number.isFinite(f(m))) b = m
        else a = m
      }
      return b
    }
    ant = x
  }
  return null
}

const ehLog = (t: TipoEquacao) => t === 'log-def' || t === 'log-props'

/** Janela do gráfico que mostra a(s) solução(ões), a fronteira do domínio e as soluções rejeitadas. */
export function janelaEquacao(eq: Equacao, tipo: TipoEquacao): Janela {
  const s = eq.solucoes[0]
  const xs = [...eq.solucoes, ...(ehLog(tipo) ? eq.rejeitadas : [])]
  let xMin = Math.min(...xs) - 3
  let xMax = Math.max(...xs) + 3
  if (ehLog(tipo)) {
    const L = fronteiraDominio(eq.f, xMin - 20, xMax)
    if (L !== null) xMin = Math.min(xMin, L - 1.5)
  }
  if (xMax - xMin < 7) {
    const m = (xMin + xMax) / 2
    xMin = m - 3.5
    xMax = m + 3.5
  }
  let yMin: number
  let yMax: number
  if (tipo === 'exp-base') {
    const y = eq.f(s)
    yMin = -0.35 * y
    yMax = 2.6 * y
  } else if (tipo === 'exp-mudanca') {
    let lo = 0
    for (let i = 0; i <= 200; i++) {
      const v = eq.f(xMin + ((xMax - xMin) * i) / 200)
      if (Number.isFinite(v)) lo = Math.min(lo, v)
    }
    yMin = Math.min(lo, -1) * 1.25
    yMax = Math.max(3, -yMin * 0.8)
  } else {
    const k = eq.g(s)
    yMin = Math.min(-1.5, k - 4.5)
    yMax = Math.max(1.5, k + 2.5)
  }
  return { xMin, xMax, yMin, yMax }
}

/** Lê "x = 3", "3", "−1/2"… */
export function lerSolucao(s: string): number | null {
  return lerNumero(s.replace(/^\s*x\s*=\s*/i, ''))
}

/** Verifica a resposta do aluno, com uma pista por substituição. */
export function verificarSolucao(eq: Equacao, tipo: TipoEquacao, v: number | null): { ok: boolean; dica: string } {
  if (v === null) return { ok: false, dica: 'Escreve um número (por exemplo 3, −2 ou 1/2).' }
  if (eq.solucoes.some(s => Math.abs(s - v) < 1e-6)) return { ok: true, dica: `x = ${fmt(v)} é a solução: confirma no gráfico a abcissa do ponto de interseção.` }
  if (ehLog(tipo) && eq.rejeitadas.some(r => Math.abs(r - v) < 1e-6))
    return { ok: false, dica: `x = ${fmt(v)} resolve a equação do 2.º grau, mas não pertence ao domínio da equação inicial (aparece o logaritmo de um número negativo). Tem de ser rejeitada.` }
  const fv = eq.f(v)
  if (!Number.isFinite(fv)) return { ok: false, dica: `x = ${fmt(v)} não pertence ao domínio da equação.` }
  return { ok: false, dica: `Substitui: com x = ${fmt(v)} o 1.º membro vale ${fmt(fv, 3)} e o 2.º vale ${fmt(eq.g(v), 3)}. Não são iguais.` }
}

/** Em 'log-props' (logₐ x + logₐ(x+q) = k) devolve a, q, k a partir do TeX. */
export function lerLogProps(tex: string): { a: number; q: number; k: number } | null {
  const m = tex.match(/^\\log_\{(\d+)\}\(x\)\+\\log_\{\d+\}\(x([+-]\d+)?\)=(-?\d+)$/)
  if (!m) return null
  return { a: Number(m[1]), q: m[2] ? Number(m[2]) : 0, k: Number(m[3]) }
}
