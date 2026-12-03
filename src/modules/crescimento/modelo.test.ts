import { describe, expect, it } from 'vitest'
import { bacterias, desafioCorrida, desafioMilhao, escalaPontos, girassol, horasParaUltrapassar, lerNumero, primeiroUltrapassa, progenitores, tempoMetade } from './modelo'

describe('bactérias', () => {
  it('duplica a cada T horas', () => {
    const P = bacterias(10, 2)
    expect(P(0)).toBe(10)
    expect(P(2)).toBeCloseTo(20)
    expect(P(24)).toBeCloseTo(10 * 4096)
  })
  it('razão constante entre horas consecutivas', () => {
    const P = bacterias(3, 1.5)
    const q = Math.pow(2, 1 / 1.5)
    for (let t = 0; t < 10; t++) expect(P(t + 1) / P(t)).toBeCloseTo(q, 10)
  })
  it('horas para ultrapassar 1 milhão (estritamente maior)', () => {
    expect(horasParaUltrapassar(10, 1, 1e6)).toBe(17) // 10·2^16 = 655 360; 10·2^17 = 1 310 720
    expect(horasParaUltrapassar(1, 1, 2 ** 20)).toBe(21) // em h = 20 é igual, não maior
    expect(horasParaUltrapassar(1e7, 1, 1e6)).toBe(0)
    expect(horasParaUltrapassar(1, 1, 1e300, 10)).toBeNull()
  })
})

describe('linear vs exponencial', () => {
  it('primeiro n em que a exponencial passa à frente', () => {
    expect(primeiroUltrapassa(2, 6, 2, 2)).toBe(4) // 20 vs 16; 26 vs 32
    expect(primeiroUltrapassa(100, 50, 1, 2)).toBe(10) // 1024 > 600 e 512 < 550
    expect(primeiroUltrapassa(10, 1, 5, 0.5)).toBeNull() // a < 1 nunca passa
  })
  it('desafio da corrida tem resposta entre 4 e 12 e coerente', () => {
    for (let s = 1; s < 60; s++) {
      const d = desafioCorrida(s)
      expect(d.resposta).toBeGreaterThanOrEqual(4)
      expect(d.resposta).toBeLessThanOrEqual(12)
      const E = (n: number) => d.E0 * d.a ** n
      const L = (n: number) => d.L0 + d.k * n
      expect(E(d.resposta)).toBeGreaterThan(L(d.resposta))
      expect(E(d.resposta - 1)).toBeLessThanOrEqual(L(d.resposta - 1))
    }
  })
  it('desafio do milhão tem resposta entre 6 e 24 h', () => {
    for (let s = 1; s < 60; s++) {
      const d = desafioMilhao(s)
      const P = bacterias(d.P0, d.T)
      expect(P(d.resposta)).toBeGreaterThan(1e6)
      expect(P(d.resposta - 1)).toBeLessThanOrEqual(1e6)
      expect(d.resposta).toBeLessThanOrEqual(24)
    }
  })
})

describe('decrescimento', () => {
  it('tempo para passar a metade', () => {
    expect(tempoMetade(0.5)).toBeCloseTo(1)
    expect(tempoMetade(1 - Math.pow(2, -1 / 4))).toBeCloseTo(4)
    expect(tempoMetade(0)).toBeNaN()
    expect(tempoMetade(1)).toBeNaN()
  })
})

describe('placa de Petri', () => {
  it('escala de pontos', () => {
    expect(escalaPontos(300)).toEqual({ k: 0, pontos: 300 })
    expect(escalaPontos(512)).toEqual({ k: 0, pontos: 512 })
    expect(escalaPontos(513).k).toBe(1)
    const e = escalaPontos(1.68e8)
    expect(e.pontos).toBeLessThanOrEqual(512)
    expect(e.pontos).toBeGreaterThan(256)
    expect(escalaPontos(NaN)).toEqual({ k: 0, pontos: 0 })
  })
  it('cada célula nasce de uma célula anterior próxima', () => {
    const pos = girassol(200)
    const pais = progenitores(pos)
    expect(pais[0]).toBe(0)
    for (let i = 1; i < 200; i++) {
      expect(pais[i]).toBeLessThan(i)
      const d = Math.hypot(pos[i][0] - pos[pais[i]][0], pos[i][1] - pos[pais[i]][1])
      expect(d).toBeLessThan(2.2)
    }
  })
})

describe('lerNumero', () => {
  it('aceita vírgula decimal', () => {
    expect(lerNumero('2,5')).toBe(2.5)
    expect(lerNumero(' 17 ')).toBe(17)
    expect(lerNumero('−3')).toBe(-3)
    expect(lerNumero('abc')).toBeNaN()
    expect(lerNumero('')).toBeNaN()
  })
})
