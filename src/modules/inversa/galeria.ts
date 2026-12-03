import { fmtTex } from '../../math/format'
import type { Conjunto } from './conjuntos'
import { R, ate, desde, semPonto, unitario } from './conjuntos'

export type Fn = (x: number) => number

export type Funcao = {
  /** expressão de f(x) em TeX */
  tex: string
  f: Fn
  dominio: Conjunto
  contradominio: Conjunto
  invertivel: boolean
  /** soluções de f(x) = k; 'todas' quando f é constante e igual a k */
  resolve: (k: number) => number[] | 'todas'
  /** f⁻¹, quando existe */
  inversa?: { tex: string; f: Fn }
  /** x₁ ≠ x₂ com f(x₁) = f(x₂), quando f não é invertível */
  testemunha?: [number, number]
  /** valor de x a evitar ao arrastar (polo) */
  polo?: number
}

// ---------- escrita de expressões ----------

/** "x − c" com o sinal certo ("x" se c = 0). */
export function xMenos(c: number): string {
  if (c === 0) return 'x'
  return c > 0 ? `x - ${fmtTex(c)}` : `x + ${fmtTex(-c)}`
}

/** " + c" / " − c" / "" */
export function maisConst(c: number): string {
  if (c === 0) return ''
  return c > 0 ? ` + ${fmtTex(c)}` : ` - ${fmtTex(-c)}`
}

/** coeficiente antes de um fator: 1 → "", −1 → "-", outro → número */
function coef(m: number): string {
  if (m === 1) return ''
  if (m === -1) return '-'
  return fmtTex(m)
}

/** base de uma potência (decimais entre parênteses para não haver ambiguidade) */
function base(a: number): string {
  return Number.isInteger(a) ? fmtTex(a) : `(${fmtTex(a)})`
}

// ---------- famílias ----------

export function constante(v: number, dominio: Conjunto = R): Funcao {
  return {
    tex: fmtTex(v),
    f: () => v,
    dominio,
    contradominio: unitario(v),
    invertivel: false,
    resolve: k => (k === v ? 'todas' : []),
    testemunha: [0, 1],
  }
}

/** f(x) = m x + b */
export function afim(m: number, b: number): Funcao {
  if (m === 0) return constante(b)
  const invTex = (() => {
    const num = xMenos(b)
    if (m === 1) return num
    if (m === -1) return b === 0 ? '-x' : `-(${num})`
    const s = m < 0 ? '-' : ''
    return `${s}\\dfrac{${num}}{${fmtTex(Math.abs(m))}}`
  })()
  return {
    tex: `${coef(m)}x${maisConst(b)}`,
    f: x => m * x + b,
    dominio: R,
    contradominio: R,
    invertivel: true,
    resolve: k => [(k - b) / m],
    inversa: { tex: invTex, f: x => (x - b) / m },
  }
}

/** f(x) = a (x − h)² + d */
export function quadratica(a: number, h: number, d: number): Funcao {
  if (a === 0) return constante(d)
  const quad = h === 0 ? 'x^2' : `(${xMenos(h)})^2`
  return {
    tex: `${coef(a)}${quad}${maisConst(d)}`,
    f: x => a * (x - h) * (x - h) + d,
    dominio: R,
    contradominio: a > 0 ? desde(d, true) : ate(d, true),
    invertivel: false,
    resolve: k => {
      const r = (k - d) / a
      if (r < 0) return []
      if (r === 0) return [h]
      const s = Math.sqrt(r)
      return [h - s, h + s]
    },
    testemunha: [h - 1, h + 1],
  }
}

function racionalTex(b: number, c: number, d: number): string {
  const s = b < 0 ? '-' : ''
  return `${s}\\dfrac{${fmtTex(Math.abs(b))}}{${xMenos(c)}}${maisConst(d)}`
}

/** f(x) = b / (x − c) + d,  b ≠ 0 */
export function racional(b: number, c: number, d: number): Funcao {
  if (b === 0) return constante(d, semPonto(c))
  return {
    tex: racionalTex(b, c, d),
    f: x => (x === c ? NaN : b / (x - c) + d),
    dominio: semPonto(c),
    contradominio: semPonto(d),
    invertivel: true,
    resolve: k => (k === d ? [] : [c + b / (k - d)]),
    inversa: { tex: racionalTex(b, d, c), f: x => (x === d ? NaN : b / (x - d) + c) },
    polo: c,
  }
}

