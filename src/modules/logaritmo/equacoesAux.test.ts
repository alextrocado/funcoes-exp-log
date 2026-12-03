import { describe, it, expect } from 'vitest'
import { gerarEquacao } from '../../math/equations'
import { fronteiraDominio, janelaEquacao, lerLogProps, lerSolucao, verificarSolucao } from './equacoesAux'

const tipos = ['exp-base', 'exp-mudanca', 'log-def', 'log-props'] as const

describe('equações', () => {
  it('a janela mostra a solução e as rejeitadas, sem NaN', () => {
    for (const t of tipos)
      for (let s = 1; s <= 60; s++) {
        const eq = gerarEquacao(t, s)
        const j = janelaEquacao(eq, t)
        for (const v of Object.values(j)) expect(Number.isFinite(v)).toBe(true)
        expect(j.xMax - j.xMin).toBeGreaterThanOrEqual(7 - 1e-9)
        expect(j.yMax).toBeGreaterThan(j.yMin)
        const x = eq.solucoes[0]
        expect(x).toBeGreaterThan(j.xMin)
        expect(x).toBeLessThan(j.xMax)
        const y = eq.f(x)
        expect(y).toBeGreaterThan(j.yMin)
        expect(y).toBeLessThan(j.yMax)
        if (t === 'log-props') for (const r of eq.rejeitadas) expect(r).toBeGreaterThan(j.xMin)
      }
  })
  it('fronteira do domínio', () => {
    expect(fronteiraDominio(x => Math.log(x - 2), -10, 10)).toBeCloseTo(2, 8)
    expect(fronteiraDominio(x => x, -10, 10)).toBe(-10)
    expect(fronteiraDominio(() => NaN, 0, 1)).toBeNull()
  })
  it('lê log-props a partir do TeX', () => {
    for (let s = 1; s <= 60; s++) {
      const eq = gerarEquacao('log-props', s)
      const r = lerLogProps(eq.tex)
      expect(r, eq.tex).not.toBeNull()
      const x = eq.solucoes[0]
      expect(Math.log(x * (x + r!.q)) / Math.log(r!.a)).toBeCloseTo(r!.k, 9)
      // a solução rejeitada é solução de logₐ(x(x+q)) = k
      const z = eq.rejeitadas[0]
      expect(Math.log(z * (z + r!.q)) / Math.log(r!.a)).toBeCloseTo(r!.k, 9)
    }
  })
  it('verificação da resposta do aluno', () => {
    expect(lerSolucao('x = 3')).toBe(3)
    expect(lerSolucao(' −1/2')).toBe(-0.5)
    const eq = gerarEquacao('log-props', 3)
    expect(verificarSolucao(eq, 'log-props', eq.solucoes[0]).ok).toBe(true)
    expect(verificarSolucao(eq, 'log-props', eq.rejeitadas[0]).dica).toContain('domínio')
    expect(verificarSolucao(eq, 'log-props', null).ok).toBe(false)
    const e2 = gerarEquacao('exp-base', 5)
    expect(verificarSolucao(e2, 'exp-base', e2.solucoes[0] + 1).dica).toContain('Substitui')
  })
})
