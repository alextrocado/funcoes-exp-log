import { describe, it, expect } from 'vitest'
import { avaliar, avaliarTentativa, deChave, gerarAlvo, mesmoGrafico, paramsEtapa, paramsProximos, passos, pontoChave, pontosNotaveis, BASES_ALVO } from './familia'
import type { Params } from './familia'

const p: Params = { a: 3, b: -2, c: 1, d: 4 }

describe('construção por transformações', () => {
  it('começa em y = aˣ e acaba na função', () => {
    expect(paramsEtapa(p, 0, 0.7)).toEqual({ a: 3, b: 1, c: 0, d: 0 })
    expect(paramsEtapa(p, 4, 1)).toEqual(p)
  })
  it('passos intermédios', () => {
    expect(paramsEtapa(p, 1, 1)).toEqual({ a: 3, b: 1, c: 1, d: 0 })
    expect(paramsEtapa(p, 2, 1)).toEqual({ a: 3, b: 2, c: 1, d: 0 })
    expect(paramsEtapa(p, 3, 0.5).b).toBeCloseTo(0, 12) // a reflexão passa pela "curva achatada"
    expect(paramsEtapa(p, 3, 1)).toEqual({ a: 3, b: -2, c: 1, d: 0 })
    expect(paramsEtapa(p, 4, 0.5).d).toBe(2)
  })
  it('b > 0 não tem reflexão', () => {
    const q = { a: 2, b: 0.5, c: 0, d: 0 }
    expect(paramsEtapa(q, 3, 0.5).b).toBe(0.5)
    expect(passos('exp', q)[2].aplica).toBe(false)
  })
  it('textos dos passos em PT, sem NaN', () => {
    const ps = passos('exp', p)
    expect(ps).toHaveLength(4)
    expect(ps[0].texto).toContain('1 unidade para a direita')
    expect(ps[2].texto).toContain('refletido')
    expect(ps[3].texto).toContain('y = 4')
    for (const q of passos('log', { a: 0.5, b: 1, c: -2.5, d: 0 })) expect(q.texto + q.tex).not.toMatch(/NaN|Infinity|undefined/)
    expect(passos('log', { a: 2, b: 1, c: -2.5, d: 0 })[0].texto).toContain('x = −2,5')
  })
})

describe('ponto P arrastável', () => {
  it('exp: P = (c, b + d)', () => {
    expect(pontoChave('exp', p)).toEqual([1, 2])
    const q = deChave('exp', p, -1.23, 0.04)
    expect(q.c).toBe(-1.2)
    expect(q.d).toBe(2) // 0 − (−2) arredondado
    expect(pontoChave('exp', q)[0]).toBe(-1.2)
  })
  it('log: P = (c + 1, d), limitado a [−5, 5]', () => {
    expect(pontoChave('log', p)).toEqual([2, 4])
    const q = deChave('log', p, 30, -30)
    expect(q.c).toBe(5)
    expect(q.d).toBe(-5)
  })
})

describe('pontos notáveis', () => {
  it('exp com zero e interseção com Oy', () => {
    const pts = pontosNotaveis('exp', { a: 2, b: 1, c: 0, d: -4 })
    expect(pts.find(t => t.qual === 'zero')!.x).toBeCloseTo(2, 10)
    expect(pts.find(t => t.qual === 'oy')!.y).toBeCloseTo(-3, 10)
  })
  it('exp sem zeros', () => {
    expect(pontosNotaveis('exp', { a: 2, b: 1, c: 0, d: 1 }).some(t => t.qual === 'zero')).toBe(false)
  })
  it('log: sem interseção com Oy quando c ≥ 0', () => {
    const pts = pontosNotaveis('log', { a: 2, b: 1, c: 1, d: 0 })
    expect(pts).toEqual([{ x: 2, y: 0, qual: 'zero' }])
    expect(pontosNotaveis('log', { a: 2, b: 1, c: -2, d: 0 }).find(t => t.qual === 'oy')!.y).toBeCloseTo(1, 10)
  })
})

describe('Acerta no gráfico', () => {
  it('alvos com parâmetros bonitos e deterministas', () => {
    for (let s = 1; s <= 200; s++) {
      for (const tipo of ['exp', 'log'] as const) {
        const q = gerarAlvo(tipo, s)
        expect(BASES_ALVO).toContain(q.a)
        for (const v of [q.b, q.c, q.d]) expect(Number.isInteger(v)).toBe(true)
        expect(q.b).not.toBe(0)
        expect(q.b === 1 && q.c === 0 && q.d === 0).toBe(false)
        expect(gerarAlvo(tipo, s)).toEqual(q)
      }
    }
  })
  it('tolerância de 0,05 nos parâmetros', () => {
    const alvo = { a: Math.E, b: 2, c: -1, d: 3 }
    expect(paramsProximos({ a: 2.7, b: 2, c: -1, d: 3 }, alvo)).toBe(true)
    expect(paramsProximos({ a: 2.75, b: 2.05, c: -0.95, d: 3.05 }, alvo)).toBe(true)
    expect(paramsProximos({ a: 2.65, b: 2, c: -1, d: 3 }, alvo)).toBe(false)
    expect(paramsProximos({ a: 2.7, b: 2, c: -1, d: 3.1 }, alvo)).toBe(false)
  })
  it('aceita outra expressão com o mesmo gráfico', () => {
    const alvo = { a: 2, b: 1, c: 1, d: 0 }
    expect(mesmoGrafico('exp', { a: 2, b: 0.5, c: 0, d: 0 }, alvo)).toBe(true)
    expect(avaliarTentativa('exp', { a: 2, b: 0.5, c: 0, d: 0 }, alvo).ok).toBe(true)
    expect(mesmoGrafico('log', { a: 4, b: 2, c: 0, d: 0 }, { a: 2, b: 1, c: 0, d: 0 })).toBe(true)
    expect(mesmoGrafico('exp', { a: 3, b: 1, c: 1, d: 0 }, alvo)).toBe(false)
  })
  it('pistas', () => {
    const alvo = { a: 2, b: -1, c: 0, d: 2 }
    expect(avaliarTentativa('exp', { a: 2, b: -1, c: 0, d: 0 }, alvo).dica).toContain('assíntota')
    expect(avaliarTentativa('exp', { a: 2, b: 1, c: 0, d: 2 }, alvo).dica).toContain('outro lado')
    expect(avaliarTentativa('exp', { a: 0.5, b: -1, c: 0, d: 2 }, alvo).dica).toContain('decrescente')
    const alvoL = { a: 2, b: 1, c: -1, d: 0 }
    expect(avaliarTentativa('log', { a: 2, b: 1, c: 0, d: 0 }, alvoL).dica).toContain('assíntota vertical')
    expect(avaliarTentativa('log', { a: 2, b: -1, c: -1, d: 0 }, alvoL).dica).toContain('crescente')
  })
  it('avaliar fora do domínio do logaritmo não é finito', () => {
    expect(Number.isFinite(avaliar('log', { a: 2, b: 1, c: 1, d: 0 }, 0))).toBe(false)
  })
})
