import { expProps } from '../../math/expFamily'
import { fmt, fmtTex } from '../../math/format'
import { aproxTex, baseTex, coefTex, fracTex, intervaloTex, logTex, perto, pontoTex, somaTex, texExp } from './partilhado/texto'
import type { Params } from './partilhado/texto'

/** Uma linha do painel de propriedades: valor em TeX e nota opcional em texto. */
export type Linha = { tex: string; nota?: string }

export type DescricaoExp = {
  expressao: string
  dominio: Linha
  contradominio: Linha
  assintota: Linha
  oy: Linha
  zero: Linha
  monotonia: Linha
  limMais: Linha
  limMenos: Linha
}

/** Propriedades de f(x) = b·a^(x−c) + d em notação portuguesa (TeX), sem NaN nem Infinity. */
export function descricaoExp(p: Params): DescricaoExp {
  const { a, b, c, d } = p
  const expressao = `f(x)=${texExp(p)}`
  const lim = (s: '+' | '-', v: number) => `\\lim_{x\\to ${s}\\infty} f(x)=${fmtTex(v, 2)}`
  if (perto(a, 1) || perto(b, 0)) {
    const v = perto(b, 0) ? d : b + d
    const k = fmtTex(v, 2)
    const nota = perto(a, 1) ? 'Com a = 1, aˣ = 1 para todo o x: a função é constante (não é exponencial).' : 'Com b = 0 a função é constante (não é exponencial).'
    return {
      expressao,
      dominio: { tex: '\\mathbb{R}' },
      contradominio: { tex: `\\{${k}\\}`, nota },
      assintota: { tex: '\\text{—}', nota: 'Uma função constante não tem assíntota horizontal no sentido da família.' },
      oy: { tex: pontoTex(0, v) },
      zero: perto(v, 0) ? { tex: '\\text{todos os } x\\in\\mathbb{R}' } : { tex: '\\text{não tem zeros}' },
      monotonia: { tex: '\\text{constante}' },
      limMais: { tex: lim('+', v) },
      limMenos: { tex: lim('-', v) },
    }
  }
  const pr = expProps(p)
  const dT = fmtTex(d, 2)
  // interseção com Oy: (0, b·a^(−c) + d) com os valores substituídos
  const sub = `${coefTex(b)}${baseTex(a)}^{${fmtTex(-c, 2)}}${somaTex(d)}`
  const f0 = pr.intercecaoOy
  const oy: Linha = { tex: `\\left(0,\\ ${sub}\\right)${aproxTex(f0).startsWith('=') ? '=' : '\\approx '}${pontoTex(0, f0)}` }
  // zero: x = c + logₐ(−d/b) quando −d/b > 0
  const q = -d / b
  let zero: Linha
  if (pr.zero !== null) {
    const cParte = perto(c, 0) ? '' : fmtTex(c, 2) + '+'
    zero = { tex: `x=${cParte}${logTex(a)}\\left(${fracTex(q)}\\right)${aproxTex(pr.zero)}` }
  } else {
    zero = {
      tex: '\\text{não tem zeros}',
      nota: perto(d, 0)
        ? 'Como aˣ⁻ᶜ > 0 e b ≠ 0, f(x) = b · aˣ⁻ᶜ nunca é 0.'
        : `f(x) = 0 ⇔ aˣ⁻ᶜ = −d/b = ${fmt(q)}, impossível porque aˣ⁻ᶜ > 0.`,
    }
  }
  return {
    expressao,
    dominio: { tex: 'D_f=\\mathbb{R}' },
    contradominio: {
      tex: `D'_f=${b > 0 ? intervaloTex(d, Infinity) : intervaloTex(-Infinity, d)}`,
      nota: b > 0 ? 'b > 0: o gráfico fica acima da assíntota.' : 'b < 0: o gráfico fica abaixo da assíntota.',
    },
    assintota: { tex: `y=${dT}`, nota: `horizontal, quando x → ${a > 1 ? '−∞' : '+∞'}` },
    oy,
    zero,
    monotonia: {
      tex: `\\text{${pr.monotonia} em } \\mathbb{R}`,
      nota: `${a > 1 ? 'a > 1' : '0 < a < 1'} e ${b > 0 ? 'b > 0' : 'b < 0'}` ,
    },
    limMais: { tex: lim('+', pr.limMaisInf) },
    limMenos: { tex: lim('-', pr.limMenosInf) },
  }
}
