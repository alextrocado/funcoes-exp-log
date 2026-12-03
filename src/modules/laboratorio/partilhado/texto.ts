import { fmtTex } from '../../../math/format'

/** Comparação com tolerância (os sliders produzem ruído de vírgula flutuante). */
export const perto = (x: number, y: number, tol = 1e-9) => Math.abs(x - y) <= tol

/** Número em TeX; usa fração irredutível quando o denominador é pequeno (≤ maxDen). */
export function fracTex(v: number, maxDen = 12): string {
  if (!Number.isFinite(v)) return fmtTex(v)
  for (let q = 1; q <= maxDen; q++) {
    const n = Math.round(v * q)
    if (Math.abs(v * q - n) < 1e-9 * Math.max(1, Math.abs(v * q))) {
      if (n === 0) return '0'
      if (q === 1) return fmtTex(n, 0)
      return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${q}}`
    }
  }
  return fmtTex(v, 3)
}

/** Base de uma potência: 2, e, (1/2), (2,75). */
export function baseTex(a: number): string {
  if (perto(a, Math.E)) return 'e'
  if (perto(a, Math.round(a))) return String(Math.round(a))
  for (let n = 2; n <= 10; n++) if (perto(a, 1 / n)) return `\\left(\\frac{1}{${n}}\\right)`
  return `\\left(${fmtTex(a, 2)}\\right)`
}

/** Operador logaritmo de base a: \ln, \log (base 10), \log_{2}, \log_{\frac{1}{2}}. */
export function logTex(a: number): string {
  if (perto(a, Math.E)) return '\\ln'
  if (perto(a, 10)) return '\\log'
  if (perto(a, Math.round(a))) return `\\log_{${Math.round(a)}}`
  for (let n = 2; n <= 10; n++) if (perto(a, 1 / n)) return `\\log_{\\frac{1}{${n}}}`
  return `\\log_{${fmtTex(a, 2)}}`
}

/** Valor da base em texto curto (para o slider): e, 2, 0,5. */
export function baseTexto(a: number): string {
  if (perto(a, Math.E)) return 'e'
  return fmtTex(a, 2).replace('{,}', ',').replace('-', '−')
}

/** Coeficiente multiplicativo: '' (1), '-' (−1), '2\cdot ' … */
export function coefTex(b: number, op = '\\cdot '): string {
  if (perto(b, 1)) return ''
  if (perto(b, -1)) return '-'
  return fmtTex(b, 2) + op
}

/** Parcela aditiva: '', '+3', '-1{,}5'. */
export function somaTex(d: number): string {
  if (perto(d, 0)) return ''
  return d > 0 ? '+' + fmtTex(d, 2) : '-' + fmtTex(-d, 2)
}

/** x − c: 'x', 'x-2', 'x+1{,}5'. */
export function xMenosTex(c: number): string {
  if (perto(c, 0)) return 'x'
  return c > 0 ? 'x-' + fmtTex(c, 2) : 'x+' + fmtTex(-c, 2)
}

export type Params = { a: number; b: number; c: number; d: number }

/** b·a^(x−c) + d (só o 2.º membro). */
export function texExp(p: Params): string {
  return `${coefTex(p.b)}${baseTex(p.a)}^{${xMenosTex(p.c)}}${somaTex(p.d)}`
}

/** b·logₐ(x−c) + d (só o 2.º membro). */
export function texLog(p: Params): string {
  const arg = perto(p.c, 0) ? ' x' : `(${xMenosTex(p.c)})`
  return `${coefTex(p.b, '\\,')}${logTex(p.a)}${arg}${somaTex(p.d)}`
}

function sep(a: string, b: string) {
  return a.includes('{,}') || b.includes('{,}') ? ';\\ ' : ',\\ '
}

/** Intervalo aberto ]lo, hi[ em TeX. */
export function intervaloTex(lo: number, hi: number): string {
  const a = fmtTex(lo, 2)
  const b = fmtTex(hi, 2)
  return `\\left]${a}${sep(a, b)}${b}\\right[`
}

/** Ponto (x, y) em TeX; usa ';' quando há vírgulas decimais. */
export function pontoTex(x: number, y: number, casas = 2): string {
  const a = fmtTex(x, casas)
  const b = fmtTex(y, casas)
  return `\\left(${a}${sep(a, b)}${b}\\right)`
}

/** '=1{,}25' se o valor é exato com `casas` casas decimais, senão '\approx 1{,}63'. */
export function aproxTex(v: number, casas = 2): string {
  if (!Number.isFinite(v)) return '=' + fmtTex(v)
  const r = Number(v.toFixed(casas))
  return (Math.abs(v - r) < 1e-9 * Math.max(1, Math.abs(v)) ? '=' : '\\approx ') + fmtTex(v, casas)
}

/** Lê um número escrito pelo aluno: '2,5', '−3', '1/2', 'e', '-e'. Devolve null se não for válido. */
export function lerNumero(s: string): number | null {
  const t = s.trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/,/g, '.')
  if (t === '') return null
  if (t === 'e' || t === '+e') return Math.E
  if (t === '-e') return -Math.E
  const num = '[-+]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)'
  const frac = t.match(new RegExp(`^(${num})/(${num})$`))
  if (frac) {
    const n = parseFloat(frac[1])
    const d = parseFloat(frac[2])
    return d === 0 ? null : n / d
  }
  if (new RegExp(`^${num}$`).test(t)) return parseFloat(t)
  return null
}
