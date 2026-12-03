import { describe, it, expect } from 'vitest';
import { logEval, logProps } from './logFamily';

describe('logProps', () => {
  it('log2(x−1)', () => {
    const p = { a: 2, b: 1, c: 1, d: 0 };
    const r = logProps(p);
    expect(r.dominio).toEqual({ lo: 1, hi: Infinity, loAberto: true, hiAberto: true });
    expect(r.zero).toBeCloseTo(2, 10);
    expect(r.intercecaoOy).toBeNull();
    expect(r.limDireitaC).toBe(-Infinity);
    expect(r.limMaisInf).toBe(Infinity);
    expect(r.assintotaVertical).toBe(1);
    expect(r.monotonia).toBe('crescente');
    expect(logEval(p, 3)).toBeCloseTo(1, 10);
    expect(Number.isNaN(logEval(p, 0))).toBe(true);
  });
  it('−ln(x+1)', () => {
    const r = logProps({ a: Math.E, b: -1, c: -1, d: 0 });
    expect(r.monotonia).toBe('decrescente');
    expect(r.intercecaoOy).toBeCloseTo(0, 10);
    expect(r.limDireitaC).toBe(Infinity);
    expect(r.limMaisInf).toBe(-Infinity);
  });
  it('a<1', () => {
    const r = logProps({ a: 0.5, b: 1, c: 0, d: 1 });
    expect(r.monotonia).toBe('decrescente');
    expect(r.limDireitaC).toBe(Infinity);
    expect(r.zero).toBeCloseTo(2, 10);
  });
  it('degenerados sem NaN', () => {
    for (const p of [{ a: 1, b: 1, c: 0, d: 2 }, { a: 2, b: 0, c: 0, d: 2 }]) {
      const r = logProps(p);
      expect(r.degenerado).not.toBeNull();
      expect(Number.isNaN(r.limDireitaC)).toBe(false);
      expect(Number.isNaN(r.limMaisInf)).toBe(false);
      expect(r.zero).toBeNull();
    }
    expect(logProps({ a: 1, b: 1, c: 0, d: 2 }).degenerado).toBe('a=1');
    expect(logProps({ a: 2, b: 0, c: 0, d: 2 }).degenerado).toBe('b=0');
  });
});
