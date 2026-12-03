import { describe, it, expect } from 'vitest'
import { descricaoLog } from './descricaoLog'

describe('descricaoLog', () => {
  it('f(x) = log₂(x − 1)', () => {
    const r = descricaoLog({ a: 2, b: 1, c: 1, d: 0 })
    expect(r.expressao).toBe('f(x)=\\log_{2}(x-1)')
    expect(r.dominio.tex).toBe('D_f=\\left]1,\\ +\\infty\\right[')
    expect(r.contradominio.tex).toContain('\\mathbb{R}')
    expect(r.assintota.tex).toBe('x=1')
    expect(r.zero.tex).toBe('x=1+2^{0}=2')
    expect(r.oy.tex).toContain('não interseta')
    expect(r.monotonia.tex).toContain('crescente')
    expect(r.limC.tex).toBe('\\lim_{x\\to 1^{+}} f(x)=-\\infty')
    expect(r.limMais.tex).toContain('=+\\infty')
  })
  it('−ln(x + 1) + 2 interseta Oy', () => {
    const r = descricaoLog({ a: Math.E, b: -1, c: -1, d: 2 })
    expect(r.dominio.tex).toBe('D_f=\\left]-1,\\ +\\infty\\right[')
    expect(r.oy.tex).toContain('=\\left(0,\\ 2\\right)')
    expect(r.zero.tex).toContain('e^{2}')
    expect(r.monotonia.tex).toContain('decrescente')
    expect(r.limC.tex).toContain('=+\\infty')
  })
  it('c = 0: Oy é a assíntota', () => {
    const r = descricaoLog({ a: 3, b: 2, c: 0, d: 1 })
    expect(r.oy.nota).toContain('assíntota')
    expect(r.limC.tex).toContain('x\\to 0^{+}')
    expect(r.zero.tex).toContain('3^{-\\frac{1}{2}}\\approx 0{,}58')
  })
  it('degenerados e varrimento sem NaN/Infinity', () => {
    expect(descricaoLog({ a: 1, b: 1, c: 0, d: 0 }).contradominio.nota).toContain('base 1')
    expect(descricaoLog({ a: 2, b: 0, c: 0, d: 0 }).zero.tex).toContain('todos')
    for (const a of [0.1, 0.5, 0.95, 1.05, 2, Math.E, 5, 10])
      for (const b of [-5, -1, -0.1, 0.1, 1, 2.5])
        for (const c of [-5, -0.3, 0, 2])
          for (const d of [-5, -1, 0, 0.1, 4]) expect(JSON.stringify(descricaoLog({ a, b, c, d }))).not.toMatch(/NaN|Infinity|undefined/)
  })
})
