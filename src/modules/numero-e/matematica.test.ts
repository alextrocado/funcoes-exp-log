import { describe, it, expect } from 'vitest'
import { declive, distanciaMax, quociente, coincidem, aproxE, serieEuler, casasCertas, menorN, lerNumero, fmtInteiro, nParaCasas } from './matematica'

describe('declive da tangente a y = aˣ', () => {
  it('coincide com aˣ·ln a', () => {
    for (const a of [2, 2.5, Math.E, 3])
      for (const x of [-2, 0, 1, 2]) expect(declive(a, x)).toBeCloseTo(Math.pow(a, x) * Math.log(a), 6)
  })
  it('o quociente declive/ordenada não depende de x', () => {
    expect(quociente(2, -1.5)).toBeCloseTo(quociente(2, 2), 8)
    expect(quociente(2, 0)).toBeCloseTo(Math.LN2, 8)
    expect(quociente(Math.E, 1.3)).toBeCloseTo(1, 8)
  })
})

describe('distância máxima em [−2, 2]', () => {
  it('é a²·|1 − ln a| e atinge-se em x = 2', () => {
    for (const a of [2, 2.4, 3]) {
      const { d, x } = distanciaMax(a)
      expect(d).toBeCloseTo(a * a * Math.abs(1 - Math.log(a)), 5)
      expect(x).toBeCloseTo(2, 6)
    }
  })
  it('é praticamente nula para a = e', () => {
    expect(distanciaMax(Math.E).d).toBeLessThan(1e-8)
  })
  it('é mínima perto de e entre 2 e 3', () => {
    let melhor = 2
    for (let a = 2; a <= 3; a += 0.001) if (distanciaMax(a).d < distanciaMax(melhor).d) melhor = a
    expect(Math.abs(melhor - Math.E)).toBeLessThan(0.001)
  })
  it('critério de coincidência |a − e| < 0,005', () => {
    expect(coincidem(2.718)).toBe(true)
    expect(coincidem(2.714)).toBe(true)
    expect(coincidem(2.713)).toBe(false)
    expect(coincidem(2.724)).toBe(false)
  })
})

describe('(1 + 1/n)ⁿ e série de Euler', () => {
  it('valores conhecidos', () => {
    expect(aproxE(1)).toBe(2)
    expect(aproxE(2)).toBeCloseTo(2.25, 12)
    expect(aproxE(12)).toBeCloseTo(2.61303529, 7)
    expect(aproxE(365)).toBeCloseTo(2.71456748, 7)
    expect(aproxE(31536000)).toBeCloseTo(Math.E, 7)
    expect(Number.isNaN(aproxE(0))).toBe(true)
  })
  it('é crescente e menor do que e', () => {
    for (let n = 1; n < 2000; n++) {
      expect(aproxE(n + 1)).toBeGreaterThan(aproxE(n))
      expect(aproxE(n)).toBeLessThan(Math.E)
    }
  })
  it('série de Euler', () => {
    expect(serieEuler(0)).toBe(1)
    expect(serieEuler(1)).toBe(2)
    expect(serieEuler(2)).toBe(2.5)
    expect(serieEuler(17)).toBeCloseTo(Math.E, 14)
  })
  it('casas decimais certas (truncatura)', () => {
    expect(casasCertas(2)).toBe(0)
    expect(casasCertas(2.7)).toBe(1)
    expect(casasCertas(2.716)).toBe(2)
    expect(casasCertas(aproxE(1e6))).toBe(5)
    expect(casasCertas(serieEuler(10))).toBe(7)
    expect(casasCertas(Math.E)).toBe(13)
    expect(casasCertas(NaN)).toBe(0)
    expect(casasCertas(3.1)).toBe(0)
  })
  it('menor n para atingir um valor', () => {
    expect(menorN(2.6)).toBe(11)
    for (const alvo of [2.5, 2.65, 2.7, 2.71]) {
      const n = menorN(alvo)
      expect(aproxE(n)).toBeGreaterThanOrEqual(alvo)
      if (n > 1) expect(aproxE(n - 1)).toBeLessThan(alvo)
    }
    expect(Number.isNaN(menorN(3))).toBe(true)
  })
})

describe('lerNumero', () => {
  it('aceita a escrita portuguesa e frações', () => {
    expect(lerNumero('0,25')).toBe(0.25)
    expect(lerNumero(' 0.25 ')).toBe(0.25)
    expect(lerNumero('−3')).toBe(-3)
    expect(lerNumero('1/4')).toBe(0.25)
    expect(lerNumero('-2/3')).toBeCloseTo(-2 / 3, 12)
    expect(lerNumero('7')).toBe(7)
  })
  it('rejeita o que não é número', () => {
    for (const s of ['', 'abc', '1/0', '2,5,1', 'e', '1/']) expect(Number.isNaN(lerNumero(s))).toBe(true)
  })
})

describe('formatação e estimativas', () => {
  it('fmtInteiro', () => {
    expect(fmtInteiro(12)).toBe('12')
    expect(fmtInteiro(8760)).toBe('8760')
    expect(fmtInteiro(525600)).toBe('525\u00A0600')
    expect(fmtInteiro(31536000)).toBe('31\u00A0536\u00A0000')
    expect(fmtInteiro(NaN)).toBe('—')
  })
  it('nParaCasas está perto do valor exato', () => {
    expect(Math.abs(nParaCasas(2) - menorN(2.71))).toBeLessThanOrEqual(2)
    expect(Math.abs(nParaCasas(3) - menorN(2.718)) / menorN(2.718)).toBeLessThan(0.02)
    expect(casasCertas(aproxE(nParaCasas(4)))).toBeGreaterThanOrEqual(4)
  })
})
