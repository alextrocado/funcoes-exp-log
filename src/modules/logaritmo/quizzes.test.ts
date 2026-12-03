import { describe, it, expect } from 'vitest'
import { gerarRegra, gerarValorLog } from './quizzes'

describe('gerarValorLog', () => {
  it('o valor é mesmo o logaritmo pedido', () => {
    for (let s = 1; s <= 300; s++) {
      const q = gerarValorLog(s)
      const m = q.tex.match(/^\\log(?:_\{(?:\\frac\{1\}\{(\d+)\}|(\d+))\})? (?:\\frac\{1\}\{(\d+)\}|(\d+))$/)
      expect(m, q.tex).not.toBeNull()
      const a = m![1] ? 1 / Number(m![1]) : m![2] ? Number(m![2]) : 10
      const x = m![3] ? 1 / Number(m![3]) : Number(m![4])
      expect(q.valor).toBeCloseTo(Math.log(x) / Math.log(a), 9)
      expect(q.explicacao).not.toMatch(/NaN|undefined/)
    }
  })
})

describe('gerarRegra', () => {
  it('valores corretos para todos os tipos', () => {
    const vistos = new Set<string>()
    for (let s = 1; s <= 300; s++) {
      const q = gerarRegra(s)
      vistos.add(q.tol > 0.001 ? 'aprox' : 'exato')
      // recalcula a partir do TeX
      const lg = (a: string, x: string) => Math.log(Number(x)) / Math.log(a === undefined ? 10 : Number(a))
      let m
      if ((m = q.tex.match(/^\\log(?:_\{(\d+)\})? (\d+)\+\\log(?:_\{\d+\})? (\d+)$/))) expect(q.valor).toBeCloseTo(lg(m[1], m[2]) + lg(m[1], m[3]), 9)
      else if ((m = q.tex.match(/^\\log(?:_\{(\d+)\})? (\d+)-\\log(?:_\{\d+\})? (\d+)$/))) expect(q.valor).toBeCloseTo(lg(m[1], m[2]) - lg(m[1], m[3]), 9)
      else if ((m = q.tex.match(/^(\d+)\\,\\log_\{(\d+)\} (\d+)$/))) {
        expect(q.valor).toBeCloseTo(Number(m[1]) * lg(m[2], m[3]), 9)
        expect(Math.abs(q.valor * 12 - Math.round(q.valor * 12))).toBeLessThan(1e-9) // racional simples
      } else if ((m = q.tex.match(/^\\log(?:_\{(\d+)\})? (\d+)$/))) expect(q.valor).toBeCloseTo(lg(m[1], m[2]), 9)
      else throw new Error('formato inesperado: ' + q.tex)
    }
    expect(vistos.size).toBe(2)
  })
})