/** f(x) = aˣ + d,  a > 0 */
export function exponencial(a: number, d: number): Funcao {
  if (a === 1) return constante(1 + d)
  const la = Math.log(a)
  const logTex = `\\log_{${fmtTex(a)}}`
  return {
    tex: `${base(a)}^{x}${maisConst(d)}`,
    f: x => Math.pow(a, x) + d,
    dominio: R,
    contradominio: desde(d, false),
    invertivel: true,
    resolve: k => (k > d ? [Math.log(k - d) / la] : []),
    inversa: { tex: d === 0 ? `${logTex} x` : `${logTex}(${xMenos(d)})`, f: x => (x > d ? Math.log(x - d) / la : NaN) },
  }
}

// ---------- galeria ----------

export type IdGaleria = 'x2' | 'x3' | 'raiz' | 'inverso' | 'exp2' | 'quad' | 'minha'

const cubo: Funcao = {
  tex: 'x^3',
  f: x => x * x * x,
  dominio: R,
  contradominio: R,
  invertivel: true,
  resolve: k => [Math.cbrt(k)],
  inversa: { tex: '\\sqrt[3]{x}', f: Math.cbrt },
}

const raiz: Funcao = {
  tex: '\\sqrt{x}',
  f: x => (x >= 0 ? Math.sqrt(x) : NaN),
  dominio: desde(0, true),
  contradominio: desde(0, true),
  invertivel: true,
  resolve: k => (k >= 0 ? [k * k] : []),
  inversa: { tex: 'x^2,\\ x \\geq 0', f: x => (x >= 0 ? x * x : NaN) },
}

export const GALERIA: { id: Exclude<IdGaleria, 'minha'>; fn: Funcao }[] = [
  { id: 'x2', fn: quadratica(1, 0, 0) },
  { id: 'x3', fn: cubo },
  { id: 'raiz', fn: raiz },
  { id: 'inverso', fn: racional(1, 0, 0) },
  { id: 'exp2', fn: exponencial(2, 0) },
  { id: 'quad', fn: quadratica(1, 1, 1) },
]

// ---------- "a minha função" ----------

export type IdFamilia = 'afim' | 'quadratica' | 'racional' | 'exponencial'

export type ParamSpec = { id: string; min: number; max: number; passo: number; inicial: number; evitar?: number[]; aviso?: string }

export const FAMILIAS: Record<IdFamilia, { nome: string; modelo: string; params: ParamSpec[] }> = {
  afim: {
    nome: 'Afim',
    modelo: 'mx + b',
    params: [
      { id: 'm', min: -3, max: 3, passo: 0.5, inicial: 2 },
      { id: 'b', min: -4, max: 4, passo: 0.5, inicial: 1 },
    ],
  },
  quadratica: {
    nome: 'Quadrática',
    modelo: 'a(x-h)^2 + d',
    params: [
      { id: 'a', min: -2, max: 2, passo: 0.5, inicial: 1, evitar: [0], aviso: 'a ≠ 0 (com a = 0 a função seria constante)' },
      { id: 'h', min: -3, max: 3, passo: 0.5, inicial: 1 },
      { id: 'd', min: -3, max: 3, passo: 0.5, inicial: -1 },
    ],
  },
  racional: {
    nome: 'Racional',
    modelo: '\\dfrac{b}{x-c} + d',
    params: [
      { id: 'b', min: -4, max: 4, passo: 0.5, inicial: 2, evitar: [0], aviso: 'b ≠ 0 (com b = 0 a função seria constante)' },
      { id: 'c', min: -3, max: 3, passo: 0.5, inicial: 1 },
      { id: 'd', min: -3, max: 3, passo: 0.5, inicial: 1 },
    ],
  },
  exponencial: {
    nome: 'Exponencial',
    modelo: 'a^{x} + d',
    params: [
      { id: 'a', min: 0.25, max: 4, passo: 0.25, inicial: 3, evitar: [1], aviso: 'a ≠ 1 (1ˣ = 1 é constante)' },
      { id: 'd', min: -3, max: 3, passo: 0.5, inicial: -1 },
    ],
  },
}

export type Minha = { familia: IdFamilia; p: Record<string, number> }

export function minhaInicial(familia: IdFamilia = 'afim'): Minha {
  const p: Record<string, number> = {}
  for (const s of FAMILIAS[familia].params) p[s.id] = s.inicial
  return { familia, p }
}

export function construir(m: Minha): Funcao {
  const p = m.p
  switch (m.familia) {
    case 'afim':
      return afim(p.m, p.b)
    case 'quadratica':
      return quadratica(p.a, p.h, p.d)
    case 'racional':
      return racional(p.b, p.c, p.d)
    case 'exponencial':
      return exponencial(p.a, p.d)
  }
}

export function funcaoDe(id: IdGaleria, minha: Minha): Funcao {
  if (id === 'minha') return construir(minha)
  return GALERIA.find(g => g.id === id)!.fn
}
