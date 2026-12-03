import { describe, it, expect } from 'vitest';
import { expEval, expProps } from './expFamily';

describe('expProps', () => {
  it('2^x − 4', () => {
    const p = { a: 2, b: 1, c: 0, d: -4 };
    const r = expProps(p);
    expect(r.zero).toBeCloseTo(2, 10);
    expect(r.assintota).toBe(-4);
    expect(r.contradominio).toEqual({ lo: -4, hi: Infinity, loAberto: true, hiAberto: true });
    expect(r.monotonia).toBe('crescente');
    expect(r.limMenosInf).toBe(-4);
    expect(r.limMaisInf).toBe(Infinity);
    expect(r.intercecaoOy).toBe(-3);
    expect(r.degenerado).toBeNull();
    expect(expEval(p, 3)).toBe(4);
  });
  it('a<1 e b<0 é crescente', () => {
    const p = { a: 0.5, b: -2, c: 1, d: 3 };
    const r = expProps(p);
    expect(r.monotonia).toBe('crescente');
    expect(r.contradominio).toEqual({ lo: -Infinity, hi: 3, loAberto: true, hiAberto: true });
    expect(r.zero).toBeCloseTo(1 + Math.log(1.5) / Math.log(0.5), 10);
    expect(expEval(p, r.zero as number)).toBeCloseTo(0, 10);
    expect(r.limMenosInf).toBe(-Infinity);
    expect(r.limMaisInf).toBe(3);
  });
  it('a<1 e b>0 é decrescente', () => {
    const r = expProps({ a: 0.5, b: 1, c: 0, d: 0 });
    expect(r.monotonia).toBe('decrescente');
    expect(r.limMenosInf).toBe(Infinity);
    expect(r.limMaisInf).toBe(0);
  });
  it('sem zero', () => {
    expect(expProps({ a: 2, b: 1, c: 0, d: 1 }).zero).toBeNull();
  });
  it('degenerados sem NaN', () => {
    const r1 = expProps({ a: 1, b: 2, c: 0, d: 1 });
    expect(r1.degenerado).toBe('a=1');
    const r2 = expProps({ a: 2, b: 0, c: 0, d: 5 });
    expect(r2.degenerado).toBe('b=0');
    for (const r of [r1, r2]) {
      expect(Number.isNaN(r.intercecaoOy)).toBe(false);
      expect(Number.isNaN(r.limMaisInf)).toBe(false);
      expect(Number.isNaN(r.limMenosInf)).toBe(false);
      expect(Number.isNaN(r.assintota)).toBe(false);
      expect(r.zero).toBeNull();
    }
    expect(r1.limMaisInf).toBe(3);
    expect(r2.limMaisInf).toBe(5);
  });
});
