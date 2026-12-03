/** Gerador pseudoaleatório mulberry32, em [0, 1[. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Equação gerada. `f` e `g` são os dois membros (f = g); fora do domínio, `f` devolve NaN.
 * `rejeitadas`: candidatos excluídos. Em 'exp-mudanca' são valores de y = a^x (≤ 0, impossíveis);
 * nos restantes são valores de x fora do domínio.
 */
export type Equacao = {
  tex: string;
  passos: string[];
  solucoes: number[];
  rejeitadas: number[];
  f: (x: number) => number;
  g: (x: number) => number;
};

export type TipoEquacao = 'exp-base' | 'exp-mudanca' | 'log-def' | 'log-props';

const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: () => number, xs: T[]): T => xs[Math.floor(r() * xs.length)];

/** `cx + c0` em TeX, ex.: lin(2,-1) → `2x-1`. */
function lin(cx: number, c0: number, v = 'x'): string {
  const parteX = cx === 0 ? '' : cx === 1 ? v : cx === -1 ? `-${v}` : `${cx}${v}`;
  if (cx === 0) return String(c0);
  if (c0 === 0) return parteX;
  return `${parteX}${c0 > 0 ? '+' : '-'}${Math.abs(c0)}`;
}

/** `k` ou `x+k` com k à direita de uma variável, para somar termos: sinal explícito. */
function termo(coef: number, corpo: string, primeiro: boolean): string {
  if (coef === 0) return '';
  const abs = Math.abs(coef);
  const c = abs === 1 ? '' : `${abs}\\cdot`;
  const sinal = coef < 0 ? '-' : primeiro ? '' : '+';
  return `${sinal}${c}${corpo}`;
}

function constante(c: number, primeiro: boolean): string {
  if (c === 0) return '';
  return `${c < 0 ? '-' : primeiro ? '' : '+'}${Math.abs(c)}`;
}

function expBase(r: () => number): Equacao {
  for (;;) {
    const a = pick(r, [2, 3]);
    const k = pick(r, [2, 3]);
    const m = pick(r, [1, 2, 3, 4].filter(v => v !== k));
    const q = int(r, 0, 2);
    const s = pick(r, [-3, -2, -1, 1, 2, 3]);
    const p = (k - m) * s + k * q;
    if (Math.abs(p) > 6) continue;
    const B = Math.pow(a, k);
    const esq = lin(m, p);
    const dirBase = lin(1, q);
    const dirExp = lin(k, k * q);
    const dif = m - k;
    const pot = (b: number | string, e: string) => `${b}^{${e}}`;
    return {
      tex: `${pot(a, esq)}=${pot(B, dirBase)}`,
      passos: [
        `${B}=${a}^{${k}}`,
        `${pot(a, esq)}=\\left(${a}^{${k}}\\right)^{${dirBase}}`,
        `${pot(a, esq)}=${pot(a, dirExp)}`,
        `${esq}=${dirExp}`,
        `${lin(dif, 0)}=${k * q - p}`,
        `x=${s}`,
      ].filter((v, i, arr) => arr.indexOf(v) === i),
      solucoes: [s],
      rejeitadas: [],
      f: x => Math.pow(a, m * x + p),
      g: x => Math.pow(B, x + q),
    };
  }
}

function expMudanca(r: () => number): Equacao {
  let a: number, k: number, n: number;
  do {
    a = pick(r, [2, 3]);
    k = int(r, 1, 3);
    n = int(r, 1, 4);
  } while (Math.pow(a, k) === n); // soma das raízes nula: sem termo linear
  const r1 = Math.pow(a, k);
  const r2 = -n;
  const S = r1 + r2;
  const P = r1 * r2;
  const A2 = a * a;
  const tex =
    `${A2}^{x}${termo(-S, `${a}^{x}`, false)}${constante(P, false)}=0`;
  const quad = `y^{2}${S === 0 ? '' : S > 0 ? `-${S === 1 ? '' : S}y` : `+${S === -1 ? '' : -S}y`}${constante(P, false)}=0`;
  return {
    tex,
    passos: [
      `y=${a}^{x}\\quad(y>0),\\quad ${A2}^{x}=\\left(${a}^{x}\\right)^{2}=y^{2}`,
      quad,
      `y=\\frac{${S}\\pm\\sqrt{${S * S - 4 * P}}}{2}=\\frac{${S}\\pm${r1 - r2}}{2}`,
      `y=${r1}\\ \\text{ou}\\ y=${r2}`,
      `${a}^{x}=${r1}\\ \\Leftrightarrow\\ x=${k}`,
      `${a}^{x}=${r2}\\ \\text{é impossível, pois}\\ ${a}^{x}>0`,
    ],
    solucoes: [k],
    rejeitadas: [r2],
    f: x => Math.pow(A2, x) - S * Math.pow(a, x) + P,
    g: () => 0,
  };
}

