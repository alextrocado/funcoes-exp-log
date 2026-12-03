import type { Intervalo } from './expFamily';

/** f(x) = b · logₐ(x − c) + d */
export type LogParams = { a: number; b: number; c: number; d: number };

export type LogProps = {
  dominio: Intervalo;
  assintotaVertical: number;
  zero: number | null;
  intercecaoOy: number | null;
  monotonia: 'crescente' | 'decrescente';
  limDireitaC: number;
  limMaisInf: number;
  degenerado: null | 'a=1' | 'b=0';
};

export function logEval(p: LogParams, x: number): number {
  return (p.b * Math.log(x - p.c)) / Math.log(p.a) + p.d;
}

export function logProps(p: LogParams): LogProps {
  const { a, b, c, d } = p;
  const dominio: Intervalo = { lo: c, hi: Infinity, loAberto: true, hiAberto: true };
  const intercecaoOy = c < 0 ? logEval(p, 0) : null;
  const degenerado = a === 1 ? 'a=1' : b === 0 ? 'b=0' : null;
  if (degenerado) {
    // logₐ indefinido (a=1) ou termo nulo (b=0): sem comportamento logarítmico útil
    return {
      dominio,
      assintotaVertical: c,
      zero: null,
      intercecaoOy: degenerado === 'b=0' && c < 0 ? d : null,
      monotonia: 'crescente',
      limDireitaC: d,
      limMaisInf: d,
      degenerado,
    };
  }
  const crescente = a > 1 === b > 0;
  return {
    dominio,
    assintotaVertical: c,
    zero: c + Math.pow(a, -d / b),
    intercecaoOy,
    monotonia: crescente ? 'crescente' : 'decrescente',
    limDireitaC: crescente ? -Infinity : Infinity,
    limMaisInf: crescente ? Infinity : -Infinity,
    degenerado: null,
  };
}
