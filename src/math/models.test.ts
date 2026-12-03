import { describe, it, expect } from 'vitest';
import { newton, decaimento, juroComposto, juroContinuo, logistica, taxaEfetiva } from './models';

describe('models', () => {
  it('newton', () => {
    expect(newton(20, 90, 0.1)(0)).toBe(90);
    expect(newton(20, 90, 0.1)(1000)).toBeCloseTo(20, 6);
  });
  it('decaimento', () => {
    expect(decaimento(100, 5730)(5730)).toBeCloseTo(50, 8);
    expect(decaimento(100, 5730)(0)).toBe(100);
  });
  it('juros', () => {
    expect(juroComposto(1000, 0.04, 12)(1)).toBeCloseTo(1040.74, 2);
    expect(juroContinuo(1000, 0.04)(1)).toBeCloseTo(1040.81, 2);
    expect(taxaEfetiva(0.04, 12)).toBeCloseTo(0.04074, 5);
  });
  it('logistica', () => {
    expect(logistica(100, 9, 1)(0)).toBeCloseTo(10, 10);
    expect(logistica(100, 9, 1)(50)).toBeCloseTo(100, 6);
  });
});
