import { describe, it, expect } from 'vitest'
import { descricaoExp } from './descricaoExp'

const tudo = (o: object) => JSON.stringify(o)

describe('descricaoExp', () => {
  it('f(x) = 2ˣ − 4', () => {
    const r = descricaoExp({ a: 2, b: 1, c: 0, d: -4 })
    expect(r.expressao).toBe('f(x)=2^{x}-4')
    expect(r.contradominio.tex).toBe("D'_f=\\left]-4,\\ +\\infty\\right[")
    expect(r.assintota.tex).toBe('y=-4')
    expect(r.assintota.nota).toContain('−∞')
    expect(r.zero.tex).toBe('x=\\log_{2}\\left(4\\right)=2')
    expect(r.oy.tex).toBe('\\left(0,\\ 2^{0}-4\\right)=\\left(0,\\ -3\\right)')
    expect(r.monotonia.tex).toContain('crescente')
    expect(r.limMais.tex).toContain('=+\\infty')
    expect(r.limMenos.tex).toContain('=-4')
  })
  it('b < 0 e 0 < a < 1', () => {
    const r = descricaoExp({ a: 0.5, b: -2, c: 1, d: 3 })
    expect(r.contradominio.tex).toBe("D'_f=\\left]-\\infty,\\ 3\\right[")
    expect(r.monotonia.tex).toContain('crescente')
    expect(r.monotonia.nota).toBe('0 < a < 1 e b < 0')
    expect(r.zero.tex).toContain('x=1+\\log_{\\frac{1}{2}}\\left(\\frac{3}{2}\\right)\\approx')
    expect(r.limMais.tex).toContain('=3')
    expect(r.limMenos.tex).toContain('=-\\infty')
    expect(r.assintota.nota).toContain('+∞')
  })
  it('sem zeros', () => {
    const r = descricaoExp({ a: 3, b: 2, c: 0, d: 1 })
    expect(r.zero.tex).toContain('não tem zeros')
    expect(r.zero.nota).toContain('impossível')
    expect(descricaoExp({ a: 3, b: 2, c: 0, d: 0 }).zero.nota).toContain('nunca é 0')
  })
  it('valores aproximados usam ≈', () => {
    const r = descricaoExp({ a: Math.E, b: 1, c: 0.5, d: 0 })
    expect(r.oy.tex).toContain('\\approx')
    expect(r.oy.tex).toContain('e^{-0{,}5}')
  })
  it('casos degenerados: texto PT, nunca NaN/Infinity', () => {
    const a1 = descricaoExp({ a: 1, b: 2, c: 0, d: 1 })
    expect(a1.contradominio.tex).toBe('\\{3\\}')
    expect(a1.contradominio.nota).toContain('a = 1')
    expect(a1.monotonia.tex).toContain('constante')
    expect(descricaoExp({ a: 2, b: 0, c: 0, d: 0 }).zero.tex).toContain('todos')
  })
  it('varrimento: nada de NaN, Infinity ou undefined', () => {
    for (const a of [0.1, 0.5, 0.95, 1.05, 2, Math.E, 5])
      for (const b of [-5, -1, -0.1, 0.1, 1, 2.5])
        for (const c of [-5, -0.3, 0, 2])
          for (const d of [-5, -1, 0, 0.1, 4]) expect(tudo(descricaoExp({ a, b, c, d }))).not.toMatch(/NaN|Infinity|undefined/)
  })
})
