import { describe, expect, it } from 'vitest'
import { decaimento, juroComposto, juroContinuo, logistica, newton, taxaEfetiva } from '../../math/models'
import { bissecao } from '../../math/numeric'
import {
  capital,
  constanteA,
  desafioC14,
  desafioCafe,
  desafioPop,
  desafioTaxa,
  efetiva,
  inflexaoLogistica,
  lerNumero,
  MEIA_VIDA_C14,
  taxaNominal,
  tempoCafe,
  tempoDecaimento,
  tempoExponencial,
  tempoJuro,
  tempoLogistica,
} from './modelos'

describe('café (Newton)', () => {
  it('chega a 60 °C em cerca de 11,19 min (Ta = 20, T0 = 90, k = 0,05)', () => {
    const t = tempoCafe(20, 90, 0.05, 60)!
    expect(t).toBeCloseTo(11.192, 2)
    expect(newton(20, 90, 0.05)(t)).toBeCloseTo(60, 9)
  })
  it('concorda com a bissecção', () => {
    const f = newton(18, 95, 0.07)
    for (const T of [25, 40, 70, 94]) {
      const tb = bissecao(x => f(x) - T, 0, 500)!
      expect(tempoCafe(18, 95, 0.07, T)).toBeCloseTo(tb, 6)
    }
  })
  it('sem solução: abaixo da temperatura ambiente, igual a ela, ou acima de T0', () => {
    expect(tempoCafe(20, 90, 0.05, 20)).toBeNull()
    expect(tempoCafe(20, 90, 0.05, 15)).toBeNull()
    expect(tempoCafe(20, 90, 0.05, 95)).toBeNull()
    expect(tempoCafe(20, 90, 0.05, 90)).toBe(0)
    expect(tempoCafe(20, 20, 0.05, 20)).toBeNull()
  })
})

describe('decaimento radioativo', () => {
  it('meias-vidas', () => {
    expect(tempoDecaimento(100, 5730, 50)).toBeCloseTo(5730)
    expect(tempoDecaimento(100, 5730, 25)).toBeCloseTo(11460)
    expect(tempoDecaimento(100, 5730, 30)).toBeCloseTo(9953, 0)
    const N = decaimento(100, 8.02)
    expect(N(tempoDecaimento(100, 8.02, 12.5)!)).toBeCloseTo(12.5, 9)
  })
  it('sem solução para N ≤ 0 ou N > N0', () => {
    expect(tempoDecaimento(100, 5730, 0)).toBeNull()
    expect(tempoDecaimento(100, 5730, -5)).toBeNull()
    expect(tempoDecaimento(100, 5730, 120)).toBeNull()
  })
})

describe('juro', () => {
  it('capital coincide com o núcleo matemático', () => {
    expect(capital(1000, 0.04, 12, 7)).toBeCloseTo(juroComposto(1000, 0.04, 12)(7), 9)
    expect(capital(1000, 0.04, Infinity, 7)).toBeCloseTo(juroContinuo(1000, 0.04)(7), 9)
    expect(efetiva(0.04, 12)).toBeCloseTo(taxaEfetiva(0.04, 12), 12)
  })
  it('taxa efetiva cresce com n e tende para e^r − 1', () => {
    const ns = [1, 2, 4, 12, 365]
    for (let i = 1; i < ns.length; i++) expect(efetiva(0.04, ns[i])).toBeGreaterThan(efetiva(0.04, ns[i - 1]))
    expect(efetiva(0.04, 365)).toBeLessThan(efetiva(0.04, Infinity))
    expect(efetiva(0.04, Infinity)).toBeCloseTo(Math.exp(0.04) - 1, 12)
    expect(efetiva(0.04, 12)).toBeCloseTo(0.040742, 5)
  })
  it('tempo de duplicação a 4 % (anual) ≈ 17,67 anos, independente de C0', () => {
    expect(tempoJuro(1000, 0.04, 1, 2000)).toBeCloseTo(17.673, 3)
    expect(tempoJuro(3500, 0.04, 1, 7000)).toBeCloseTo(17.673, 3)
    expect(tempoJuro(1000, 0.04, Infinity, 2000)).toBeCloseTo(Math.log(2) / 0.04, 9)
    expect(tempoJuro(1000, 0.04, 12, 900)).toBeNull()
    expect(tempoJuro(1000, 0.04, 12, 1000)).toBe(0)
  })
  it('taxa nominal recupera a taxa usada', () => {
    for (const n of [1, 2, 4, 12, 365, Infinity]) {
      const C = capital(1000, 0.035, n, 10)
      expect(taxaNominal(1000, C, n, 10)).toBeCloseTo(0.035, 10)
    }
  })
  it('desafio da taxa: r múltiplo de 0,25 % e recuperável a partir de C arredondado ao cêntimo', () => {
    for (let s = 1; s < 80; s++) {
      const d = desafioTaxa(s)
      expect(Math.round(d.r * 400)).toBeCloseTo(d.r * 400, 9)
      expect(Math.abs(taxaNominal(d.C0, d.C, d.n, d.t) - d.r)).toBeLessThan(1e-5)
    }
  })
})

