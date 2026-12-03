type Fn = (x: number) => number;

/** Bissecção; devolve null se não houver mudança de sinal em [lo, hi]. */
export function bissecao(f: Fn, lo: number, hi: number, tol = 1e-10): number | null {
  let flo = f(lo);
  const fhi = f(hi);
  if (!Number.isFinite(flo) || !Number.isFinite(fhi)) return null;
  if (flo === 0) return lo;
  if (fhi === 0) return hi;
  if (Math.sign(flo) === Math.sign(fhi)) return null;
  let a = lo;
  let b = hi;
  for (let i = 0; i < 200 && b - a > tol; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (!Number.isFinite(fm)) return null;
    if (fm === 0) return m;
    if (Math.sign(flo) !== Math.sign(fm)) b = m;
    else {
      a = m;
      flo = fm;
    }
  }
  return (a + b) / 2;
}

/** Zeros de f em [lo, hi] por mudança de sinal; ignora NaN e assíntotas verticais. */
export function raizes(f: Fn, lo: number, hi: number, n = 800): number[] {
  const res: number[] = [];
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n;
    xs.push(x);
    ys.push(f(x));
  }
  for (let i = 0; i <= n; i++) {
    if (ys[i] === 0) {
      res.push(xs[i]);
      continue;
    }
    if (i === n) break;
    const y0 = ys[i];
    const y1 = ys[i + 1];
    if (!Number.isFinite(y0) || !Number.isFinite(y1) || y1 === 0) continue;
    if (y0 * y1 < 0) {
      const r = bissecao(f, xs[i], xs[i + 1]);
      // num salto de assíntota |f| no "zero" encontrado é maior do que nos extremos
      if (r !== null && Math.abs(f(r)) <= 1e-6 * Math.max(1, Math.min(Math.abs(y0), Math.abs(y1)))) res.push(r);
    }
  }
  return res;
}

export function intersecoes(f: Fn, g: Fn, lo: number, hi: number): number[] {
  return raizes(x => f(x) - g(x), lo, hi);
}

export function derivadaNum(f: Fn, x: number, h = 1e-5): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}
