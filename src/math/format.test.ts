import { describe, it, expect } from 'vitest';
import { fmt, fmtTex, fmtIntervalo } from './format';

describe('fmt', () => {
  it('formata com vírgula e sinal −', () => {
    expect(fmt(2.5)).toBe('2,5');
    expect(fmt(-3)).toBe('−3');
    expect(fmt(1 / 3, 3)).toBe('0,333');
    expect(fmt(0)).toBe('0');
    expect(fmt(-0.001, 1)).toBe('0');
  });
  it('infinitos', () => {
    expect(fmt(Infinity)).toBe('+∞');
    expect(fmt(-Infinity)).toBe('−∞');
  });
  it('notação científica', () => {
    expect(fmt(3.2e9)).toBe('3,2 × 10⁹');
    expect(fmt(-4.5e7)).toBe('−4,5 × 10⁷');
    expect(fmt(2.5e-4)).toBe('2,5 × 10⁻⁴');
  });
});

describe('fmtTex', () => {
  it('versão KaTeX', () => {
    expect(fmtTex(2.5)).toBe('2{,}5');
    expect(fmtTex(-3)).toBe('-3');
    expect(fmtTex(3.2e9)).toBe('3{,}2\\times10^{9}');
    expect(fmtTex(2.5e-4)).toBe('2{,}5\\times10^{-4}');
    expect(fmtTex(Infinity)).toBe('+\\infty');
    expect(fmtTex(-Infinity)).toBe('-\\infty');
  });
});

describe('fmtIntervalo', () => {
  it('intervalos', () => {
    expect(fmtIntervalo(-Infinity, 3, true, false)).toBe(']−∞, 3]');
    expect(fmtIntervalo(-4, Infinity, true, true)).toBe(']−4, +∞[');
    expect(fmtIntervalo(1, 2, false, true)).toBe('[1, 2[');
  });
  it('usa ; se um extremo tem vírgula', () => {
    expect(fmtIntervalo(1.5, Infinity, true, true)).toBe(']1,5; +∞[');
  });
  it('infinito é sempre aberto', () => {
    expect(fmtIntervalo(0, Infinity, false, false)).toBe('[0, +∞[');
  });
});

describe('fmt valores pequenos', () => {
  it('notação científica para concentrações muito pequenas', () => {
    expect(fmt(1e-14)).toBe('1 × 10⁻¹⁴')
  })
})
