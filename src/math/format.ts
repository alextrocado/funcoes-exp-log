const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

/** Remove zeros finais (e o ponto, se ficar sozinho). */
function limpa(s: string): string {
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}

function cientifica(x: number, casas: number): { neg: boolean; mant: string; exp: number } {
  const [m, e] = Math.abs(x).toExponential(casas).split('e');
  return { neg: x < 0, mant: limpa(m), exp: parseInt(e, 10) };
}

function usaCientifica(x: number): boolean {
  const ax = Math.abs(x);
  return ax >= 1e6 || (ax > 0 && ax < 1e-3);
}

/** Número em notação portuguesa: vírgula decimal, sinal − (U+2212). */
export function fmt(x: number, casas = 2): string {
  if (Number.isNaN(x)) return '—';
  if (x === Infinity) return '+∞';
  if (x === -Infinity) return '−∞';
  if (usaCientifica(x)) {
    const { neg, mant, exp } = cientifica(x, casas);
    const sup = String(exp).split('').map(c => SUP[c]).join('');
    return `${neg ? '−' : ''}${mant.replace('.', ',')} × 10${sup}`;
  }
  const s = limpa(x.toFixed(casas));
  if (s === '0' || s === '-0') return '0';
  return s.replace('.', ',').replace('-', '−');
}

/** Versão para KaTeX. */
export function fmtTex(x: number, casas = 2): string {
  if (Number.isNaN(x)) return '\\text{—}';
  if (x === Infinity) return '+\\infty';
  if (x === -Infinity) return '-\\infty';
  if (usaCientifica(x)) {
    const { neg, mant, exp } = cientifica(x, casas);
    return `${neg ? '-' : ''}${mant.replace('.', '{,}')}\\times10^{${exp}}`;
  }
  const s = limpa(x.toFixed(casas));
  if (s === '0' || s === '-0') return '0';
  return s.replace('.', '{,}');
}

/** Intervalo `]a, b]`; extremos infinitos são sempre abertos. */
export function fmtIntervalo(lo: number, hi: number, loAberto: boolean, hiAberto: boolean): string {
  const a = fmt(lo);
  const b = fmt(hi);
  const sep = a.includes(',') || b.includes(',') ? '; ' : ', ';
  const abreAberto = loAberto || !Number.isFinite(lo);
  const fechaAberto = hiAberto || !Number.isFinite(hi);
  return `${abreAberto ? ']' : '['}${a}${sep}${b}${fechaAberto ? '[' : ']'}`;
}

/** Verdadeiro se `fmt(x, casas)` representa x exatamente (sem arredondamento). */
export function exatoEm(x: number, casas = 2): boolean {
  return Number.isFinite(x) && Math.abs(Number(x.toFixed(casas)) - x) < 1e-12;
}

/** Relação para KaTeX: "=" se todos os valores são exatos, "\\approx" caso contrário. */
export function relTex(...xs: number[]): string {
  return xs.every(x => exatoEm(x)) ? '=' : '\\approx';
}
