import { describe, expect, it } from 'vitest'
import {
  dBdeI, decimalDeLogMAR, decimalTabela, distribuirLinhas, fmtSig, HdepH, I0, IdedB, lerNumero, LINHAS_LOGMAR, logMARdeDecimal, pHdeH, posicao,
  potencia10, RAZAO_LINHAS, razaoIntensidades, SONS, SUBSTANCIAS,
} from './escalas'

describe('pH ↔ [H⁺]', () => {
  it('pH = −log[H⁺]', () => {
    expect(pHdeH(1e-7)).toBeCloseTo(7)
    expect(pHdeH(1)).toBeCloseTo(0)
    expect(pHdeH(1e-14)).toBeCloseTo(14)
    expect(pHdeH(3.2e-5)).toBeCloseTo(4.49, 2)
    expect(HdepH(2)).toBeCloseTo(0.01)
  })
  it('são inversas', () => {
    for (const p of [0, 1.5, 7.4, 12.5, 14]) expect(pHdeH(HdepH(p))).toBeCloseTo(p, 10)
  })
  it('café (pH 5) tem 100 vezes mais H⁺ do que a água pura (pH 7)', () => {
    expect(HdepH(5) / HdepH(7)).toBeCloseTo(100)
  })
  it('valores de referência do plano', () => {
    expect(SUBSTANCIAS.map(s => s.pH)).toEqual([1.5, 2, 5, 7, 7.4, 12.5])
  })
})

describe('decibéis ↔ intensidade', () => {
  it('L = 10·log(I/I₀)', () => {
    expect(dBdeI(I0)).toBeCloseTo(0)
    expect(dBdeI(1e-6)).toBeCloseTo(60)
    expect(IdedB(140)).toBeCloseTo(100)
    expect(dBdeI(IdedB(85))).toBeCloseTo(85, 10)
  })
  it('+10 dB = ×10 intensidade; ×2 ≈ +3 dB', () => {
    expect(razaoIntensidades(60, 70)).toBeCloseTo(10)
    expect(razaoIntensidades(30, 60)).toBeCloseTo(1000)
    expect(dBdeI(2 * IdedB(60)) - 60).toBeCloseTo(3.01, 2)
  })
  it('valores de referência do plano', () => {
    expect(SONS.map(s => s.L)).toEqual([0, 30, 60, 85, 110, 140])
  })
})

describe('acuidade visual', () => {
  it('decimal 0,1–1,0 ↔ logMAR 1,0–0,0', () => {
    expect(logMARdeDecimal(0.1)).toBeCloseTo(1)
    expect(logMARdeDecimal(1)).toBeCloseTo(0)
    expect(logMARdeDecimal(0.5)).toBeCloseTo(0.301, 3)
    expect(decimalDeLogMAR(0.3)).toBeCloseTo(0.501, 3)
  })
  it('linhas da tabela', () => {
    expect(LINHAS_LOGMAR).toEqual([1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0])
    expect(LINHAS_LOGMAR.map(decimalTabela)).toEqual([0.1, 0.125, 0.16, 0.2, 0.25, 0.32, 0.4, 0.5, 0.63, 0.8, 1])
    for (const m of LINHAS_LOGMAR) expect(Math.abs(decimalTabela(m) - decimalDeLogMAR(m))).toBeLessThan(0.006)
    expect(RAZAO_LINHAS).toBeCloseTo(1.259, 3)
  })
})

describe('formatação e leitura', () => {
  it('fmtSig evita perder algarismos em números pequenos', () => {
    expect(fmtSig(0.0032)).toBe('0,0032')
    expect(fmtSig(3.16e-4)).toBe('3,16 × 10⁻⁴')
    expect(fmtSig(100)).toBe('100')
    expect(fmtSig(0.0316)).toBe('0,0316')
  })
  it('potencia10', () => {
    expect(potencia10(-14)).toBe('10⁻¹⁴')
    expect(potencia10(0)).toBe('10⁰')
    expect(potencia10(2)).toBe('10²')
  })
  it('lerNumero aceita vírgula e sinal −', () => {
    expect(lerNumero('4,49')).toBe(4.49)
    expect(lerNumero(' −2 ')).toBe(-2)
    expect(lerNumero('7')).toBe(7)
    expect(lerNumero('abc')).toBeNull()
    expect(lerNumero('')).toBeNull()
  })
})

describe('régua', () => {
  const e = { lin: [0, 1] as [number, number], log: [-14, 0] as [number, number], decrescente: true }
  it('posição linear e logarítmica', () => {
    expect(posicao(1, e, 0)).toBeCloseTo(0)
    expect(posicao(1e-7, e, 0)).toBeCloseTo(1, 5)
    expect(posicao(1e-7, e, 1)).toBeCloseTo(0.5)
    expect(posicao(1e-14, e, 1)).toBeCloseTo(1)
    // 0 no eixo linear não dá NaN, nem a meio da transição
    expect(posicao(0, { lin: [0, 1], log: [-2, 0] }, 0)).toBe(0)
    expect(posicao(0, { lin: [0, 1], log: [-2, 0] }, 0.5)).toBe(0)
  })
  it('distribuirLinhas separa rótulos sobrepostos', () => {
    expect(distribuirLinhas([10, 12, 200], [50, 50, 50])).toEqual([0, 1, 0])
    expect(distribuirLinhas([10, 100, 200], [50, 50, 50])).toEqual([0, 0, 0])
    expect(distribuirLinhas([10, 11, 12], [50, 50, 50], 8, 2)).toEqual([0, 1, 1])
  })
})