function ratTex(num: number, den: number): string {
  const sinal = num * den < 0 ? '-' : '';
  const n = Math.abs(num);
  const d = Math.abs(den);
  const gcd = (u: number, v: number): number => (v === 0 ? u : gcd(v, u % v));
  const g = gcd(n, d) || 1;
  return d / g === 1 ? `${sinal}${n / g}` : `${sinal}\\frac{${n / g}}{${d / g}}`;
}

function logDef(r: () => number): Equacao {
  for (;;) {
    const a = pick(r, [2, 3, 5]);
    const k = int(r, 1, 3);
    const A = Math.pow(a, k);
    if (A > 27) continue;
    const m = int(r, 1, 3);
    const s = int(r, 1, 6);
    const p = A - m * s;
    const arg = lin(m, p);
    return {
      tex: `\\log_{${a}}(${arg})=${k}`,
      passos: [
        `${arg}>0\\ \\Leftrightarrow\\ x>${ratTex(-p, m)}`,
        `${arg}=${a}^{${k}}`,
        `${arg}=${A}`,
        m === 1 ? `x=${s}` : `${lin(m, 0)}=${A - p}`,
        `x=${s}`,
        `${s}>${ratTex(-p, m)}\\ \\Rightarrow\\ \\text{solução válida}`,
      ].filter((v, i, arr) => arr.indexOf(v) === i),
      solucoes: [s],
      rejeitadas: [],
      f: x => Math.log(m * x + p) / Math.log(a),
      g: () => k,
    };
  }
}

function logProps(r: () => number): Equacao {
  for (;;) {
    const a = pick(r, [2, 3]);
    const k = pick(r, [2, 3]);
    const A = Math.pow(a, k);
    const divisores = [1, 2, 3, 4, 8, 9, 27].filter(d => A % d === 0);
    const p1 = pick(r, divisores); // raiz positiva (válida)
    const p2 = A / p1; // raiz negativa −p2 (rejeitada)
    if (p1 === p2) continue;
    const q = p2 - p1; // x² + qx − A = 0
    const L = Math.max(0, -q);
    const segundo = lin(1, q);
    const quad = `x^{2}${q === 0 ? '' : q > 0 ? `+${q === 1 ? '' : q}x` : `-${q === -1 ? '' : -q}x`}-${A}=0`;
    return {
      tex: `\\log_{${a}}(x)+\\log_{${a}}(${segundo})=${k}`,
      passos: [
        `x>0\\ \\wedge\\ ${segundo}>0\\ \\Leftrightarrow\\ x>${L}`,
        `\\log_{${a}}\\big(x(${segundo})\\big)=${k}`,
        `x(${segundo})=${a}^{${k}}=${A}`,
        quad,
        `x=${p1}\\ \\text{ou}\\ x=${-p2}`,
        `x=${-p2}\\notin\\ ]${L},+\\infty[\\ \\text{(rejeitada)};\\quad x=${p1}\\in\\ ]${L},+\\infty[`,
      ],
      solucoes: [p1],
      rejeitadas: [-p2],
      f: x => (Math.log(x) + Math.log(x + q)) / Math.log(a),
      g: () => k,
    };
  }
}

export function gerarEquacao(tipo: TipoEquacao, seed: number): Equacao {
  const r = rng(seed);
  switch (tipo) {
    case 'exp-base':
      return expBase(r);
    case 'exp-mudanca':
      return expMudanca(r);
    case 'log-def':
      return logDef(r);
    case 'log-props':
      return logProps(r);
  }
}
