type Fn = (t: number) => number;

/** Lei do arrefecimento de Newton: T(t) = Ta + (T0 − Ta)·e^(−kt) */
export const newton = (Ta: number, T0: number, k: number): Fn => t => Ta + (T0 - Ta) * Math.exp(-k * t);

/** N(t) = N0 · (1/2)^(t / meiaVida) */
export const decaimento = (N0: number, meiaVida: number): Fn => t => N0 * Math.pow(0.5, t / meiaVida);

/** C(t) = C0 · (1 + r/n)^(n·t) */
export const juroComposto = (C0: number, r: number, n: number): Fn => t => C0 * Math.pow(1 + r / n, n * t);

/** C(t) = C0 · e^(r·t) */
export const juroContinuo = (C0: number, r: number): Fn => t => C0 * Math.exp(r * t);

/** P(t) = K / (1 + A·e^(−r·t)) */
export const logistica = (K: number, A: number, r: number): Fn => t => K / (1 + A * Math.exp(-r * t));

/** Taxa efetiva anual: (1 + r/n)^n − 1 */
export const taxaEfetiva = (r: number, n: number): number => Math.pow(1 + r / n, n) - 1;
