import { describe, it, expect } from 'vitest';
import { bissecao, raizes, intersecoes, derivadaNum } from './numeric';

describe('numeric', () => {
  it('bissecao', () => {
    expect(bissecao(x => x * x - 2, 0, 2)).toBeCloseTo(Math.SQRT2, 8);
    expect(bissecao(x => x * x + 1, 0, 2)).toBeNull();
  });
  it('raizes de ln', () => {
    const r = raizes(x => Math.log(x), 0.01, 5);
    expect(r).toHaveLength(1);
    expect(r[0]).toBeCloseTo(1, 6);
  });
  it('não conta assíntota vertical', () => {
    expect(raizes(x => 1 / x, -1, 1)).toEqual([]);
  });
  it('ignora NaN', () => {
    const r = raizes(x => Math.log(x - 1) - 1, -3, 10);
    expect(r).toHaveLength(1);
    expect(r[0]).toBeCloseTo(1 + Math.E, 6);
  });
  it('raiz exata em ponto da grelha', () => {
    expect(raizes(x => x, -1, 1)).toHaveLength(1);
  });
  it('intersecoes', () => {
    const r = intersecoes(x => 2 ** x, x => x + 1, -2, 3);
    expect(r).toHaveLength(2);
    expect(r[0]).toBeCloseTo(0, 6);
    expect(r[1]).toBeCloseTo(1, 6);
  });
  it('derivadaNum', () => {
    expect(derivadaNum(Math.exp, 1)).toBeCloseTo(Math.E, 6);
  });
});

describe('raizes em grande escala', () => {
  it('encontra zeros de funções com valores muito grandes', () => {
    const r = raizes(t => 1e9 * 2 ** t - 5e9, 0, 5)
    expect(r).toHaveLength(1)
    expect(r[0]).toBeCloseTo(Math.log2(5), 6)
    expect(raizes(t => 1e6 * (t - 1), 0, 3)[0]).toBeCloseTo(1, 6)
  })
})
