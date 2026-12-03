import { describe, it, expect } from 'vitest'
import { declives, refletir, ordenadaOrigemTangente, tangentePelaOrigem } from './matematica'

describe('tangentes em pontos simétricos', () => {
  it('m · m′ = 1 qualquer que seja x', () => {
    for (const x of [0.15, 0.5, 1, 2, Math.E, 4.5, 10]) expect(declives(x).produto).toBeCloseTo(1, 7)
  })
  it('m′ = x (porque (eˣ)′ = eˣ) e m = 1/x', () => {
    for (const x of [0.2, 1, 3, 4.5]) {
      const { m, mLinha } = declives(x)
      expect(mLinha).toBeCloseTo(x, 7)
      expect(m).toBeCloseTo(1 / x, 7)
    }
  })
  it('fora do domínio devolve NaN (o ecrã nunca mostra estes valores)', () => {
    expect(Number.isNaN(declives(0).m)).toBe(true)
    expect(Number.isNaN(declives(-1).produto)).toBe(true)
  })
})

describe('reflexão em y = x', () => {
  it('extremos e ponto médio', () => {
    expect(refletir(0, 1, Math.E)).toEqual([1, Math.E])
    expect(refletir(1, 1, Math.E)).toEqual([Math.E, 1])
    const [a, b] = refletir(0.5, 0, 1)
    expect(a).toBe(0.5)
    expect(b).toBe(0.5)
  })
})

describe('tangente pela origem', () => {
  it('a ordenada na origem é ln x − 1 e anula-se em x = e', () => {
    expect(ordenadaOrigemTangente(1)).toBeCloseTo(-1, 7)
    expect(ordenadaOrigemTangente(Math.E)).toBeCloseTo(0, 7)
    expect(tangentePelaOrigem(2.72)).toBe(true)
    expect(tangentePelaOrigem(2.6)).toBe(false)
  })
})
