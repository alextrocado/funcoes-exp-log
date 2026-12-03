import { expEval, expProps } from '../../../math/expFamily'
import { logEval, logProps } from '../../../math/logFamily'
import { rng } from '../../../math/equations'
import { fmt } from '../../../math/format'
import { baseTex, logTex, perto, xMenosTex } from './texto'
import type { Params } from './texto'

export type { Params } from './texto'

/** exp: f(x) = b·a^(x−c) + d · log: f(x) = b·logₐ(x−c) + d */
export type TipoFamilia = 'exp' | 'log'

/** Limite dos sliders b, c, d. */
export const LIM = 5

export function avaliar(tipo: TipoFamilia, p: Params, x: number): number {
  return tipo === 'exp' ? expEval(p, x) : logEval(p, x)
}

/** Função de partida: y = aˣ ou y = logₐ x. */
export function fantasma(tipo: TipoFamilia, a: number): (x: number) => number {
  return tipo === 'exp' ? x => Math.pow(a, x) : x => Math.log(x) / Math.log(a)
}

/** Ponto de referência da função de partida: (0, 1) em aˣ, (1, 0) em logₐ x. */
export function pontoPartida(tipo: TipoFamilia): [number, number] {
  return tipo === 'exp' ? [0, 1] : [1, 0]
}

/** Imagem do ponto de referência pela transformação: P = (c, b + d) ou P = (c + 1, d). */
export function pontoChave(tipo: TipoFamilia, p: Params): [number, number] {
  return tipo === 'exp' ? [p.c, p.b + p.d] : [p.c + 1, p.d]
}

const arredonda = (v: number, passo = 0.1) => Math.round(v / passo) * passo
const limita = (v: number, lo = -LIM, hi = LIM) => Math.min(hi, Math.max(lo, v))
const limpa = (v: number) => Number(v.toFixed(10))

/** Parâmetros quando o aluno arrasta P para (x, y): mudam c e d (a e b ficam). */
export function deChave(tipo: TipoFamilia, p: Params, x: number, y: number): Params {
  if (tipo === 'exp') return { ...p, c: limpa(limita(arredonda(x))), d: limpa(limita(arredonda(y - p.b))) }
  return { ...p, c: limpa(limita(arredonda(x - 1))), d: limpa(limita(arredonda(y))) }
}

export type PontoNotavel = { x: number; y: number; qual: 'oy' | 'zero' }

/** Interseções com os eixos (só as que existem). */
export function pontosNotaveis(tipo: TipoFamilia, p: Params): PontoNotavel[] {
  const res: PontoNotavel[] = []
  if (tipo === 'exp') {
    const pr = expProps(p)
    if (pr.degenerado) return res
    if (Number.isFinite(pr.intercecaoOy)) res.push({ x: 0, y: pr.intercecaoOy, qual: 'oy' })
    if (pr.zero !== null && Number.isFinite(pr.zero)) res.push({ x: pr.zero, y: 0, qual: 'zero' })
  } else {
    const pr = logProps(p)
    if (pr.degenerado) return res
    if (pr.zero !== null && Number.isFinite(pr.zero)) res.push({ x: pr.zero, y: 0, qual: 'zero' })
    if (pr.intercecaoOy !== null && Number.isFinite(pr.intercecaoOy)) res.push({ x: 0, y: pr.intercecaoOy, qual: 'oy' })
  }
  return res
}

// ---------------------------------------------------------------------------
// Construção por transformações: aˣ → a^(x−c) → |b|·a^(x−c) → b·a^(x−c) → b·a^(x−c) + d
// ---------------------------------------------------------------------------

/** Número de passos da construção (1 a 4); a etapa 0 é a função de partida. */
export const N_PASSOS = 4

/**
 * Parâmetros a meio da construção: etapa k ∈ {0, …, 4}, s ∈ [0, 1] = progresso da etapa k.
 * Passos: 1 translação horizontal (c), 2 dilatação vertical (|b|), 3 reflexão em Ox (sinal de b),
 * 4 translação vertical (d).
 */
