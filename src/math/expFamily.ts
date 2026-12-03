/** f(x) = b · a^(x − c) + d */
export type ExpParams = { a: number; b: number; c: number; d: number };

export type Intervalo = { lo: number; hi: number; loAberto: boolean; hiAberto: boolean };

export type ExpProps = {
  contradominio: Intervalo;
  assintota: number;
  intercecaoOy: number;
  zero: number | null;
  monotonia: 'crescente' | 'decrescente';
  limMaisInf: number;
  limMenosInf: number;
  degenerado: null | 'a=1' | 'b=0';
};

export function expEval(p: ExpParams, x: number): number {
  return p.b * Math.pow(p.a, x - p.c) + p.d;
}

export function expProps(p: ExpParams): ExpProps {
  const { a, b, c, d } = p;
  const degenerado = a === 1 ? 'a=1' : b === 0 ? 'b=0' : null;
  if (degenerado) {
    // função constante: b + d (a=1) ou d (b=0)
    const v = a === 1 ? b + d : d;
    return {
      contradominio: { lo: v, hi: v, loAberto: false, hiAberto: false },
      assintota: v,
      intercecaoOy: v,
      zero: null,
      monotonia: 'crescente',
      limMaisInf: v,
      limMenosInf: v,
      degenerado,
    };
  }
  const crescente = a > 1 === b > 0;
  const inf = b > 0 ? Infinity : -Infinity;
  const arg = -d / b;
  return {
    contradominio:
      b > 0
        ? { lo: d, hi: Infinity, loAberto: true, hiAberto: true }
        : { lo: -Infinity, hi: d, loAberto: true, hiAberto: true },
    assintota: d,
    intercecaoOy: expEval(p, 0),
    zero: arg > 0 ? c + Math.log(arg) / Math.log(a) : null,
    monotonia: crescente ? 'crescente' : 'decrescente',
    limMaisInf: a > 1 ? inf : d,
    limMenosInf: a > 1 ? d : inf,
    degenerado: null,
  };
}
