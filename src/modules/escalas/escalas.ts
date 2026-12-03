import { fmt, fmtTex } from '../../math/format'

// ---------- pH ----------

/** pH = −log[H⁺] ([H⁺] em mol/L) */
export const pHdeH = (H: number) => -Math.log10(H)
export const HdepH = (pH: number) => Math.pow(10, -pH)

export const SUBSTANCIAS: { nome: string; pH: number }[] = [
  { nome: 'Suco gástrico', pH: 1.5 },
  { nome: 'Limão', pH: 2 },
  { nome: 'Café', pH: 5 },
  { nome: 'Água pura', pH: 7 },
  { nome: 'Sangue', pH: 7.4 },
  { nome: 'Lixívia', pH: 12.5 },
]

// ---------- decibéis ----------

/** intensidade de referência (limiar da audição), em W/m² */
export const I0 = 1e-12
/** L = 10·log(I/I₀) */
export const dBdeI = (I: number) => 10 * Math.log10(I / I0)
export const IdedB = (L: number) => I0 * Math.pow(10, L / 10)
/** quantas vezes o som B é mais intenso do que o A */
export const razaoIntensidades = (LA: number, LB: number) => Math.pow(10, (LB - LA) / 10)

export const SONS: { nome: string; L: number }[] = [
  { nome: 'Limiar da audição', L: 0 },
  { nome: 'Sussurro', L: 30 },
  { nome: 'Conversa', L: 60 },
  { nome: 'Trânsito', L: 85 },
  { nome: 'Concerto', L: 110 },
  { nome: 'Avião a jato', L: 140 },
]

// ---------- acuidade visual ----------

/** logMAR = −log(acuidade decimal) */
export const logMARdeDecimal = (d: number) => -Math.log10(d)
export const decimalDeLogMAR = (m: number) => Math.pow(10, -m)
/** de uma linha para a seguinte (−0,1 logMAR) as letras ficam ÷ 10^0,1 ≈ 1,26 */
export const RAZAO_LINHAS = Math.pow(10, 0.1)
/** linhas da tabela: logMAR 1,0; 0,9; …; 0,0 */
export const LINHAS_LOGMAR = Array.from({ length: 11 }, (_, i) => Math.round((1 - i / 10) * 10) / 10)
/** acuidade decimal tal como aparece nas tabelas (valores arredondados de 10^(−logMAR), série de Renard) */
const DECIMAIS = [0.1, 0.125, 0.16, 0.2, 0.25, 0.32, 0.4, 0.5, 0.63, 0.8, 1]
export const decimalTabela = (m: number) => DECIMAIS[Math.round((1 - m) * 10)] ?? Math.round(decimalDeLogMAR(m) * 100) / 100

// ---------- formatação e leitura ----------

/** número com ~`sig` algarismos significativos, notação científica pt-PT quando é muito pequeno/grande */
export function fmtSig(x: number, sig = 3): string {
  if (x === 0 || !Number.isFinite(x)) return fmt(x)
  const ax = Math.abs(x)
  if (ax < 1e-3 || ax >= 1e6) return fmt(x, sig - 1)
  return fmt(x, Math.max(0, sig - 1 - Math.floor(Math.log10(ax))))
}
export function fmtSigTex(x: number, sig = 3): string {
  if (x === 0 || !Number.isFinite(x)) return fmtTex(x)
  const ax = Math.abs(x)
  if (ax < 1e-3 || ax >= 1e6) return fmtTex(x, sig - 1)
  return fmtTex(x, Math.max(0, sig - 1 - Math.floor(Math.log10(ax))))
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }
/** "10⁻¹⁴" */
export const potencia10 = (k: number) => '10' + String(k).split('').map(c => SUP[c]).join('')

/** Lê um número escrito à portuguesa ("4,49", "−2", " 7 "). Devolve null se não for número. */
export function lerNumero(s: string): number | null {
  const t = s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(',', '.')
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null
  return parseFloat(t)
}

// ---------- régua ----------

export type Escala = { lin: [number, number]; log: [number, number]; decrescente?: boolean }

/** posição (0 a 1) de um valor positivo no eixo; t = 0 linear, t = 1 logarítmico (log em potências de 10) */
export function posicao(v: number, e: Escala, t: number): number {
  const [a, b] = e.lin
  const pl = (v - a) / (b - a)
  const [p, q] = e.log
  // valores ≤ 0 não têm lugar no eixo logarítmico: ficam encostados ao início
  const pg = v > 0 ? (Math.log10(v) - p) / (q - p) : -1e9
  const u = Math.max(0, Math.min(1, (1 - t) * pl + t * pg))
  return e.decrescente ? 1 - u : u
}

/**
 * Distribui rótulos por linhas para não se sobreporem (algoritmo guloso por ordem de x).
 * Devolve a linha (0, 1, …) de cada rótulo, pela ordem original.
 */
export function distribuirLinhas(xs: number[], larguras: number[], folga = 8, maxLinhas = Infinity): number[] {
  const ordem = xs.map((_, i) => i).sort((i, j) => xs[i] - xs[j])
  const fim: number[] = []
  const linha = new Array<number>(xs.length).fill(0)
  for (const i of ordem) {
    const ini = xs[i] - larguras[i] / 2
    let l = fim.findIndex(f => f + folga <= ini)
    if (l === -1) {
      l = fim.length < maxLinhas ? fim.length : fim.length - 1
      if (l === fim.length) fim.push(-Infinity)
    }
    fim[l] = xs[i] + larguras[i] / 2
    linha[i] = l
  }
  return linha
}
