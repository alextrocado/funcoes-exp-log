import { describe, it, expect } from 'vitest';
import { rng, gerarEquacao, type Equacao } from './equations';

const tipos = ['exp-base', 'exp-mudanca', 'log-def', 'log-props'] as const;

describe('rng', () => {
  it('determinista e em [0,1[', () => {
    const a = rng(42), b = rng(42);
    for (let i = 0; i < 20; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('gerarEquacao', () => {
  for (const tipo of tipos) {
    it(`${tipo}: 50 seeds consistentes`, () => {
      for (let seed = 1; seed <= 50; seed++) {
        const e: Equacao = gerarEquacao(tipo, seed);
        expect(e.tex.length).toBeGreaterThan(0);
        expect(e.tex).not.toMatch(/NaN|undefined|Infinity/);
        expect(e.passos.length).toBeGreaterThan(1);
        for (const p of e.passos) expect(p).not.toMatch(/NaN|undefined|Infinity/);
        expect(e.solucoes.length).toBeGreaterThan(0);
        for (const s of e.solucoes) {
          expect(Number.isFinite(s)).toBe(true);
          expect(e.f(s)).toBeCloseTo(e.g(s), 8);
        }
        for (const r of e.rejeitadas) {
          if (tipo === 'exp-mudanca') expect(r).toBeLessThanOrEqual(0); // valor de y = a^x
          else expect(Number.isNaN(e.f(r))).toBe(true);
        }
        if (tipo === 'exp-mudanca' || tipo === 'log-props') expect(e.rejeitadas.length).toBeGreaterThan(0);
        const e2 = gerarEquacao(tipo, seed);
        expect([e2.tex, e2.passos, e2.solucoes, e2.rejeitadas]).toEqual([e.tex, e.passos, e.solucoes, e.rejeitadas]);
      }
    });
  }
  it('há variedade entre seeds', () => {
    for (const tipo of tipos) {
      const set = new Set<string>();
      for (let s = 1; s <= 50; s++) set.add(gerarEquacao(tipo, s).tex);
      expect(set.size).toBeGreaterThan(3);
    }
  });
});

describe('gerarEquacao: passos', () => {
  for (const tipo of tipos) {
    it(`${tipo}: sem passos consecutivos repetidos (500 seeds)`, () => {
      for (let seed = 1; seed <= 500; seed++) {
        const { passos } = gerarEquacao(tipo, seed);
        for (let i = 1; i < passos.length; i++) expect(passos[i]).not.toBe(passos[i - 1]);
        expect(new Set(passos).size).toBe(passos.length);
      }
    });
  }
});