describe('logística', () => {
  it('P(0) = P0 e tende para K', () => {
    const A = constanteA(1000, 50)
    expect(A).toBe(19)
    const P = logistica(1000, A, 0.5)
    expect(P(0)).toBeCloseTo(50)
    expect(P(60)).toBeCloseTo(1000, 3)
  })
  it('tempo para atingir P concorda com a bissecção', () => {
    const P = logistica(1000, 19, 0.5)
    for (const alvo of [100, 500, 800, 990]) {
      const tb = bissecao(x => P(x) - alvo, 0, 200)!
      expect(tempoLogistica(1000, 50, 0.5, alvo)).toBeCloseTo(tb, 6)
    }
    expect(tempoLogistica(1000, 50, 0.5, 500)).toBeCloseTo(Math.log(19) / 0.5, 9)
  })
  it('sem solução: P ≥ K ou P < P0', () => {
    expect(tempoLogistica(1000, 50, 0.5, 1000)).toBeNull()
    expect(tempoLogistica(1000, 50, 0.5, 1200)).toBeNull()
    expect(tempoLogistica(1000, 50, 0.5, 30)).toBeNull()
    expect(tempoLogistica(1000, 50, 0.5, 50)).toBeCloseTo(0, 12)
  })
  it('inflexão em P = K/2', () => {
    const i = inflexaoLogistica(1000, 50, 0.5)!
    expect(i.P).toBe(500)
    expect(logistica(1000, 19, 0.5)(i.t)).toBeCloseTo(500, 9)
    expect(inflexaoLogistica(1000, 600, 0.5)).toBeNull() // P0 > K/2: a inflexão seria em t < 0
  })
  it('modelo exponencial', () => {
    expect(tempoExponencial(50, 0.5, 800)).toBeCloseTo(Math.log(16) / 0.5, 9)
    expect(tempoExponencial(50, 0.5, 40)).toBeNull()
  })
})

describe('desafios', () => {
  it('café: janela positiva e coerente', () => {
    for (let s = 1; s < 50; s++) {
      const d = desafioCafe(s)
      const T = newton(d.Ta, d.T0, d.k)
      const t1 = tempoCafe(d.Ta, d.T0, d.k, d.alto)!
      expect(T(t1)).toBeCloseTo(d.alto, 9)
      expect(d.resposta).toBeGreaterThan(0)
    }
  })
  it('carbono-14 e população', () => {
    for (let s = 1; s < 50; s++) {
      const c = desafioC14(s)
      expect(decaimento(100, MEIA_VIDA_C14)(c.resposta)).toBeCloseTo(c.pct, 9)
      const p = desafioPop(s)
      expect(p.resposta).toBeGreaterThan(0)
      expect(logistica(p.K, constanteA(p.K, p.P0), p.r)(p.resposta)).toBeCloseTo(p.P, 6)
    }
  })
  it('lerNumero', () => {
    expect(lerNumero('11,2')).toBe(11.2)
    expect(lerNumero('1 500,5')).toBe(1500.5)
    expect(lerNumero('x')).toBeNaN()
  })
})