export function paramsEtapa(p: Params, etapa: number, s: number): Params {
  const st = (k: number) => (k < etapa ? 1 : k === etapa ? s : 0)
  const absb = Math.abs(p.b)
  const dil = 1 + (absb - 1) * st(2)
  const refl = p.b < 0 ? 1 - 2 * st(3) : 1
  return { a: p.a, b: dil * refl, c: p.c * st(1), d: p.d * st(4) }
}

export type Passo = { titulo: string; tex: string; texto: string; aplica: boolean }

/** Os 4 passos da construção, com texto PT para os parâmetros atuais. */
export function passos(tipo: TipoFamilia, p: Params): Passo[] {
  const absb = Math.abs(p.b)
  const u = (v: number) => (perto(Math.abs(v), 1) ? 'unidade' : 'unidades')
  const nucleo = (x: string) => (tipo === 'exp' ? `${baseTex(p.a)}^{${x}}` : `${logTex(p.a)}${x === 'x' ? ' x' : `(${x})`}`)
  const xc = xMenosTex(p.c)
  const coefAbs = perto(absb, 1) ? '' : `${fmtT(absb)}\\cdot `
  const coef = perto(p.b, 1) ? '' : perto(p.b, -1) ? '-' : `${fmtT(p.b)}\\cdot `
  const dTex = perto(p.d, 0) ? '' : p.d > 0 ? `+${fmtT(p.d)}` : `-${fmtT(-p.d)}`
  const c = p.c
  return [
    {
      titulo: 'Translação horizontal',
      tex: `y=${nucleo(xc)}`,
      aplica: !perto(c, 0),
      texto: perto(c, 0)
        ? 'c = 0: não há translação horizontal.'
        : `c = ${fmt(c)}: o gráfico desloca-se ${fmt(Math.abs(c))} ${u(c)} para a ${c > 0 ? 'direita' : 'esquerda'}` +
          (tipo === 'log' ? `, e a assíntota vertical passa a ser x = ${fmt(c)}.` : '.'),
    },
    {
      titulo: 'Dilatação vertical',
      tex: `y=${coefAbs}${nucleo(xc)}`,
      aplica: !perto(absb, 1),
      texto: perto(absb, 1)
        ? '|b| = 1: não há dilatação vertical.'
        : `|b| = ${fmt(absb)}: as ordenadas são multiplicadas por ${fmt(absb)}` + (absb < 1 ? ' (o gráfico "encolhe" na vertical).' : '.'),
    },
    {
      titulo: 'Reflexão no eixo Ox',
      tex: `y=${coef}${nucleo(xc)}`,
      aplica: p.b < 0,
      texto: p.b < 0 ? 'b < 0: o gráfico é refletido em relação ao eixo Ox (as ordenadas trocam de sinal).' : 'b > 0: não há reflexão.',
    },
    {
      titulo: 'Translação vertical',
      tex: `y=${coef}${nucleo(xc)}${dTex}`,
      aplica: !perto(p.d, 0),
      texto: perto(p.d, 0)
        ? 'd = 0: não há translação vertical.'
        : `d = ${fmt(p.d)}: o gráfico desloca-se ${fmt(Math.abs(p.d))} ${u(p.d)} para ${p.d > 0 ? 'cima' : 'baixo'}` +
          (tipo === 'exp' ? `, e a assíntota horizontal passa a ser y = ${fmt(p.d)}.` : '.'),
    },
  ]
}

function fmtT(v: number) {
  return fmt(v).replace(',', '{,}').replace('−', '-')
}

// ---------------------------------------------------------------------------
// Desafio "Acerta no gráfico"
// ---------------------------------------------------------------------------

export const BASES_ALVO = [0.5, 2, 3, Math.E]

/** Alvo com parâmetros "bonitos": a ∈ {½, 2, 3, e}, b, c, d inteiros. */
export function gerarAlvo(tipo: TipoFamilia, seed: number): Params {
  const r = rng(seed)
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]
  for (;;) {
    const a = pick(BASES_ALVO)
    const b = pick([-3, -2, -1, 1, 2, 3])
    const c = pick([-3, -2, -1, 0, 1, 2, 3])
    const d = pick([-3, -2, -1, 0, 1, 2, 3])
    // evita o ponto de partida "trivial" (y = aˣ ou y = logₐ x)
    if (b === 1 && c === 0 && d === 0) continue
    // no logaritmo, mantém P = (c + 1, d) e a assíntota dentro da janela habitual
    if (tipo === 'log' && c > 2) continue
    return { a, b, c, d }
  }
}

/** Todos os parâmetros dentro da tolerância. */
export function paramsProximos(p: Params, q: Params, tol = 0.05): boolean {
  const t = tol + 1e-9
  return Math.abs(p.a - q.a) <= t && Math.abs(p.b - q.b) <= t && Math.abs(p.c - q.c) <= t && Math.abs(p.d - q.d) <= t
}

/**
 * Os dois gráficos coincidem em [−5, 5] (amostra de 0,25 em 0,25).
 * Na exponencial há expressões diferentes com o mesmo gráfico: 2^(x−1) = ½·2ˣ.
 */
export function mesmoGrafico(tipo: TipoFamilia, p: Params, q: Params): boolean {
  if (Math.abs(p.d - q.d) > 0.05 && tipo === 'exp') return false
  if (Math.abs(p.c - q.c) > 0.05 && tipo === 'log') return false
  let n = 0
  for (let x = -5; x <= 5 + 1e-9; x += 0.25) {
    const y1 = avaliar(tipo, p, x)
    const y2 = avaliar(tipo, q, x)
    const f1 = Number.isFinite(y1)
    const f2 = Number.isFinite(y2)
    if (f1 !== f2) {
      // junto à assíntota vertical um pode ser finito e o outro não
      if (tipo === 'log' && Math.abs(x - q.c) < 0.1) continue
      return false
    }
    if (!f1) continue
    if (Math.abs(y2) > 50) continue
    if (Math.abs(y1 - y2) > 0.02 * Math.max(1, Math.abs(y2))) return false
    n++
  }
  return n >= 8
}

export type Veredito = { ok: boolean; dica: string }

const monotonia = (p: Params) => (p.a > 1 === p.b > 0 ? 'crescente' : 'decrescente')

/** Compara a tentativa com o alvo e devolve uma pista que não dá a resposta. */
export function avaliarTentativa(tipo: TipoFamilia, p: Params, alvo: Params): Veredito {
  if (paramsProximos(p, alvo)) return { ok: true, dica: 'Os gráficos coincidem.' }
  if (mesmoGrafico(tipo, p, alvo))
    return {
      ok: true,
      dica:
        tipo === 'exp'
          ? 'Os gráficos coincidem, mas com outros parâmetros! Na exponencial, uma translação horizontal pode ser igual a uma dilatação vertical: por exemplo, 2ˣ⁻¹ = ½ · 2ˣ.'
          : 'Os gráficos coincidem, mas com outros parâmetros! Por exemplo, 2 · log₄ x = log₂ x (mudança de base).',
    }
  if (tipo === 'exp') {
    if (Math.abs(p.d - alvo.d) > 0.05) return { ok: false, dica: 'A assíntota horizontal ainda não coincide. Para que reta se aproxima o gráfico-alvo?' }
    if (p.b > 0 !== alvo.b > 0) return { ok: false, dica: 'O gráfico-alvo está do outro lado da assíntota. Que parâmetro decide isso?' }
    if (monotonia(p) !== monotonia(alvo)) return { ok: false, dica: `O gráfico-alvo é ${monotonia(alvo)} e o teu não. Experimenta mudar a base a.` }
    return { ok: false, dica: 'Assíntota e monotonia certas. Ajusta a, b e c: compara o ponto P e mais um ponto do gráfico-alvo.' }
  }
  if (Math.abs(p.c - alvo.c) > 0.05) return { ok: false, dica: 'A assíntota vertical ainda não coincide. Onde começa o domínio do gráfico-alvo?' }
  if (monotonia(p) !== monotonia(alvo)) return { ok: false, dica: `O gráfico-alvo é ${monotonia(alvo)} e o teu não. Muda o sinal de b ou a base a.` }
  return { ok: false, dica: 'Assíntota e monotonia certas. Ajusta d (onde passa o gráfico quando x − c = 1) e depois a e b.' }
}
